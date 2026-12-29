"""Gopyesta · Lucky Ferris Wheel v2 — fixed prize ladder (replaces the deposit-tiered cabin design, 2026-10-25).

Reads the Gopyesta platform Postgres (deposits / users / bets_daily_category, filled by the
gopyesta-retention pullers), checks the player's REAL deposit + slot turnover for the
day, rolls the reward SERVER-SIDE from a fixed prize ladder, enforces the daily bonus budget,
and records every win in the shared wins-ledger. Payout stays a manual GCash send tracked
there (Paid / Revoke).

Mechanics (from the "GoPyesta Lucky Ferris Wheel" raw export, Oct 23 2026, adopted in full
except the admin/turnover side — that stays on the platform's own database instead of the
export's manual-entry / claude.ai-artifact-db flow, which doesn't work self-hosted anyway):
  * fixed prize ladder for EVERY player, drawn server-side: ₱17 (95%) · ₱27 (5%) — ₱37/₱77/₱177/₱777
    are shown on the cabins as display-only tiers (2026-10-30: changed from 85/10/5/0.01%) but are
    never actually drawn (0% weight, same "shown but never awarded" pattern as the old ₱77 display tier)
  * eligible once today's Success deposits total >= MIN_DEPOSIT (₱200) made 12 PM-9 PM PH time
    AND today's slot (WAGER_CATS, "egame" only as of 2026-10-31 -- was egame+casino) valid bet
    >= TURNOVER_MULT (1x) the deposit total ("Only slot games qualify" per the player-facing text)
  * which of the 8 cabins the player taps is PURELY COSMETIC — it does not affect the odds or
    the amount, only which gondola visually reveals the already-drawn prize (kept so the
    session API shape — /api/pick then /api/spin — didn't need to change)
  * up to ROUNDS_PER_DAY spins per day (2026-10-31: capped at 5; was unlimited 2026-10-29 to
    2026-10-30) — depositing again and clearing the turnover gate again earns another spin,
    each needing its own fresh/unconsumed deposit; each spin's reward then needs a further
    TURNOVER_MULT x slot turnover (tracked the same way as before) before it counts as
    "cleared" for payout; the daily bonus budget below is a separate, additional limiter
  * ₱10,000 bonus budget per day across all players (cg_settings per day, raisable by admin)

Tables it OWNS in that database (created on boot, unchanged from v1): cg_sessions, cg_settings,
fw_spins. `tier` is now always written as 0 (column kept, no DB migration needed) since there
is no longer a tier-to-cabin mapping.
"""
import hashlib
import hmac
import json
import os
import secrets
import threading
import time
import urllib.request
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import psycopg2
import psycopg2.extras
from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder=None)

