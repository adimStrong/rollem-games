"""T+1 games report to Telegram (2026-12-09, JD).

Every night at 00:00 PH time the bot posts YESTERDAY's report of every game to one group:
a short text summary + one Excel file (Summary tab + one tab per game).

Data per game: the game's own /api/links-today (same rows as its report page: links, plays, won,
deposit, turnover), reached through the share-token URL already held in GAME_REPORTS. Games with no
game report URL (SaliPlay) fall back to their rows in this ledger. Credited/pending counts come from
the ledger for every game.

Vars (Railway, wins-ledger):
  TG_BOT_TOKEN     bot token (@UM_community_robot)
  TG_REPORT_CHAT   group chat id; until it is set nothing is sent. Get it with /chatid in the group.
  TG_REPORT_AT     HH:MM PH, default 00:00
Bot commands (webhook /tg/<secret>):
  /chatid          replies with this chat's id (any chat)
  /report [date]   sends the report now; only in TG_REPORT_CHAT
"""
import hashlib
import hmac
import io
import json
import threading
import time
import os
import urllib.parse
import urllib.request
from datetime import datetime, timedelta

TG_TOKEN = os.environ.get("TG_BOT_TOKEN", "").strip()
TG_CHAT = os.environ.get("TG_REPORT_CHAT", "").strip()
TG_AT = os.environ.get("TG_REPORT_AT", "00:00").strip() or "00:00"
UA = "Mozilla/5.0 (wins-ledger T+1 report)"


def ph_today():
    return datetime.utcfromtimestamp(time.time() + 8 * 3600)


def webhook_secret(secret_key: str) -> str:
    return hmac.new(secret_key.encode(), b"tg-webhook", hashlib.sha256).hexdigest()[:40]