DATABASE_URL = os.environ["DATABASE_URL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
SECRET_KEY = os.environ["SECRET_KEY"]
LEDGER_URL = os.environ.get("LEDGER_URL", "https://wins-ledger-production.up.railway.app/api/win")
# 2026-10-30: shareable, no-password mirror of /report -- this is the secret unguessable URL
# segment that stands in for the admin login, so the link can be handed out without handing
# out the admin password. Treat it like a credential: whoever has the link can see player
# deposit/turnover data. NO real value ships in source -- it's set directly as a Railway env
# var so it never lands in git history. Empty means the feature is off (see the explicit
# `not REPORT_SHARE_TOKEN` guards below -- an empty token must never match an empty request arg).
REPORT_SHARE_TOKEN = os.environ.get("REPORT_SHARE_TOKEN", "")  # noqa: reload trigger
STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
TZ = ZoneInfo(os.environ.get("TZ", "Asia/Manila"))

# ---- mechanics (env-overridable so the numbers can be tuned without a code change) ----
BRAND = "gopyesta"
GAME_NAME = "Kalesa Race"   # 2026-12-01: was "Lucky Ferris Wheel" (same fw2 server, new player page)
PRIZE_WEIGHT_SCALE = 10000  # each weight = intended percent * this, so dividing back out gives an EXACT display percent (e.g. 0.01%) with no float rounding anywhere
_DEFAULT_PRIZES = [[17, 950000], [27, 50000], [37, 0], [77, 0], [177, 0], [777, 0]]  # 2026-10-30: 95%/5%, with 37/77/177/777 kept in the ladder at 0% -- display-only tiers the frontend shows on the cabins but pick_prize() (LIVE_PRIZES, p>0 only) can never actually draw
# 2026-11-22 (JD): amounts may carry centavos (7.77-style marketing ladder); weights stay ints
PRIZES = [{"amt": float(a), "p": int(p)} for a, p in json.loads(os.environ.get("PRIZES") or json.dumps(_DEFAULT_PRIZES))]
LIVE_PRIZES = [p for p in PRIZES if p["p"] > 0]
assert LIVE_PRIZES, "PRIZES must include at least one prize with p > 0"
N = int(os.environ.get("WHEEL_CABINS", "8"))        # cosmetic only — which gondola reveals the prize
MIN_DEPOSIT = int(os.environ.get("MIN_DEPOSIT", "200"))         # deposits for the day must total at least this
TURNOVER_MULT = float(os.environ.get("TURNOVER_MULT", "1"))     # eligibility gate AND post-win clearing multiplier
WAGER_CATS = [c.strip() for c in os.environ.get("WAGER_CATS", "egame").split(",") if c.strip()]  # 2026-10-31: slot games ("egame") only -- the canned/sidebar text says "Only slot games qualify"; casino was removed to match it exactly
DAILY_CAP = int(os.environ.get("DAILY_CAP", "10000"))
# 2026-11-22 (JD, khiann01 case: 5x P200 deposited before spinning = only 1 spin): ENTRY_MODE=deposit
# makes the wheel match the cg3 games -- each Success deposit >= MIN_DEPOSIT inside the window funds its
# OWN spin (max ROUNDS_PER_DAY), and spin k unlocks at TURNOVER_MULT x the sum of the first k qualifying
# deposits, compared against the day's ABSOLUTE slot turnover (no incremental baseline). The default
# "amount" keeps the old pooled behavior where a round snapshots the whole day's deposit total.
ENTRY_MODE = os.environ.get("ENTRY_MODE", "amount")
ROUNDS_PER_DAY = int(os.environ.get("ROUNDS_PER_DAY", "5"))   # 2026-10-30: max 5 claims/spins per player per day -- each round STRICTLY also requires its own new, unconsumed deposit (see canPick's need_amt>0 guard in summary() and the matching backend check in /api/pick); this is enforced BOTH in canPick (UI hint) and as a hard block in /api/pick (elif len(rows)>=ROUNDS_PER_DAY)
DEP_FROM = os.environ.get("DEP_FROM", "12:00")   # deposits counted from (inclusive, HH:MM)
DEP_TO = os.environ.get("DEP_TO", "21:00")       # deposits counted until (exclusive)
PLAY_UNTIL = os.environ.get("PLAY_UNTIL", "23:59")   # spins stay usable to end of day; the link still dies at midnight (biz_date)
PLAY_FROM = os.environ.get("PLAY_FROM", DEP_FROM)    # spins playable from (free links check this; defaults to DEP_FROM like cg3)
MIN_PRIZE = min(p["amt"] for p in LIVE_PRIZES)
MAX_PRIZE = max(p["amt"] for p in PRIZES)

def _pct(w: int) -> float:
    """Recover the intended display percent from a raw pick_prize() weight -- exact, no float
    drift, since weight was always built as percent*PRIZE_WEIGHT_SCALE in the first place."""
    v = w / PRIZE_WEIGHT_SCALE
    return int(v) if v == int(v) else round(v, 4)


CONFIG = {
    "brand": BRAND, "game": GAME_NAME, "version": "fw2", "cabins": N,
    "prizes": [{"amt": p["amt"], "p": _pct(p["p"])} for p in PRIZES],
    "minDeposit": MIN_DEPOSIT, "turnover": TURNOVER_MULT, "wagerCats": WAGER_CATS, "dailyCap": DAILY_CAP,
    "roundsPerDay": ROUNDS_PER_DAY, "entryMode": ENTRY_MODE, "depFrom": DEP_FROM, "depTo": DEP_TO, "playUntil": PLAY_UNTIL, "maxPrize": MAX_PRIZE,
}


# ---------------------------------------------------------------- helpers
def now():
    return datetime.now(TZ)


def today():
    return now().strftime("%Y-%m-%d")


def admin_token() -> str:
    return hmac.new(SECRET_KEY.encode(), ADMIN_PASSWORD.encode(), hashlib.sha256).hexdigest()


def require_admin() -> bool:
    return hmac.compare_digest(request.headers.get("X-Admin-Token", ""), admin_token())


def require_admin_or_share_token() -> bool:
    """Same as require_admin(), but also accepts ?token=<REPORT_SHARE_TOKEN> as an alternate
    credential -- used ONLY by /api/links-today so the no-password public report mirror can
    read it without the admin password. Every other admin route stays require_admin()-only."""
    if require_admin():
        return True
    if not REPORT_SHARE_TOKEN:  # feature off -- never let an empty arg match an empty token
        return False
    return hmac.compare_digest(request.args.get("token", ""), REPORT_SHARE_TOKEN)


def db(autocommit=True):
    conn = psycopg2.connect(DATABASE_URL, connect_timeout=15)
    conn.autocommit = autocommit
    return conn


_INIT_LOCK = int(hashlib.sha256(("fw2-init:" + os.environ.get("BRAND", "")).encode()).hexdigest()[:15], 16)


def init_db():
    with db() as conn, conn.cursor() as cur:
        # Every gunicorn worker imports this module, so every worker runs init_db(). An
        # ALTER TABLE with real work to do takes AccessExclusiveLock, and two workers racing the
        # same relation DEADLOCK -- the worker fails to boot and gunicorn shuts the master down.
        # Serialise the migration: the loser waits, then finds the IF NOT EXISTS clauses already
        # satisfied. The session lock is released when `with db()` closes the connection.
        cur.execute("SELECT pg_advisory_lock(%s)", (_INIT_LOCK,))
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS cg_sessions (
                code TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                account TEXT NOT NULL,
                name TEXT NOT NULL DEFAULT '',
                biz_date TEXT NOT NULL,
                created_at BIGINT NOT NULL
            )
            """
        )
        cur.execute("CREATE INDEX IF NOT EXISTS cg_sessions_user_date_idx ON cg_sessions (user_id, biz_date)")
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS cg_settings (
                biz_date TEXT PRIMARY KEY,
                daily_cap INTEGER NOT NULL,
                updated_at BIGINT NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS fw_spins (
                id SERIAL PRIMARY KEY,
                code TEXT NOT NULL,
                user_id INTEGER NOT NULL,
                account TEXT NOT NULL,
                biz_date TEXT NOT NULL,
                round_no INTEGER NOT NULL,
                cabin INTEGER NOT NULL,
                tier INTEGER NOT NULL,
                need INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'open',
                amount INTEGER NOT NULL DEFAULT 0,
                dep DOUBLE PRECISION NOT NULL DEFAULT 0,
                slot DOUBLE PRECISION NOT NULL DEFAULT 0,
                slot_base DOUBLE PRECISION NOT NULL DEFAULT 0,
                seen INTEGER NOT NULL DEFAULT 0,
                created_at BIGINT NOT NULL,
                spun_at BIGINT,
                cleared_at BIGINT,
                UNIQUE (user_id, biz_date, round_no)
            )
            """
        )
        cur.execute("CREATE INDEX IF NOT EXISTS fw_spins_date_idx ON fw_spins (biz_date, status)")
        cur.execute("CREATE INDEX IF NOT EXISTS fw_spins_user_idx ON fw_spins (user_id, status)")
        # Admin "enable spin" override for ONE open round (bet sync lagging/broken): skips only the
        # turnover check. Deposit, play window, cap, kill switch still apply. Audit = time + note.
        cur.execute("ALTER TABLE fw_spins ADD COLUMN IF NOT EXISTS bet_override BIGINT")
        cur.execute("ALTER TABLE fw_spins ADD COLUMN IF NOT EXISTS bet_override_note TEXT")
        # centavo amounts (7.77-style ladder, 2026-11-22): widen the old INTEGER amount column
        cur.execute("ALTER TABLE fw_spins ALTER COLUMN amount TYPE DOUBLE PRECISION")
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS fw_kill_switch (
                id INTEGER PRIMARY KEY DEFAULT 1,
                stopped BOOLEAN NOT NULL DEFAULT FALSE,
                note TEXT NOT NULL DEFAULT '',
                updated_at BIGINT
            )
            """
        )
        cur.execute("INSERT INTO fw_kill_switch (id, stopped) VALUES (1, FALSE) ON CONFLICT (id) DO NOTHING")
        # promo free links (ported from rollem/tamasa): site player + TG username, ONE round, no
        # deposit/turnover gate, same-day expiry. Free rounds count against the daily cap but never
        # advance or claim milestones. Forced (unverified) links carry a synthetic negative user_id --
        # a 48-bit value, so these two columns MUST be widened from INTEGER or the insert overflows.
        cur.execute("ALTER TABLE cg_sessions ALTER COLUMN user_id TYPE BIGINT")
        cur.execute("ALTER TABLE fw_spins ALTER COLUMN user_id TYPE BIGINT")
        cur.execute("ALTER TABLE cg_sessions ADD COLUMN IF NOT EXISTS free BOOLEAN NOT NULL DEFAULT FALSE")
        cur.execute("ALTER TABLE cg_sessions ADD COLUMN IF NOT EXISTS tg TEXT NOT NULL DEFAULT ''")
        cur.execute("ALTER TABLE fw_spins ADD COLUMN IF NOT EXISTS free BOOLEAN NOT NULL DEFAULT FALSE")


def clean_code(s: str) -> str:
    return "".join(ch for ch in (s or "").lower() if ch.isalnum())[:32] or "player"


def ms():
    return int(time.time() * 1000)


def hm_of(t):
    return t.strftime("%H:%M")



# ---- milestone prizes (JD 2026-11-14) — same rule as the cg3 games --------------------------------
# Nth paid spin of THIS wheel (all time, all players): every 50th pays P288, every 30th P198 (50 wins
# ties). Advisory lock serialises the count; if the day's cap cannot cover it the normal draw stands.
MILESTONES = sorted(([int(n), int(a)] for n, a in json.loads(os.environ.get("MILESTONES") or "[[50,288],[30,198]]")),
                    key=lambda m: -m[0])
MAX_WIN = int(float(os.environ.get("MAX_WIN", "300")))   # JD: "no win above 300" — hard ceiling on any spin
assert all(a <= MAX_WIN for _, a in MILESTONES), "a MILESTONES amount is above MAX_WIN"
_MS_LOCK = int(hashlib.sha256(("fw2-milestone:" + os.environ.get("BRAND", "gopyesta")).encode()).hexdigest()[:15], 16)


def milestone_prize(cur) -> int:
    if not MILESTONES:
        return 0
    cur.execute("SELECT pg_advisory_xact_lock(%s)", (_MS_LOCK,))
    cur.execute("SELECT COUNT(*) AS n FROM fw_spins WHERE status='paid' AND NOT free")
    row = cur.fetchone()
    n = int((row["n"] if isinstance(row, dict) else row[0]) or 0) + 1
    for every, amt in MILESTONES:
        if every > 0 and n % every == 0:
            return amt
    return 0


def pick_prize() -> int:
    """Weighted random draw over the live (p > 0) prizes, matching the raw export's pickPrize()."""
    tot = sum(p["p"] for p in LIVE_PRIZES)
    r = secrets.randbelow(tot)
    for p in LIVE_PRIZES:
        r -= p["p"]
        if r < 0:
            return p["amt"]
    return LIVE_PRIZES[-1]["amt"]


def find_user(cur, account: str):
    """Look up by username, numeric user ID, or in-game ID ("GP"+referral_code) — same triple lookup as gopyesta-member-verify."""
    q = account.strip()
    rq = q[2:] if q.lower().startswith("gp") and len(q) > 2 else q  # in-game ID = "GP" + referral_code
    cur.execute(
        "SELECT user_id, account, COALESCE(real_name,'') AS real_name "
        "FROM users WHERE COALESCE(is_test,0)=0 AND (LOWER(account)=LOWER(%s) OR CAST(user_id AS TEXT)=%s "
        "OR LOWER(referral_code)=LOWER(%s)) LIMIT 1",
        (q, q, rq),
    )
    return cur.fetchone()


def window_deposits(cur, user_id: int, date: str):
    cur.execute(
        "SELECT amount, created_at FROM deposits "
        "WHERE user_id=%s AND biz_date=%s AND order_status='Success' "
        "AND substr(created_at,12,5) >= %s AND substr(created_at,12,5) < %s "
        "ORDER BY created_at",
        (user_id, date, DEP_FROM, DEP_TO),
    )
    return [{"amount": float(r["amount"]), "at": r["created_at"][11:16]} for r in cur.fetchall()]


def bets_by_cat(cur, user_id: int, date: str):
    """{category: valid_bet} for the day + latest sync time. None if the table isn't there."""
    try:
        cur.execute(
            "SELECT category, COALESCE(valid_bet,0) AS valid_bet, updated_at FROM bets_daily_category "
            "WHERE user_id=%s AND biz_date=%s",
            (user_id, date),
        )
        rows = cur.fetchall()
    except psycopg2.Error:
        return None, None
    synced = max((r["updated_at"] or "" for r in rows), default=None) or None
    return {r["category"]: float(r["valid_bet"] or 0) for r in rows}, synced


def slot_bets_from(cur, user_id: int, date_from: str):
    """Valid bet in the counted categories on every day >= date_from (for turnover that spans days)."""
    try:
        cur.execute(
            "SELECT COALESCE(SUM(valid_bet),0) AS v FROM bets_daily_category "
            "WHERE user_id=%s AND biz_date >= %s AND category = ANY(%s)",
            (user_id, date_from, WAGER_CATS),
        )
        return float(cur.fetchone()["v"] or 0)
    except psycopg2.Error:
        return 0.0


def spins_for(cur, user_id: int, date: str):
    # regular rounds only -- a promo free round never consumes (or counts toward) the funded ladder
    cur.execute("SELECT * FROM fw_spins WHERE user_id=%s AND biz_date=%s AND NOT free ORDER BY round_no",
                (user_id, date))
    return [dict(r) for r in cur.fetchall()]


def links_issued_today(cur, user_id: int, date: str) -> int:
    """How many times a link/code was generated for this player today -- distinct from
    roundsUsed (each spin), since the auto-fresh-link behavior issues a new code once the
    existing one's round has been spun, even before the next round is created/won."""
    cur.execute("SELECT COUNT(*) AS n FROM cg_sessions WHERE user_id=%s AND biz_date=%s AND NOT free",
                (user_id, date))
    return int(cur.fetchone()["n"])


def daily_cap_for(cur, date: str) -> int:
    cur.execute("SELECT daily_cap FROM cg_settings WHERE biz_date=%s", (date,))
    r = cur.fetchone()
    return int(r["daily_cap"]) if r else DAILY_CAP


def cap_used(cur, date: str) -> int:
    cur.execute("SELECT COALESCE(SUM(amount),0) AS used FROM fw_spins WHERE biz_date=%s AND status='paid'", (date,))
    return int(cur.fetchone()["used"])


def cap_info(cur, date: str):
    cap = daily_cap_for(cur, date)
    used = cap_used(cur, date)
    left = max(0, cap - used)
    stopped, stop_note = kill_switch_status(cur)
    return {"dailyCap": cap, "capUsed": used, "capLeft": left, "capped": left < MIN_PRIZE,
            "stopped": stopped, "stopNote": stop_note}


def kill_switch_status(cur):
    """Global emergency stop — independent of daily_cap/biz_date, survives past midnight.
    Added 2026-10-29 after a live exploit incident so admin can halt ALL play instantly."""
    cur.execute("SELECT stopped, note FROM fw_kill_switch WHERE id=1")
    r = cur.fetchone()
    return (bool(r["stopped"]), r["note"] or "") if r else (False, "")


def pub_spin(r):
    return {"id": r["id"], "day": r["biz_date"], "round_no": r["round_no"], "cabin": r["cabin"],
            "need": int(r["need"]), "status": r["status"], "amount": float(r["amount"] or 0), "seen": int(r["seen"] or 0),
            "dep": float(r["dep"] or 0), "slot": float(r["slot"] or 0),
            "spun_at": datetime.fromtimestamp(r["spun_at"] / 1000, TZ).strftime("%Y-%m-%d %H:%M") if r.get("spun_at") else None,
            "free": bool(r.get("free")),
            "cleared": bool(r.get("cleared_at"))}


def wager(cur, user_id: int):
    """Bonus awaiting turnover: TURNOVER_MULT × the uncleared rewards, in slot+casino bets made after the oldest one."""
    cur.execute("SELECT * FROM fw_spins WHERE user_id=%s AND status='paid' ORDER BY spun_at", (user_id,))
    rows = [dict(r) for r in cur.fetchall()]
    cleared = sum(float(r["amount"]) for r in rows if r.get("cleared_at"))
    open_rows = [r for r in rows if not r.get("cleared_at")]
    if not open_rows or TURNOVER_MULT <= 0:
        return {"bonus": 0, "need": 0, "done": 0, "cleared": cleared}
    bonus = sum(float(r["amount"]) for r in open_rows)
    need = bonus * TURNOVER_MULT
    first = open_rows[0]
    done = max(0.0, slot_bets_from(cur, user_id, first["biz_date"]) - float(first["slot_base"] or 0))
    if done >= need:
        cur.execute("UPDATE fw_spins SET cleared_at=%s WHERE id = ANY(%s)", (ms(), [r["id"] for r in open_rows]))
        return {"bonus": 0, "need": 0, "done": 0, "cleared": cleared + bonus}
    return {"bonus": bonus, "need": need, "done": done, "cleared": cleared}