def tg(method, data=None, files=None):
    url = f"https://api.telegram.org/bot{TG_TOKEN}/{method}"
    if files:
        boundary = "----umrep" + hashlib.md5(str(time.time()).encode()).hexdigest()
        body = io.BytesIO()
        for k, v in (data or {}).items():
            body.write(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
        for k, (fname, blob, ctype) in files.items():
            body.write(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"; filename="{fname}"\r\n'
                       f"Content-Type: {ctype}\r\n\r\n".encode())
            body.write(blob)
            body.write(b"\r\n")
        body.write(f"--{boundary}--\r\n".encode())
        req = urllib.request.Request(url, data=body.getvalue(),
                                     headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    else:
        req = urllib.request.Request(url, data=json.dumps(data or {}).encode(),
                                     headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode())


def _get_json(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode())


def _game_api(report_url, date):
    """https://host/report/<token> -> players list from https://host/api/links-today. None if not a game URL."""
    p = urllib.parse.urlparse(report_url)
    parts = p.path.strip("/").split("/")
    if len(parts) != 2 or parts[0] != "report" or "wins-ledger" in p.netloc:
        return None
    q = urllib.parse.urlencode({"token": parts[1], "from": date, "to": date})
    return _get_json(f"{p.scheme}://{p.netloc}/api/links-today?{q}").get("players", [])


def collect(date, game_reports, ledger_rows, brands, labels):
    """[{brand,label,game,source,players:[...],ledger:{...},error}] for every brand, sorted by label."""
    out = []
    for b in sorted(brands, key=lambda k: labels.get(k, k).lower()):
        lw = [r for r in ledger_rows if r["brand"] == b]
        valid = [r for r in lw if r["status"] != "revoked"]
        led = {"wins": len(valid), "amount": round(sum(float(r["amount"]) for r in valid), 2),
               "credited": sum(1 for r in valid if r["status"] == "done"),
               "pending": sum(1 for r in valid if r["status"] in ("pending", "sent_to_risk"))}
        games = sorted({r["game"] for r in lw if r["game"]})
        item = {"brand": b, "label": labels.get(b, b), "game": ", ".join(games), "ledger": led,
                "players": [], "source": "ledger", "error": ""}
        url = game_reports.get(b)
        if url:
            try:
                rows = _game_api(url, date)
                if rows is not None:
                    item["players"], item["source"] = rows, "game"
            except Exception as e:  # game down: still report its ledger wins
                item["error"] = f"game report unreachable ({type(e).__name__})"
        if item["source"] == "ledger":
            agg = {}
            for r in valid:
                k = (r["player_name"] or r["code"]).lower()
                a = agg.setdefault(k, {"account": r["player_name"] or r["code"], "name": "", "links_issued": 0,
                                       "links": 0, "rounds": 0, "won": 0.0, "depAmount": 0, "depCount": 0, "turnover": 0})
                a["rounds"] += 1
                a["won"] = round(a["won"] + float(r["amount"]), 2)
            item["players"] = list(agg.values())
        out.append(item)
    return out


def _tot(item):
    ps = item["players"]
    if item["source"] == "game":
        # free promo-link plays (free_rounds/free_won) are kept apart by the game report; count them too
        fr = lambda p: int(p.get("free_rounds") or 0)
        fw = lambda p: float(p.get("free_won") or 0)
        played = [p for p in ps if int(p.get("rounds") or 0) + fr(p) > 0]
        return {"players": len(ps), "played": len(played),
                "links": sum(int(p.get("links_issued") or p.get("links") or 0) + int(p.get("free_links") or 0) for p in ps),
                "plays": sum(int(p.get("rounds") or 0) + fr(p) for p in ps),
                "won": round(sum(float(p.get("won") or 0) + fw(p) for p in ps), 2),
                "free_plays": sum(fr(p) for p in ps), "free_won": round(sum(fw(p) for p in ps), 2),
                "deposit": round(sum(float(p.get("depAmount") or 0) for p in ps), 2),
                "turnover": round(sum(float(p.get("turnover") or 0) for p in ps), 2)}
    return {"players": len(ps), "played": len(ps), "links": None, "plays": sum(p["rounds"] for p in ps),
            "won": item["ledger"]["amount"], "deposit": None, "turnover": None, "free_plays": 0, "free_won": 0}


def _free_txt(t):
    return f" (incl. {t['free_plays']} free · {peso(t['free_won'])})" if t["free_plays"] else ""


def peso(v):
    if v is None:
        return "-"
    v = float(v)
    if abs(v) >= 1_000_000:
        return f"₱{v / 1_000_000:,.2f}M"
    if abs(v) >= 10_000:
        return f"₱{v / 1_000:,.1f}K"
    return f"₱{v:,.2f}".replace(".00", "")


def build_xlsx(date, items, summary=True):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter

    wb = Workbook()
    head_fill = PatternFill("solid", fgColor="1F2937")
    head_font = Font(name="Arial", bold=True, color="FFFFFF")
    body_font = Font(name="Arial")
    bold = Font(name="Arial", bold=True)
    thin = Border(bottom=Side(style="thin", color="D1D5DB"))
    peso_fmt, int_fmt = '"₱"#,##0.00;-"₱"#,##0.00;-', "#,##0;-#,##0;-"

    def header(ws, row, cols):
        for i, c in enumerate(cols, 1):
            cell = ws.cell(row=row, column=i, value=c)
            cell.fill, cell.font = head_fill, head_font
            cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

    ws = wb.active
    ws.title = "Summary"   # dropped again below when summary=False
    ws["A1"] = f"Community games — T+1 report for {date}"
    ws["A1"].font = Font(name="Arial", bold=True, size=14)
    ws["A2"] = ("Players / links / plays / won / deposit / turnover come from each game's report page. "
                "Wins, credited and pending come from the wins ledger. '-' = not tracked for that game.")
    ws["A2"].font = Font(name="Arial", italic=True, color="6B7280")
    cols = ["Site", "Game", "Players with link", "Players who played", "Links issued", "Plays (incl. free)",
            "Won (₱, incl. free)", "Deposit (₱)", "Turnover (₱)", "Ledger wins", "Credited", "Pending", "Free plays",
            "Free won (₱)", "Note"]
    header(ws, 4, cols)
    r = 5
    for it in items:
        t = _tot(it)
        vals = [it["label"], it["game"], t["players"], t["played"], t["links"], t["plays"], t["won"],
                t["deposit"], t["turnover"], it["ledger"]["wins"], it["ledger"]["credited"], it["ledger"]["pending"],
                t["free_plays"], t["free_won"], it["error"] or ("from ledger (no game report)" if it["source"] == "ledger" else "")]
        for i, v in enumerate(vals, 1):
            c = ws.cell(row=r, column=i, value="-" if v is None else v)
            c.font, c.border = body_font, thin
            if i in (7, 8, 9, 14) and v is not None:
                c.number_format = peso_fmt
            elif i in (3, 4, 5, 6, 10, 11, 12, 13) and v is not None:
                c.number_format = int_fmt
        r += 1
    ws.cell(row=r, column=1, value="Total").font = bold
    for i in range(3, 15):
        L = get_column_letter(i)
        c = ws.cell(row=r, column=i, value=f"=SUM({L}5:{L}{r - 1})")
        c.font = bold
        c.number_format = peso_fmt if i in (7, 8, 9, 14) else int_fmt
    for i, w in enumerate([16, 22, 12, 12, 11, 11, 14, 14, 15, 11, 10, 10, 10, 12, 30], 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.row_dimensions[4].height = 32
    ws.freeze_panes = "A5"

    pcols = ["Account", "Name", "Links issued", "Plays", "Won (₱)", "Free plays", "Free won (₱)", "Deposit (₱)",
             "Deposit count", "Turnover (₱)"]
    money_cols, int_cols = (5, 7, 8, 10), (3, 4, 6, 9)
    for it in items:
        s = wb.create_sheet(it["label"][:31].replace("/", "-").replace("'", ""))
        s["A1"] = f"{it['label']} — {it['game'] or 'game'} — {date}"
        s["A1"].font = Font(name="Arial", bold=True, size=12)
        header(s, 3, pcols)
        ps = sorted(it["players"], key=lambda p: (-(float(p.get("won") or 0) + float(p.get("free_won") or 0)),
                                                  -(int(p.get("rounds") or 0) + int(p.get("free_rounds") or 0))))
        for j, p in enumerate(ps, 4):
            vals = [p.get("account"), p.get("name"), p.get("links_issued") or p.get("links"), p.get("rounds"),
                    p.get("won"), p.get("free_rounds") or 0, p.get("free_won") or 0, p.get("depAmount"),
                    p.get("depCount"), p.get("turnover")]
            for i, v in enumerate(vals, 1):
                c = s.cell(row=j, column=i, value=v)
                c.font = body_font
                c.number_format = peso_fmt if i in money_cols else (int_fmt if i in int_cols else "General")
        if not ps:
            s["A4"] = "No links issued this day."
            s["A4"].font = Font(name="Arial", italic=True, color="6B7280")
        else:
            end = 3 + len(ps)
            s.cell(row=end + 1, column=1, value="Total").font = bold
            for i in range(3, 11):
                L = get_column_letter(i)
                c = s.cell(row=end + 1, column=i, value=f"=SUM({L}4:{L}{end})")
                c.font = bold
                c.number_format = peso_fmt if i in money_cols else int_fmt
        for i, w in enumerate([18, 28, 12, 9, 13, 10, 12, 14, 13, 15], 1):
            s.column_dimensions[get_column_letter(i)].width = w
        s.freeze_panes = "A4"
    if not summary:
        wb.remove(wb["Summary"])
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


def summary_text(date, items):
    d = datetime.strptime(date, "%Y-%m-%d").strftime("%b %d, %Y (%a)")
    lines = [f"<b>Community games — T+1 report</b>", d, ""]
    tw = tp = 0.0
    tplays = 0
    for it in items:
        t = _tot(it)
        tw += t["won"] or 0
        tp += t["played"]
        tplays += t["plays"]
        led = it["ledger"]
        lines.append(f"<b>{it['label']}</b> · {t['played']} played · {t['plays']} plays · won {peso(t['won'])}{_free_txt(t)}"
                     + (f" · dep {peso(t['deposit'])}" if t["deposit"] is not None else "")
                     + f" · credited {led['credited']}/{led['wins']}"
                     + (" ⚠️" if it["error"] else ""))
    lines += ["", f"<b>Total</b>: {int(tp):,} players played · {tplays:,} plays · won {peso(tw)}",
              "Full player list per game in the Excel file."]
    return "\n".join(lines)


def fname(date, item):
    safe = "".join(ch for ch in item["label"] if ch.isalnum() or ch in " -")
    return f"{safe} T+1 report {date}.xlsx"


def brand_caption(date, item):
    t, led = _tot(item), item["ledger"]
    lines = [f"<b>{item['label']}</b> · {item['game'] or 'game'} · {date}",
             f"{t['played']} played · {t['plays']} plays · won {peso(t['won'])}{_free_txt(t)}"
             + (f" · dep {peso(t['deposit'])} · turnover {peso(t['turnover'])}" if t["deposit"] is not None else ""),
             f"Credited {led['credited']}/{led['wins']}"]
    if item["error"]:
        lines.append(f"⚠️ {item['error']} — ledger wins only")
    return chr(10).join(lines)


def send_report(date, chat, data_fn):
    """Summary message, then one Excel per brand (2026-12-09 JD: '1 file each brand')."""
    items = data_fn(date)
    tg("sendMessage", {"chat_id": chat, "text": summary_text(date, items).replace(
        "Full player list per game in the Excel file.", "Player list per brand in the files below."), "parse_mode": "HTML"})
    for it in items:
        tg("sendDocument", {"chat_id": chat, "caption": brand_caption(date, it)[:1024], "parse_mode": "HTML"},
           {"document": (fname(date, it), build_xlsx(date, [it], summary=False),
                         "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")})
        time.sleep(1.2)


def handle_update(upd, data_fn):
    msg = upd.get("message") or upd.get("channel_post") or {}
    text = (msg.get("text") or "").strip()
    chat = msg.get("chat") or {}
    if not text.startswith("/"):
        return
    cmd = text.split()[0].split("@")[0].lower()
    cid = chat.get("id")
    if cmd == "/chatid":
        tg("sendMessage", {"chat_id": cid, "text": f"Chat ID: {cid}\n{chat.get('title') or chat.get('type', '')}"})
    elif cmd == "/report" and TG_CHAT and str(cid) == TG_CHAT:
        arg = text.split()[1] if len(text.split()) > 1 else ""
        date = arg if len(arg) == 10 else (ph_today() - timedelta(days=1)).strftime("%Y-%m-%d")
        try:
            datetime.strptime(date, "%Y-%m-%d")
        except ValueError:
            tg("sendMessage", {"chat_id": cid, "text": "Use /report or /report YYYY-MM-DD"})
            return
        send_report(date, cid, data_fn)


def start_scheduler(db, data_fn, log=print):
    """One thread per worker; the tg_report_sent row (date PK) makes sure only one send per day."""
    if not TG_TOKEN:
        return

    def loop():
        while True:
            try:
                now = ph_today()
                if TG_CHAT and now.strftime("%H:%M") >= TG_AT:
                    date = (now - timedelta(days=1)).strftime("%Y-%m-%d")
                    with db() as conn, conn.cursor() as cur:
                        cur.execute("CREATE TABLE IF NOT EXISTS tg_report_sent (report_date TEXT PRIMARY KEY, "
                                    "chat TEXT NOT NULL, sent_at BIGINT NOT NULL, ok BOOLEAN NOT NULL DEFAULT FALSE)")
                        cur.execute("INSERT INTO tg_report_sent (report_date, chat, sent_at) VALUES (%s,%s,%s) "
                                    "ON CONFLICT DO NOTHING RETURNING report_date", (date, TG_CHAT, int(time.time() * 1000)))
                        mine = cur.fetchone()
                    if mine:
                        try:
                            send_report(date, TG_CHAT, data_fn)
                            ok = True
                        except Exception as e:
                            log(f"tg report {date} failed: {e!r}")
                            ok = False
                        with db() as conn, conn.cursor() as cur:
                            if ok:
                                cur.execute("UPDATE tg_report_sent SET ok=TRUE WHERE report_date=%s", (date,))
                            else:   # let the next minute retry
                                cur.execute("DELETE FROM tg_report_sent WHERE report_date=%s", (date,))
            except Exception as e:
                log(f"tg scheduler: {e!r}")
            time.sleep(60)

    threading.Thread(target=loop, name="tg-report", daemon=True).start()