def summary(cur, user, date: str):
    uid = user["user_id"]
    deps = window_deposits(cur, uid, date)
    dep_total = sum(d["amount"] for d in deps)
    cats, synced = bets_by_cat(cur, uid, date)
    slot_today = sum(v for c, v in (cats or {}).items() if c in WAGER_CATS)
    other = sum(v for c, v in (cats or {}).items() if c not in WAGER_CATS)
    rows = spins_for(cur, uid, date)
    cur_row = rows[-1] if rows else None
    # Baseline round that anchors the CURRENT/NEXT round's INCREMENTAL progress. While cur_row is
    # OPEN (in progress, not yet won), it hasn't consumed anything yet -- the baseline is the
    # round BEFORE it (rows[-2]). Once cur_row is PAID, it's the one most recently consumed, so
    # IT is the baseline for whatever comes next -- using rows[-2] there double-counted a paid
    # round's own consumption (broke starting at round 3, found 2026-10-29 adding unlimited
    # spins/day). `dep` (not `need`) is what reconstructs the baseline's absolute cumulative
    # target, since `need` itself is redefined below to be incremental, not cumulative.
    if cur_row is None:
        baseline = None
    elif cur_row["status"] == "open":
        baseline = rows[-2] if cur_row["round_no"] > 1 else None
    else:
        baseline = cur_row
    base = float(baseline["slot_base"] or 0) if baseline else 0.0
    prior_need = (max(MIN_DEPOSIT, float(baseline["dep"] or 0)) * TURNOVER_MULT) if baseline else 0.0
    slot = max(0.0, slot_today - base)
    t = now()
    hm = hm_of(t)
    override = bool(cur_row and cur_row["status"] == "open" and cur_row.get("bet_override"))
    play_open = hm <= PLAY_UNTIL
    used = len(rows)
    open_row = bool(cur_row and cur_row["status"] == "open")
    plays_total = None
    missing = []
    if ENTRY_MODE in ("deposit", "accum"):
        # deposit (2026-11-22): each qualifying deposit funds its OWN spin.
        # accum (2026-11-24, JD): every MIN_DEPOSIT pesos of ACCUMULATED Success deposits = 1 spin
        # (₱400 = 2), however the deposits are split. In both modes the gates are ABSOLUTE: spin k
        # needs today's slot turnover >= TURNOVER_MULT x (the deposit value behind spins 1..k); the
        # incremental-baseline machinery above is deliberately unused.
        k = used if open_row else used + 1
        if ENTRY_MODE == "accum":
            plays_total = min(int(dep_total // MIN_DEPOSIT), ROUNDS_PER_DAY)
            need_amt = TURNOVER_MULT * MIN_DEPOSIT * k
        else:
            quals = [d for d in deps if d["amount"] >= MIN_DEPOSIT]
            plays_total = min(len(quals), ROUNDS_PER_DAY)
            need_amt = TURNOVER_MULT * sum(d["amount"] for d in quals[:min(k, len(quals))])
        slot = slot_today
        dep_ok = 1 <= k <= plays_total
        bet_ok = slot >= need_amt or override
        if used >= ROUNDS_PER_DAY and not open_row:
            missing.append("tapos na ang %d ikot mo ngayong araw" % ROUNDS_PER_DAY)
        elif not dep_ok:
            if ENTRY_MODE == "accum":
                short = max(0.0, MIN_DEPOSIT * k - dep_total)
                missing.append("mag-deposit pa ng ₱%s (bawat ₱%s sa kabuuang deposit = 1 ikot)" % (f"{short:,.0f}", f"{MIN_DEPOSIT:,.0f}"))
            else:
                missing.append("mag-deposit pa ng ₱%s pataas (bawat deposit = 1 ikot)" % f"{MIN_DEPOSIT:,.0f}")
        if not bet_ok:
            missing.append("mag-slots/casino pa ng ₱%s" % f"{need_amt - slot:,.0f}")
    else:
        dep_ok = dep_total >= MIN_DEPOSIT
        # THIS round's own incremental turnover target: the cumulative deposit-based target minus
        # whatever the baseline round already required -- NOT the full cumulative figure, which would
        # compare a RELATIVE `slot` against an ABSOLUTE target and demand far more than intended
        # (found 2026-10-29 via a real player: round 1 needed ₱200, round 2 was wrongly requiring
        # ₱625 absolute instead of ₱200 more on top of what round 1 already covered).
        need_amt = max(0.0, max(MIN_DEPOSIT, dep_total) * TURNOVER_MULT - prior_need)
        bet_ok = slot >= need_amt or override
        if not dep_ok:
            missing.append("mag-deposit pa ng ₱%s" % f"{MIN_DEPOSIT - dep_total:,.0f}")
        if not bet_ok:
            missing.append("mag-slots/casino pa ng ₱%s" % f"{need_amt - slot:,.0f}")
    wg = wager(cur, uid)   # may mark rows cleared -> fetch history after it
    cur.execute(
        "SELECT * FROM fw_spins WHERE user_id=%s AND status='paid' ORDER BY spun_at DESC LIMIT 30", (uid,))
    hist = [pub_spin(dict(r)) for r in cur.fetchall()]
    d0 = datetime.strptime(date, "%Y-%m-%d")
    mon = d0 - timedelta(days=d0.weekday())
    week_days = [(mon + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(7)]
    paid_by_day = {}
    for h in hist:
        if h["day"] in week_days:
            paid_by_day[h["day"]] = paid_by_day.get(h["day"], 0) + h["amount"]
    week = [{"day": d, "amount": paid_by_day.get(d, None if (d == date and cur_row and cur_row["status"] == "open") else -1)}
            for d in week_days]
    return {
        "account": user["account"],
        "name": user["real_name"] or user["account"],
        "date": date,
        "deposits": deps,
        "dep": dep_total,
        "slot": slot,
        "slotToday": slot_today,
        "other": other,
        "syncedAt": synced,
        "cur": pub_spin(cur_row) if cur_row else None,
        "roundsUsed": len(rows),
        "linksIssued": links_issued_today(cur, uid, date),
        # A NEW round (cur_row missing/paid) is only pickable when need_amt > 0 -- i.e. there is
        # genuinely NEW, unconsumed deposit to fund it. need_amt hits exactly 0 whenever dep_total
        # hasn't grown since the baseline round's own `dep` snapshot, which is the ordinary state
        # right after winning any round -- without this guard EVERY further round is free with no
        # new deposit at all (real incident 2026-10-29: 38 free rounds, ₱816, one player, ~10 min).
        "canPick": open_row
                   or (used < ROUNDS_PER_DAY
                       and ((used < plays_total) if ENTRY_MODE in ("deposit", "accum") else need_amt > 0)),
        "playsTotal": plays_total,
        "entryMode": ENTRY_MODE,
        "needAmt": need_amt,
        "depOk": dep_ok,
        "betOk": bet_ok,
        "betOverride": override,
        "betOverrideNote": (cur_row.get("bet_override_note") or "") if override else "",
        "ready": bool(cur_row) and cur_row["status"] == "open" and dep_ok and bet_ok and play_open,
        "missing": missing,
        "wager": wg,
        "hist": hist,
        "week": week,
        **cap_info(cur, date),
        "windowOpen": DEP_FROM <= hm < DEP_TO,
        "playOpen": play_open,
        "serverTime": t.strftime("%Y-%m-%d %H:%M"),
    }


def post_ledger(payload: dict):
    def _go():
        try:
            req = urllib.request.Request(
                LEDGER_URL, data=json.dumps(payload).encode(),
                headers={"Content-Type": "application/json"}, method="POST",
            )
            urllib.request.urlopen(req, timeout=8).read()
        except Exception:
            pass
    threading.Thread(target=_go, daemon=True).start()


# ---------------------------------------------------------------- admin API
@app.route("/api/admin-login", methods=["POST"])
def admin_login():
    payload = request.get_json(force=True, silent=True) or {}
    if not hmac.compare_digest(payload.get("password", ""), ADMIN_PASSWORD):
        return jsonify({"error": "invalid"}), 403
    return jsonify({"token": admin_token()})


@app.route("/api/lookup", methods=["GET"])
def lookup():
    if not require_admin():
        return jsonify({"error": "forbidden"}), 403
    account = (request.args.get("account") or "").strip()
    if not account:
        return jsonify({"error": "account required"}), 400
    date = today()
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        user = find_user(cur, account)
        if not user:
            return jsonify({"found": False, "account": account, **cap_info(cur, date)})
        s = summary(cur, user, date)
        cur.execute(
            "SELECT code FROM cg_sessions WHERE user_id=%s AND biz_date=%s AND NOT free ORDER BY created_at DESC LIMIT 1",
            (user["user_id"], date),
        )
        row = cur.fetchone()
    s["found"] = True
    s["code"] = row["code"] if row else None
    return jsonify(s)


@app.route("/api/link", methods=["POST"])
def make_link():
    """Create (or reuse) today's player link for an account. Auto-fresh: if the existing link's
    latest round has already been spun (paid), a new code is issued automatically -- the goal is
    tied to the account/day, not the code, so this is cosmetic, never resets progress. `fresh:
    true` still forces a new code outright (e.g. even while a round is still open).
    Refused while today's budget is used up (admin can raise it with /api/cap)."""
    if not require_admin():
        return jsonify({"error": "forbidden"}), 403
    payload = request.get_json(force=True, silent=True) or {}
    account = (payload.get("account") or "").strip()
    fresh = bool(payload.get("fresh"))
    date = today()
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        stopped, stop_note = kill_switch_status(cur)
        if stopped:
            return jsonify({"error": "stopped", "msg": "Naka-pause ang race ngayon" + (f" ({stop_note})" if stop_note else "") + " — hindi makakagawa ng bagong link."}), 409
        user = find_user(cur, account)
        if not user:
            return jsonify({"error": "account not found"}), 404
        ci = cap_info(cur, date)
        if ci["capped"]:
            return jsonify({"error": "cap", "msg": "Naabot na ang daily budget — hindi makakagawa ng link. "
                            "Taasan ang budget kung kailangan.", **ci}), 409
        code = None
        if not fresh:
            cur.execute(
                "SELECT code FROM cg_sessions WHERE user_id=%s AND biz_date=%s AND NOT free ORDER BY created_at DESC LIMIT 1",
                (user["user_id"], date),
            )
            row = cur.fetchone()
            existing_code = row["code"] if row else None
            if existing_code:
                rows = spins_for(cur, user["user_id"], date)
                already_used = bool(rows) and rows[-1]["status"] == "paid"
                if not already_used:
                    code = existing_code
        if not code:
            code = clean_code(user["account"]) + "-" + secrets.token_hex(2)
            cur.execute(
                "INSERT INTO cg_sessions (code, user_id, account, name, biz_date, created_at) "
                "VALUES (%s,%s,%s,%s,%s,%s)",
                (code, user["user_id"], user["account"], user["real_name"] or "", date, ms()),
            )
        s = summary(cur, user, date)
    s["found"] = True
    s["code"] = code
    return jsonify(s)


@app.route("/api/free-link", methods=["POST"])
def make_free_link():
    """Promo free link: site player + TG username -> ONE free round today, no deposit or turnover.
    Each call makes a NEW link; the win still comes off the daily budget. Unknown accounts need
    force=true (admin-confirmed) and are marked unverified."""
    if not require_admin():
        return jsonify({"error": "forbidden"}), 403
    payload = request.get_json(force=True, silent=True) or {}
    account = (payload.get("account") or "").strip()
    tg = (payload.get("tg") or "").strip().lstrip("@")[:64]
    force = bool(payload.get("force"))
    if not account:
        return jsonify({"error": "account required", "msg": "Ilagay ang game username ng player."}), 400
    if not tg:
        return jsonify({"error": "tg required", "msg": "Ilagay ang Telegram username ng player."}), 400
    date = today()
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        stopped, stop_note = kill_switch_status(cur)
        if stopped:
            return jsonify({"error": "stopped", "msg": "Naka-pause ang race ngayon" + (f" ({stop_note})" if stop_note else "") + " — hindi makakagawa ng promo link."}), 409
        try:
            user = find_user(cur, account)
            lookup_down = False
        except Exception:  # noqa: BLE001 — the platform tables may be mid-sync
            user = None
            lookup_down = True
        if not user and not force:
            msg = ("Hindi ma-check ang player — mukhang down ang database/sync. " if lookup_down
                   else "Hindi makita ang player na iyan sa database — baka bagong register o hindi pa naka-sync. ")
            return jsonify({"error": "account not found", "needForce": True,
                            "msg": msg + "Pwede mo itong i-FORCE kung sigurado kang totoo ang account."}), 404
        if not user:
            uid = -int(hashlib.sha256(account.lower().encode()).hexdigest()[:12], 16)
            user = {"user_id": uid, "account": account, "real_name": ""}
        ci = cap_info(cur, date)
        if ci["capped"]:
            return jsonify({"error": "cap", "msg": "Naabot na ang daily budget — hindi makakagawa ng promo link.", **ci}), 409
        code = None
        for _ in range(4):
            attempt = clean_code(user["account"]) + "-f" + secrets.token_hex(2)
            try:
                cur.execute("INSERT INTO cg_sessions (code, user_id, account, name, biz_date, created_at, free, tg) "
                            "VALUES (%s,%s,%s,%s,%s,%s,TRUE,%s)",
                            (attempt, user["user_id"], user["account"], user["real_name"] or "", date, ms(), tg))
                code = attempt
                break
            except psycopg2.IntegrityError:
                continue
        if not code:
            return jsonify({"error": "retry", "msg": "Subukan ulit."}), 500
    return jsonify({"ok": True, "code": code, "account": user["account"],
                    "name": user["real_name"] or user["account"], "tg": tg,
                    "verified": user["user_id"] > 0, **ci})


@app.route("/api/free-links", methods=["GET"])
def free_links():
    """Today's (or [from,to]) promo free links with their used/unused state, newest first."""
    if not require_admin_or_share_token():
        return jsonify({"error": "forbidden"}), 403
    t = today()
    date_from = request.args.get("from") or t
    date_to = request.args.get("to") or t
    if not _valid_iso_date(date_from):
        date_from = t
    if not _valid_iso_date(date_to):
        date_to = t
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT s.code, s.account, s.name, s.tg, s.created_at, s.biz_date, s.user_id, "
                    "p.amount, p.spun_at "
                    "FROM cg_sessions s LEFT JOIN fw_spins p ON p.code = s.code AND p.status = 'paid' "
                    "WHERE s.free AND s.biz_date BETWEEN %s AND %s ORDER BY s.created_at DESC LIMIT 500",
                    (date_from, date_to))
        rows = cur.fetchall()
    links = [{"code": r["code"], "account": r["account"], "name": r["name"] or r["account"], "tg": r["tg"] or "",
              "day": r["biz_date"], "used": r["amount"] is not None, "verified": int(r["user_id"]) > 0,
              "amount": float(r["amount"] or 0),
              "game": GAME_NAME if r["amount"] is not None else "",
              "madeAt": datetime.fromtimestamp(r["created_at"] / 1000, TZ).strftime("%H:%M"),
              "usedAt": datetime.fromtimestamp(r["spun_at"] / 1000, TZ).strftime("%H:%M") if r.get("spun_at") else ""}
             for r in rows]
    return jsonify({"from": date_from, "to": date_to, "links": links})


@app.route("/api/cap", methods=["GET", "POST"])
def cap():
    """GET: today's budget. POST {dailyCap}: set today's budget (>= what's already awarded)."""
    if not require_admin():
        return jsonify({"error": "forbidden"}), 403
    date = today()
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        if request.method == "POST":
            payload = request.get_json(force=True, silent=True) or {}
            try:
                new_cap = int(payload.get("dailyCap"))
            except (TypeError, ValueError):
                return jsonify({"error": "dailyCap must be a whole number"}), 400
            used = cap_used(cur, date)
            if new_cap < used:
                return jsonify({"error": "below used", "msg": "Hindi pwedeng mas mababa sa nagamit na (₱%d)." % used}), 400
            if new_cap > 1_000_000:
                return jsonify({"error": "too high"}), 400
            cur.execute(
                "INSERT INTO cg_settings (biz_date, daily_cap, updated_at) VALUES (%s,%s,%s) "
                "ON CONFLICT (biz_date) DO UPDATE SET daily_cap=EXCLUDED.daily_cap, updated_at=EXCLUDED.updated_at",
                (date, new_cap, ms()),
            )
        return jsonify({"ok": True, "date": date, "defaultCap": DAILY_CAP, **cap_info(cur, date)})


def _valid_iso_date(s: str) -> bool:
    try:
        datetime.strptime(s, "%Y-%m-%d")
        return True
    except (TypeError, ValueError):
        return False


@app.route("/api/links-today", methods=["GET"])
def links_today():
    """Admin overview: every player with a link in [from,to] (both inclusive, PH calendar dates,
    default today-today), how many links were issued to them, and how many rounds they've
    actually played -- answers "how many link issue and which player" without having to Check
    each account one at a time. Bad/missing from/to silently fall back to today, same contract
    as the wins-ledger's date filter. Accepts either the admin token OR the public report's
    share token (see require_admin_or_share_token)."""
    if not require_admin_or_share_token():
        return jsonify({"error": "forbidden"}), 403
    t = today()
    date_from = request.args.get("from") or t
    date_to = request.args.get("to") or t
    if not _valid_iso_date(date_from):
        date_from = t
    if not _valid_iso_date(date_to):
        date_to = t
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute(
            "SELECT user_id, account, MAX(name) AS name, MAX(created_at) AS last_link_at, "
            "COUNT(*) FILTER (WHERE free) AS free_links "
            "FROM cg_sessions WHERE biz_date BETWEEN %s AND %s GROUP BY user_id, account", (date_from, date_to))
        players = {r["user_id"]: dict(r) for r in cur.fetchall()}
        # In-game ID shown next to the username -- same "GP"+referral_code format find_user()
        # accepts for lookup, so staff can search by whichever one they were given.
        if players:
            cur.execute("SELECT user_id, referral_code FROM users WHERE user_id = ANY(%s)", (list(players.keys()),))
            for r in cur.fetchall():
                if r["user_id"] in players:
                    players[r["user_id"]]["gpId"] = "GP" + r["referral_code"] if r["referral_code"] else ""
        # "Links" = DISTINCT codes actually used for a round (fw_spins.code), NOT every code
        # cg_sessions ever issued -- a staff "Bagong link" click that was never spun shouldn't
        # inflate the count. 2026-10-31: changed so Links lines up with Rounds for the normal
        # flow (each paid round auto-issues a fresh code before the next pick).
        cur.execute(
            "SELECT user_id, COUNT(DISTINCT code) FILTER (WHERE NOT free) AS links, "
            "COUNT(*) FILTER (WHERE NOT free) AS rounds, "
            "COALESCE(SUM(amount) FILTER (WHERE status='paid' AND NOT free),0) AS won, "
            "COUNT(*) FILTER (WHERE free) AS free_rounds, "
            "COALESCE(SUM(amount) FILTER (WHERE status='paid' AND free),0) AS free_won "
            "FROM fw_spins WHERE biz_date BETWEEN %s AND %s GROUP BY user_id", (date_from, date_to))
        for r in cur.fetchall():
            if r["user_id"] in players:
                players[r["user_id"]]["links"] = int(r["links"])
                players[r["user_id"]]["rounds"] = int(r["rounds"])
                players[r["user_id"]]["won"] = round(float(r["won"] or 0), 2)   # centavo prizes (P7.77)
                # promo free races are shown apart, same fields as the other games' reports
                players[r["user_id"]]["free_rounds"] = int(r["free_rounds"] or 0)
                players[r["user_id"]]["free_won"] = round(float(r["free_won"] or 0), 2)
        # Deposit amount/count -- same DEP_FROM/DEP_TO time-of-day window the wheel itself counts
        # (window_deposits()), so this matches what each player's own goal progress showed.
        cur.execute(
            "SELECT user_id, COALESCE(SUM(amount),0) AS dep_amount, COUNT(*) AS dep_count "
            "FROM deposits WHERE biz_date BETWEEN %s AND %s AND order_status='Success' "
            "AND substr(created_at,12,5) >= %s AND substr(created_at,12,5) < %s "
            "GROUP BY user_id", (date_from, date_to, DEP_FROM, DEP_TO))
        for r in cur.fetchall():
            if r["user_id"] in players:
                players[r["user_id"]]["depAmount"] = float(r["dep_amount"])
                players[r["user_id"]]["depCount"] = int(r["dep_count"])
        # Turnover -- WAGER_CATS only (egame,casino), matching what the wheel gates on.
        cur.execute(
            "SELECT user_id, COALESCE(SUM(valid_bet),0) AS turnover "
            "FROM bets_daily_category WHERE biz_date BETWEEN %s AND %s AND category = ANY(%s) "
            "GROUP BY user_id", (date_from, date_to, WAGER_CATS))
        for r in cur.fetchall():
            if r["user_id"] in players:
                players[r["user_id"]]["turnover"] = float(r["turnover"])
    rows = list(players.values())
    for r in rows:
        r.setdefault("links", 0)
        r.setdefault("rounds", 0)
        r.setdefault("won", 0)
        r.setdefault("free_rounds", 0)
        r.setdefault("free_won", 0)
        r["free_links"] = int(r.get("free_links") or 0)
        r.setdefault("depAmount", 0)
        r.setdefault("depCount", 0)
        r.setdefault("turnover", 0)
        r.setdefault("gpId", "")
    rows.sort(key=lambda r: r["last_link_at"], reverse=True)
    return jsonify({"from": date_from, "to": date_to, "players": rows})


@app.route("/api/enable-spin", methods=["POST"])
def enable_spin():
    """Admin fallback when the bet sync lags: POST {account, note, enable=true|false} marks the
    player's CURRENT OPEN round as turnover-satisfied. One round only; deposit/window/cap/kill
    switch still apply. enable=false removes the override."""
    if not require_admin():
        return jsonify({"error": "forbidden"}), 403
    payload = request.get_json(force=True, silent=True) or {}
    account = (payload.get("account") or "").strip()
    enable = payload.get("enable", True) is not False
    note = str(payload.get("note") or "").strip()[:200]
    date = today()
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        user = find_user(cur, account)
        if not user:
            return jsonify({"error": "account not found"}), 404
        rows = spins_for(cur, user["user_id"], date)
        cur_row = rows[-1] if rows else None
        if not cur_row or cur_row["status"] != "open":
            return jsonify({"error": "no_open_round",
                            "msg": "Walang bukas na round — kailangan munang pumili ng kalesa ang player."}), 409
        cur.execute("UPDATE fw_spins SET bet_override=%s, bet_override_note=%s WHERE id=%s AND status='open'",
                    (ms() if enable else None, note if enable else None, cur_row["id"]))
        s = summary(cur, user, date)
        cur.execute("SELECT code FROM cg_sessions WHERE user_id=%s AND biz_date=%s AND NOT free ORDER BY created_at DESC LIMIT 1",
                    (user["user_id"], date))
        row = cur.fetchone()
    s["found"] = True
    s["code"] = row["code"] if row else None
    return jsonify(s)


@app.route("/api/stop", methods=["GET", "POST"])
def stop_switch():
    """Global emergency stop — GET: current state. POST {stopped, note}: halt (or resume) ALL
    play instantly across every player/link, independent of date. Blocks /api/link, /api/pick,
    /api/spin. Added 2026-10-29 after a live exploit incident so staff have a one-click kill
    switch rather than needing a code deploy to stop active abuse."""
    if not require_admin():
        return jsonify({"error": "forbidden"}), 403
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        if request.method == "POST":
            payload = request.get_json(force=True, silent=True) or {}
            stopped = bool(payload.get("stopped"))
            note = str(payload.get("note", ""))[:200]
            cur.execute(
                "INSERT INTO fw_kill_switch (id, stopped, note, updated_at) VALUES (1,%s,%s,%s) "
                "ON CONFLICT (id) DO UPDATE SET stopped=EXCLUDED.stopped, note=EXCLUDED.note, updated_at=EXCLUDED.updated_at",
                (stopped, note, ms()),
            )
        s, n = kill_switch_status(cur)
        return jsonify({"ok": True, "stopped": s, "stopNote": n})


# ---------------------------------------------------------------- player API
@app.route("/api/config", methods=["GET"])
def config():
    return jsonify(CONFIG)


_PUB = ("dep", "slot", "slotToday", "other", "syncedAt", "cur", "roundsUsed", "canPick", "needAmt", "depOk", "betOk",
        "playsTotal", "entryMode",
        "ready", "missing", "wager", "hist", "week", "capLeft", "capped", "windowOpen", "playOpen", "serverTime",
        "stopped", "stopNote")


def _pub(s):
    return {k: s[k] for k in _PUB}


def _session_state(cur, sess):
    date = today()
    if sess.get("free"):
        # Promo link: a self-contained ONE-round state tied to THIS code. Reads nothing from the
        # platform tables, so a promo link keeps working when the deposit/bet sync is down or the
        # player is a brand-new register (a forced link has a negative synthetic user_id that the
        # platform tables know nothing about).
        cur.execute("SELECT * FROM fw_spins WHERE code=%s ORDER BY round_no", (sess["code"],))
        rows = [dict(r) for r in cur.fetchall()]
        cur_row = rows[-1] if rows else None
        ci = cap_info(cur, date)
        t = now()
        play_open = PLAY_FROM <= hm_of(t) <= PLAY_UNTIL
        expired = sess["biz_date"] != date
        paid = sum(float(r["amount"] or 0) for r in rows if r["status"] == "paid")
        s = {"account": sess["account"], "name": sess["name"] or sess["account"], "date": date,
             "deposits": [], "dep": 0, "slot": 0, "slotToday": 0, "other": 0, "syncedAt": None,
             "cur": pub_spin(cur_row) if cur_row else None,
             "roundsUsed": len(rows), "linksIssued": 1,
             "canPick": not rows and not expired and play_open,
             "playsTotal": 1, "entryMode": "free", "needAmt": 0, "depOk": True, "betOk": True,
             "betOverride": False, "betOverrideNote": "",
             "ready": bool(cur_row) and cur_row["status"] == "open" and play_open and not expired,
             "missing": [], "wager": {"bonus": 0, "need": 0, "done": 0, "cleared": paid},
             "hist": [pub_spin(r) for r in rows], "week": [], **ci,
             "windowOpen": False, "playOpen": play_open,
             "serverTime": t.strftime("%Y-%m-%d %H:%M")}
        out = {"exists": True, "code": sess["code"], "name": sess["name"] or sess["account"],
               "account": sess["account"], "expired": expired, "free": True,
               "tg": sess.get("tg") or "", "config": CONFIG, **_pub(s)}
        return out, s
    user = {"user_id": sess["user_id"], "account": sess["account"], "real_name": sess["name"]}
    s = summary(cur, user, date)
    out = {"exists": True, "code": sess["code"], "name": sess["name"] or sess["account"], "account": sess["account"],
           "expired": sess["biz_date"] != date, "config": CONFIG, **_pub(s)}
    return out, s


@app.route("/api/session/<code>", methods=["GET"])
def get_session(code):
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT * FROM cg_sessions WHERE code=%s", (code,))
        sess = cur.fetchone()
        if not sess:
            return jsonify({"exists": False})
        out, _ = _session_state(cur, sess)
    return jsonify(out)


def _locked_session(cur, code):
    cur.execute("SELECT * FROM cg_sessions WHERE code=%s FOR UPDATE", (code,))
    return cur.fetchone()


@app.route("/api/pick/<code>", methods=["POST"])
def pick(code):
    """Pick cabin 1..N for today (purely cosmetic — doesn't change odds or the eligibility gate;
    kept so the player can still choose which gondola will reveal the prize)."""
    payload = request.get_json(force=True, silent=True) or {}
    try:
        cabin = int(payload.get("cabin"))
    except (TypeError, ValueError):
        cabin = 0
    if not 1 <= cabin <= N:
        return jsonify({"error": "bad_cabin", "msg": "Pumili ng kalesa 1 hanggang 6."}), 400
    conn = db(autocommit=False)
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        sess = _locked_session(cur, code)
        if not sess:
            conn.rollback()
            return jsonify({"error": "no_session", "msg": "Hindi valid ang link."}), 404
        date = today()
        if sess["biz_date"] != date:
            conn.rollback()
            return jsonify({"error": "expired", "msg": "Expired na ang link na ito (ibang araw na)."}), 409
        stopped, stop_note = kill_switch_status(cur)
        if stopped:
            conn.rollback()
            return jsonify({"error": "stopped", "msg": "Naka-pause ang race ngayon" + (f" ({stop_note})" if stop_note else "") + "."}), 409
        if sess.get("free"):
            # promo free link: ONE round, no deposit/turnover gate. round_no >= 100 keeps it clear of
            # the deposit-funded 1..ROUNDS_PER_DAY ladder.
            if not (PLAY_FROM <= hm_of(now()) <= PLAY_UNTIL):
                conn.rollback()
                return jsonify({"error": "closed", "msg": "Sarado na ang laro para ngayong araw."}), 409
            cur.execute("SELECT id, status FROM fw_spins WHERE code=%s ORDER BY round_no", (code,))
            ex = [dict(r) for r in cur.fetchall()]
            if ex and ex[-1]["status"] == "open":
                cur.execute("UPDATE fw_spins SET cabin=%s, tier=0, need=0 WHERE id=%s", (cabin, ex[-1]["id"]))
            elif ex:
                conn.rollback()
                return jsonify({"error": "done",
                                "msg": "Nagamit na ang promo link na ito — isang laro lang bawat link. Salamat!"}), 409
            else:
                cur.execute("SELECT COALESCE(MAX(round_no),99)+1 AS n FROM fw_spins "
                            "WHERE user_id=%s AND biz_date=%s AND round_no>=100", (sess["user_id"], date))
                rn = int(cur.fetchone()["n"])
                cur.execute(
                    "INSERT INTO fw_spins (code, user_id, account, biz_date, round_no, cabin, tier, need, status, created_at, free) "
                    "VALUES (%s,%s,%s,%s,%s,%s,0,0,'open',%s,TRUE)",
                    (code, sess["user_id"], sess["account"], date, rn, cabin, ms()),
                )
            out, _ = _session_state(cur, sess)
            conn.commit()
            return jsonify(out)
        rows = spins_for(cur, sess["user_id"], date)
        cur_row = rows[-1] if rows else None
        user = {"user_id": sess["user_id"], "account": sess["account"], "real_name": sess["name"]}
        s = summary(cur, user, date)
        if not s["playOpen"]:
            # Same gate /api/spin has had all along (see below) -- without it a cabin could still be
            # picked after PLAY_UNTIL, which only looked harmless while PLAY_UNTIL was 21:00 and the
            # biz_date check was 3 hours away. Never rely on the frontend's canPick hint alone.
            conn.rollback()
            return jsonify({"error": "closed", "msg": "Sarado na ang laro para ngayong araw."}), 409
        need_amt = int(round(s["needAmt"]))
        if cur_row and cur_row["status"] == "open":
            cur.execute("UPDATE fw_spins SET cabin=%s, tier=0, need=%s WHERE id=%s", (cabin, need_amt, cur_row["id"]))
        elif len(rows) >= ROUNDS_PER_DAY:
            conn.rollback()
            return jsonify({"error": "done", "msg": "Tapos na ang races mo ngayong araw. Balik bukas."}), 409
        elif ENTRY_MODE in ("deposit", "accum") and len(rows) + 1 > (s.get("playsTotal") or 0):
            # deposit/accum mode: a new round exists only when NEW deposit value backs it
            conn.rollback()
            return jsonify({"error": "no_new_deposit", "msg": "Walang bagong deposit pa — bawat ₱%d sa kabuuang deposit = 1 race. Mag-deposit muna para sa susunod." % MIN_DEPOSIT}), 409
        elif ENTRY_MODE not in ("deposit", "accum") and need_amt <= 0:
            # Backend enforcement, not just the frontend/canPick hint: a round can only be created
            # when there is a genuinely NEW, unconsumed deposit to fund it (need_amt > 0). This is
            # the exact gate that was missing in the 2026-10-29 incident -- never rely on canPick
            # alone, since this route can be called directly.
            conn.rollback()
            return jsonify({"error": "no_new_deposit", "msg": "Walang bagong deposit pa. Mag-deposit muna para sa susunod na race."}), 409
        else:
            cur.execute(
                "INSERT INTO fw_spins (code, user_id, account, biz_date, round_no, cabin, tier, need, status, created_at) "
                "VALUES (%s,%s,%s,%s,%s,%s,0,%s,'open',%s)",
                (code, sess["user_id"], sess["account"], date, len(rows) + 1, cabin, need_amt, ms()),
            )
        out, _ = _session_state(cur, sess)
        conn.commit()
    except psycopg2.IntegrityError:
        conn.rollback()
        return jsonify({"error": "race", "msg": "Subukan ulit."}), 409
    finally:
        conn.close()
    return jsonify(out)


@app.route("/api/spin/<code>", methods=["POST"])
def spin(code):
    """START: spin now if today's goal is met. Server draws from the fixed prize ladder; the
    session row lock serialises spins."""
    conn = db(autocommit=False)
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        sess = _locked_session(cur, code)
        if not sess:
            conn.rollback()
            return jsonify({"error": "no_session", "msg": "Hindi valid ang link."}), 404
        date = today()
        if sess["biz_date"] != date:
            conn.rollback()
            return jsonify({"error": "expired", "msg": "Expired na ang link na ito (ibang araw na)."}), 409
        stopped, stop_note = kill_switch_status(cur)
        if stopped:
            conn.rollback()
            return jsonify({"error": "stopped", "msg": "Naka-pause ang race ngayon" + (f" ({stop_note})" if stop_note else "") + "."}), 409
        out, s = _session_state(cur, sess)
        c = s["cur"]
        if not c:
            conn.rollback()
            return jsonify({"error": "no_pick", "msg": "Pumili muna ng kalesa.", **out}), 409
        if c["status"] == "paid":
            conn.rollback()
            return jsonify({"ok": True, "spun": False, "already": True, **out})
        if not s["playOpen"]:
            conn.rollback()
            return jsonify({"error": "closed", "msg": "Sarado na ang laro para ngayong araw.", **out}), 409
        if not s["ready"]:
            conn.rollback()
            return jsonify({"error": "locked", "msg": "Tapusin muna ang goal: " + " at ".join(s["missing"]) + ".", **out}), 409
        amount = pick_prize()
        ms_amt = milestone_prize(cur)
        if ms_amt and s["capUsed"] + ms_amt <= s["dailyCap"]:
            amount = ms_amt
        if amount > MAX_WIN:                  # hard ceiling: never pay above MAX_WIN, whatever the config says
            amount = min(p["amt"] for p in LIVE_PRIZES)
        if s["capUsed"] + amount > s["dailyCap"]:
            conn.rollback()
            return jsonify({"error": "cap", "msg": "Naabot na ang daily bonus budget. Subukan ulit bukas.", **out}), 409
        if sess.get("free"):
            # promo round: pre-cleared, so a comped win never enters the turnover-clearing queue
            # (wager() only looks at paid rounds with no cleared_at).
            t_free = ms()
            cur.execute(
                "UPDATE fw_spins SET status='paid', amount=%s, dep=0, slot=0, slot_base=0, spun_at=%s, "
                "cleared_at=%s, code=%s WHERE id=%s AND status='open'",
                (amount, t_free, t_free, code, c["id"]),
            )
            if cur.rowcount != 1:
                conn.rollback()
                return jsonify({"error": "race", "msg": "Subukan ulit."}), 409
            out, s = _session_state(cur, sess)
            conn.commit()
            post_ledger({"brand": BRAND, "game": GAME_NAME, "name": sess["account"], "code": code,
                         "amount": amount, "link": request.headers.get("Referer", ""), "promo": True})
            return jsonify({"ok": True, "spun": True, **out})
        cur.execute(
            "UPDATE fw_spins SET status='paid', amount=%s, dep=%s, slot=%s, slot_base=%s, spun_at=%s, code=%s "
            "WHERE id=%s AND status='open'",
            # slot_base = slotToday + any turnover shortfall: an admin-overridden round still "uses up"
            # its full target, so bets that sync late can't also count toward the next round.
            (amount, s["dep"], s["slot"], s["slotToday"] + max(0.0, s["needAmt"] - s["slot"]), ms(), code, c["id"]),
        )
        if cur.rowcount != 1:
            conn.rollback()
            return jsonify({"error": "race", "msg": "Subukan ulit."}), 409
        out, s = _session_state(cur, sess)
        conn.commit()
    finally:
        conn.close()
    post_ledger({"brand": BRAND, "game": GAME_NAME, "name": sess["account"], "code": code,
                 "amount": amount, "link": request.headers.get("Referer", ""),
                 "promo": bool(sess.get("free"))})
    return jsonify({"ok": True, "spun": True, **out})


@app.route("/api/seen/<code>", methods=["POST"])
def seen(code):
    payload = request.get_json(force=True, silent=True) or {}
    try:
        sid = int(payload.get("id"))
    except (TypeError, ValueError):
        return jsonify({"error": "bad id"}), 400
    with db() as conn, conn.cursor() as cur:
        cur.execute("UPDATE fw_spins SET seen=1 WHERE id=%s AND code=%s", (sid, code))
    return jsonify({"ok": True})


# ---------------------------------------------------------------- static
FREE_LINK_PAGE = r"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Promo free link &middot; __GAME__</title>
<style>
 :root{color-scheme:dark}*{box-sizing:border-box}
 body{margin:0;min-height:100vh;background:#0d1016;color:#e8eaf0;
      font:15px/1.55 -apple-system,Segoe UI,Roboto,sans-serif;padding:24px 16px}
 .wrap{max-width:46rem;margin:0 auto;display:grid;gap:18px}
 h1{margin:0;font-size:1.3rem;letter-spacing:-.01em}
 .sub{margin:.25rem 0 0;opacity:.55;font-size:.85rem}
 .card{background:#151a23;border:1px solid #232a36;border-radius:14px;padding:18px}
 label{display:block;font-size:.74rem;text-transform:uppercase;letter-spacing:.07em;
       opacity:.6;margin-bottom:6px}
 input{width:100%;padding:11px 12px;border-radius:9px;border:1px solid #2c3442;
       background:#0f131a;color:inherit;font:inherit}
 input:focus{outline:2px solid #3c6df0;outline-offset:1px}
 .g2{display:grid;gap:12px;grid-template-columns:1fr 1fr}
 .btnrow{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
 button{padding:11px 16px;border-radius:9px;border:0;background:#3c6df0;color:#fff;
        font:inherit;font-weight:600;cursor:pointer}
 button.ghost{background:#222a37;color:#cfd5e2}
 button.warn{background:#8a5a12;color:#ffe9c4}
 button:disabled{opacity:.45;cursor:not-allowed}
 .msg{margin:12px 0 0;font-size:.9rem;min-height:1.2em}
 .ok{color:#56d08a}.bad{color:#ff7a7a}.warnt{color:#f0c23c}
 .box{margin-top:14px;padding:12px;border-radius:10px;background:#0f131a;border:1px solid #232a36;font-size:.9rem}
 code{word-break:break-all}
 .hide{display:none}
 .row{padding:7px 0;border-bottom:1px solid #202735;font-size:.86rem}
 .foot{opacity:.45;font-size:.8rem;text-align:center}
</style></head><body><div class="wrap">
<div><h1>Promo free link &mdash; __GAME__</h1>
<p class="sub">__BRAND__ &middot; one free play per link, no deposit and no turnover. The win still
comes off today's budget, and the emergency stop still applies.</p></div>

<div class="card" id="lock">
 <label for="pw">Admin password</label>
 <input id="pw" type="password" autocomplete="off">
 <div class="btnrow"><button id="go">Unlock</button></div>
 <p class="msg bad" id="lockMsg"></p>
</div>

<div class="card hide" id="main">
 <div class="g2">
  <div><label for="acct">Game username</label><input id="acct" autocomplete="off" spellcheck="false"></div>
  <div><label for="tg">Telegram username</label><input id="tg" autocomplete="off" spellcheck="false" placeholder="@name"></div>
 </div>
 <div class="btnrow">
  <button class="ghost" id="check">Check player</button>
  <button id="make">Make free link</button>
  <button class="warn hide" id="force">Force anyway (unverified)</button>
 </div>
 <p class="msg" id="msg"></p>
 <div class="box hide" id="out"></div>
</div>

<div class="card hide" id="listCard"><label>Free links today</label><div id="list"></div></div>
<p class="foot">Every promo link is logged with the account and the Telegram username.</p>
</div><script>
const $=i=>document.getElementById(i);
let TOK=null;
try{TOK=sessionStorage.getItem("fl-__BRAND__")}catch(e){}
const api=async(u,o)=>{o=o||{};o.headers=Object.assign({"Content-Type":"application/json"},
  o.headers||{},TOK?{"X-Admin-Token":TOK}:{});
  const r=await fetch(u,o);let j=null;try{j=await r.json()}catch(e){}
  return{ok:r.ok,status:r.status,j:j||{}}};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function show(){$("lock").classList.add("hide");$("main").classList.remove("hide");
  $("listCard").classList.remove("hide");load()}
function expired(){TOK=null;try{sessionStorage.removeItem("fl-__BRAND__")}catch(e){}
  $("main").classList.add("hide");$("listCard").classList.add("hide");
  $("lock").classList.remove("hide");$("lockMsg").textContent="Session expired. Unlock again."}
$("go").onclick=async()=>{const p=$("pw").value;
  if(!p){$("lockMsg").textContent="Enter the password.";return}
  const r=await api("/api/admin-login",{method:"POST",body:JSON.stringify({password:p})});
  if(!(r.ok&&r.j.token)){$("lockMsg").textContent="Wrong password.";return}
  TOK=r.j.token;try{sessionStorage.setItem("fl-__BRAND__",TOK)}catch(e){}
  $("lockMsg").textContent="";show()};
$("pw").addEventListener("keydown",e=>{if(e.key==="Enter")$("go").click()});
$("check").onclick=async()=>{
  const a=$("acct").value.trim();
  if(!a){$("msg").className="msg";$("msg").textContent="Type the game username first.";return}
  $("msg").className="msg";$("msg").textContent="Checking\u2026";
  const r=await api("/api/lookup?account="+encodeURIComponent(a));
  if(r.status===401||r.status===403)return expired();
  if(r.j.found){$("msg").className="msg ok";
    $("msg").textContent="Found: "+(r.j.name||r.j.account)+" \u00b7 account "+r.j.account
      +(r.j.capped?" \u2014 but the daily budget is used up":"")
      +(r.j.stopped?" \u2014 but the game is stopped":"")}
  else{$("msg").className="msg bad";
    $("msg").textContent="Not found in the database. You can still Force it if you are sure."}};
async function make(force){
  const a=$("acct").value.trim(),tg=$("tg").value.trim();
  if(!a||!tg){$("msg").className="msg bad";
    $("msg").textContent="Both the game username AND the Telegram username are required.";return}
  $("make").disabled=true;$("msg").className="msg";$("msg").textContent="Making the promo link\u2026";
  const r=await api("/api/free-link",{method:"POST",
    body:JSON.stringify({account:a,tg:tg,force:!!force})});
  $("make").disabled=false;
  if(r.status===401||r.status===403)return expired();
  if(!r.ok){
    $("msg").className="msg bad";$("msg").textContent=r.j.msg||r.j.error||"Could not make the link.";
    if(r.j.needForce)$("force").classList.remove("hide");
    return}
  $("force").classList.add("hide");
  const link=location.origin+"/#"+r.j.code;
  $("msg").className="msg ok";
  $("msg").textContent="Link ready for "+(r.j.name||r.j.account)+" \u00b7 TG @"+r.j.tg
    +(r.j.verified===false?" \u00b7 UNVERIFIED account":"");
  const o=$("out");o.classList.remove("hide");
  o.innerHTML="<b>Player link</b><br><code id='lk'>"+esc(link)+"</code>"
    +"<div class='btnrow'><button class='ghost' id='cp'>Copy link</button>"
    +"<button class='ghost' id='cpm'>Copy message</button></div>";
  const m="\ud83c\udf81 FREE PLAY \u2014 __BRAND__ promo\nIsang LIBRENG __GAME__ para sa'yo "
    +"\u2014 walang deposit, walang turnover.\n\nPlay here: "+link;
  $("cp").onclick=()=>navigator.clipboard.writeText(link).then(()=>$("cp").textContent="Copied");
  $("cpm").onclick=()=>navigator.clipboard.writeText(m).then(()=>$("cpm").textContent="Copied");
  load()}
$("make").onclick=()=>make(false);
$("force").onclick=()=>make(true);
$("tg").addEventListener("keydown",e=>{if(e.key==="Enter")make(false)});
$("acct").addEventListener("input",()=>{$("force").classList.add("hide")});
async function load(){
  const r=await api("/api/free-links");
  if(!r.ok){$("list").textContent="\u2014";return}
  const rows=r.j.links||[];
  if(!rows.length){$("list").innerHTML="<p class='sub'>None yet today.</p>";return}
  $("list").innerHTML=rows.map(l=>"<div class='row'>@"+esc(l.tg||"?")+" \u00b7 <b>"+esc(l.account)+"</b>"
    +(l.verified===false?" \u00b7 <span class='warnt'>UNVERIFIED</span>":"")
    +" \u00b7 "+(l.used?"<span class='ok'>used "+l.usedAt+" \u00b7 \u20b1"+l.amount+"</span>"
    :"<span class='sub'>unused</span>")+" \u00b7 made "+esc(l.madeAt)+"</div>").join("")}
if(TOK)show();
</script></body></html>"""

@app.route("/free-link")
def free_link_page():
    """Uniform admin page for promo free links -- same page the other games serve, so there is one
    implementation to maintain. Lives here rather than in the bespoke admin.html."""
    html = FREE_LINK_PAGE.replace("__GAME__", GAME_NAME).replace("__BRAND__", BRAND.upper())
    resp = app.make_response(html)
    resp.headers["Content-Type"] = "text/html; charset=utf-8"
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return resp


@app.route("/")
def index():
    resp = send_from_directory(STATIC_DIR, "index.html", max_age=0)
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return resp


@app.route("/health")
def health():
    return jsonify({"ok": True, "game": GAME_NAME, "time": now().isoformat()})


@app.route("/report")
def dev_report():
    """Dedicated dev-facing report page (separate from /#admin) -- links issued + winnings per
    player, any date range. Added 2026-10-30 at the dev team's request."""
    resp = send_from_directory(STATIC_DIR, "report.html", max_age=0)
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return resp


@app.route("/report/<token>")
def dev_report_public(token):
    """Shareable, no-password mirror of /report -- the path segment IS the credential (a long
    random secret, see REPORT_SHARE_TOKEN), so this works for anyone with the link with no admin
    login. Auto-refreshes client-side. Added 2026-10-30 at the dev team's request."""
    if not REPORT_SHARE_TOKEN or not hmac.compare_digest(token, REPORT_SHARE_TOKEN):
        return jsonify({"error": "not_found"}), 404
    resp = send_from_directory(STATIC_DIR, "report-public.html", max_age=0)
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return resp


@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(STATIC_DIR, path)


init_db()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 8080)))
