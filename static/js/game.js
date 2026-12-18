{
const MOB=matchMedia('(pointer:coarse)').matches,PF=MOB?.55:1,SBK=MOB?0:1;
const BW=1400,W=2100,H=700,G=.25,WK=.0035,VS=.222,S=1.55,SEA=H-24,HR=30,TB=H+120,TC=19;
const $c={},$=id=>$c[id]||($c[id]=document.getElementById(id));
const cv=$('cv'),c=cv.getContext('2d');
const tc=document.createElement('canvas'),tx=tc.getContext('2d');
const bc=document.createElement('canvas'),bx=bc.getContext('2d');
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hash=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s);};
const TYPES=[
 {k:'guardian',name:'Guardian',spr:[2, 2, 170, 132],seat2:[0.4, 2, -1],atk:3,def:5,spd:2,hp:1300,dmg:1.03,fuel:130,c1:'#e2453c',c2:'#22223a',c3:'#ffd34d',c4:'#ffffff',info:'Shield wall, very tough',seat:30},
 {k:'sorcerer',name:'Sorcerer',spr:[192, 2, 180, 128],seat2:[0.82, 23, -1],atk:5,def:2,spd:3,hp:1000,dmg:1.15,fuel:160,c1:'#8a4fe0',c2:'#22223a',c3:'#ffd34d',c4:'#ffffff',info:'Magic cannon, hits hard',seat:30},
 {k:'warhound',name:'Warhound',spr:[382, 2, 165, 130],seat2:[0.66, 23, -1],atk:4,def:3,spd:4,hp:1100,dmg:1.09,fuel:190,c1:'#e06a3a',c2:'#22223a',c3:'#fff1d8',c4:'#ffffff',info:'Fast and fierce',seat:30},
 {k:'bullseye',name:'Bullseye',spr:[572, 2, 166, 145],seat2:[0.66, 11, -1],atk:4,def:4,spd:2,hp:1200,dmg:1.09,fuel:130,c1:'#2f6fe0',c2:'#22223a',c3:'#e8b84a',c4:'#ffffff',info:'Charging bull, sturdy',seat:30},
 {k:'titan',name:'Titan',spr:[2, 152, 172, 125],seat2:[0.66, 16, -1],atk:5,def:5,spd:1,hp:1300,dmg:1.15,fuel:100,c1:'#3a3a48',c2:'#22223a',c3:'#f0a020',c4:'#ffffff',info:'Huge power, very slow',seat:30},
 {k:'rocketeer',name:'Rocketeer',spr:[192, 152, 161, 133],seat2:[0.36, 11, 1],atk:5,def:2,spd:3,hp:1000,dmg:1.15,fuel:160,c1:'#e23434',c2:'#22223a',c3:'#ffd34d',c4:'#ffffff',info:'Rocket barrage',seat:30},
 {k:'thunderbolt',name:'Thunderbolt',spr:[382, 152, 186, 105],seat2:[0.5, 3, 1],atk:4,def:2,spd:5,hp:1000,dmg:1.09,fuel:220,c1:'#2f7fff',c2:'#22223a',c3:'#9fe0ff',c4:'#ffffff',info:'Lightning fast',seat:30},
 {k:'juggernaut',name:'Juggernaut',spr:[572, 152, 172, 108],seat2:[0.4, 3, -1],atk:3,def:5,spd:2,hp:1300,dmg:1.03,fuel:130,c1:'#7d8597',c2:'#22223a',c3:'#f0a020',c4:'#ffffff',info:'Heavy steel armor',seat:30},
 {k:'commander',name:'Commander',spr:[2, 302, 171, 117],seat2:[0.5, 6, -1],atk:3,def:4,spd:3,hp:1200,dmg:1.03,fuel:160,c1:'#e23434',c2:'#22223a',c3:'#ffd34d',c4:'#ffffff',info:'Balanced battle bus',seat:30},
 {k:'seafarer',name:'Seafarer',spr:[192, 302, 183, 120],seat2:[0.42, 12, -1],atk:3,def:3,spd:4,hp:1100,dmg:1.03,fuel:190,c1:'#c88a3a',c2:'#22223a',c3:'#4fb0ff',c4:'#ffffff',info:'Rides the waves',seat:30},
 {k:'frostbite',name:'Frostbite',spr:[382, 302, 182, 97],seat2:[0.52, 16, -1],atk:4,def:3,spd:3,hp:1100,dmg:1.09,fuel:160,c1:'#4fa0ff',c2:'#22223a',c3:'#e8f6ff',c4:'#ffffff',info:'Icy eagle cannon',seat:30},
 {k:'shellback',name:'Shellback',spr:[572, 302, 163, 112],seat2:[0.5, 18, -1],atk:2,def:5,spd:2,hp:1300,dmg:0.97,fuel:130,c1:'#2fa84a',c2:'#22223a',c3:'#c8f06a',c4:'#ffffff',info:'Hard shell turtle',seat:30},
 {k:'goldhog',name:'Goldhog',spr:[2, 452, 175, 119],seat2:[0.5, 10, -1],atk:3,def:4,spd:3,hp:1200,dmg:1.03,fuel:160,c1:'#e0a820',c2:'#22223a',c3:'#fff1b8',c4:'#ffffff',info:'Lucky golden pig',seat:30},
 {k:'alchemist',name:'Alchemist',spr:[192, 452, 171, 114],seat2:[0.66, 29, -1],atk:5,def:2,spd:3,hp:1000,dmg:1.15,fuel:160,c1:'#2f9a4a',c2:'#22223a',c3:'#b8ff6a',c4:'#ffffff',info:'Potion blaster',seat:30},
 {k:'ironclad',name:'Ironclad',spr:[382, 452, 163, 101],seat2:[0.74, 25, -1],atk:4,def:4,spd:2,hp:1200,dmg:1.09,fuel:130,c1:'#c0502a',c2:'#22223a',c3:'#ffd34d',c4:'#ffffff',info:'Steam train cannon',seat:30},
 {k:'leapfrog',name:'Leapfrog',spr:[572, 452, 166, 121],seat2:[0.58, 16, -1],atk:3,def:3,spd:5,hp:1100,dmg:1.03,fuel:220,c1:'#3ab83a',c2:'#22223a',c3:'#ffd34d',c4:'#ffffff',info:'Hops around fast',seat:30}];
const PILOT=new Image();PILOT.src='assets/pilot.webp';
let pilot='none';
const SPRI=new Image(),SPRD=document.createElement('canvas');SPRI.onload=()=>{SPRD.width=SPRI.width;SPRD.height=SPRI.height;const x=SPRD.getContext('2d');x.drawImage(SPRI,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(38,38,48,.72)';x.fillRect(0,0,SPRD.width,SPRD.height);};SPRI.src='assets/characters.webp';
const SKINS=[
 {id:'classic',name:'Classic'},
 {id:'camo',name:'Camo',c1:'#7f9150',c2:'#4c5a2c',c3:'#2c3618',c4:'#cdd79e',pat:'camo',flag:'#c9d36a'},
 {id:'gold',name:'Gold',c1:'#ffd65a',c2:'#b5820a',c3:'#7a5600',c4:'#fff7cc',pat:'gold',bar:'#ffe58a',flag:'#fff1a8'},
 {id:'neon',name:'Neon',c1:'#26305a',c2:'#0e1230',c3:'#22f0ff',c4:'#5a6ab0',pat:'neon',bar:'#22f0ff',flag:'#22f0ff'},
 {id:'gobet',name:'GoBet',c1:'#a8f224',c2:'#4f9e0c',c3:'#14180c',c4:'#ecffb0',pat:'stripe',flag:'#14180c'},
 {id:'xmas',name:'Holiday',c1:'#ec4141',c2:'#a3171b',c3:'#ffffff',c4:'#ffd2d2',pat:'candy',hat:1,flag:'#2fa84a'},
 {id:'lava',name:'Lava',c1:'#43302e',c2:'#1d1412',c3:'#ff6a1a',c4:'#806060',pat:'lava',bar:'#ff8a3a',flag:'#ff6a1a'},
 {id:'sakura',name:'Sakura',c1:'#ff94cf',c2:'#c4488e',c3:'#7a1f55',c4:'#ffe4f3',pat:'dots',flag:'#ffffff'},
 {id:'carbon',name:'Carbon',c1:'#3c4049',c2:'#15171d',c3:'#ff2b3a',c4:'#868c99',pat:'carbon',bar:'#2b2e36',flag:'#ff2b3a'},
 {id:'galaxy',name:'Galaxy',c1:'#6a46e0',c2:'#1b1152',c3:'#ffffff',c4:'#c3b2ff',pat:'galaxy',bar:'#8f7bff',flag:'#c3b2ff'},
 {id:'tiger',name:'Tiger',c1:'#ffa230',c2:'#c25806',c3:'#1c1008',c4:'#ffe0a8',pat:'tiger',flag:'#1c1008'},
 {id:'chrome',name:'Chrome',c1:'#dde2ec',c2:'#6c7485',c3:'#363c48',c4:'#ffffff',pat:'chrome',bar:'#eef1f6',flag:'#ffffff'},
 {id:'royal',name:'Royal',c1:'#3266e0',c2:'#13286f',c3:'#ffd34d',c4:'#b4caff',pat:'royal',bar:'#ffd34d',flag:'#ffd34d'},
 {id:'dragon',name:'Dragon',c1:'#3fc46c',c2:'#12602c',c3:'#0a3818',c4:'#bff7cf',pat:'dragon',flag:'#ff3b3b'}];
const skinOf=id=>SKINS.find(k=>k.id===id)||SKINS[0];
const DRIVERS=[
 {id:'rico',name:'Rico',sex:'M',skin:'#f2c391',hair:'#1f1a22',jacket:'#2d4a9a',trim:'#ffffff',style:'swoop'},
 {id:'jun',name:'Jun',sex:'M',skin:'#c48555',hair:'#5a3418',jacket:'#2f8a4a',trim:'#ffd34d',style:'goggles'},
 {id:'mia',name:'Mia',sex:'F',skin:'#f7cfa6',hair:'#e65a9a',jacket:'#ffb82e',trim:'#ffffff',style:'buns'},
 {id:'lea',name:'Lea',sex:'F',skin:'#d29b6c',hair:'#2a1c2e',jacket:'#1f9aa8',trim:'#ff7ab6',style:'pony'}];
const drvOf=id=>DRIVERS.find(k=>k.id===id)||DRIVERS[0];
function mixc(h,w,a){const p=v=>parseInt(v,16);const r=p(h.substr(1,2)),gg=p(h.substr(3,2)),b=p(h.substr(5,2)),r2=p(w.substr(1,2)),g2=p(w.substr(3,2)),b2=p(w.substr(5,2));return'rgb('+Math.round(r+(r2-r)*a)+','+Math.round(gg+(g2-gg)*a)+','+Math.round(b+(b2-b)*a)+')';}
function drawPortrait(g,D,t){
 const cx=80,br=Math.sin(t/900)*1.2,cy=80+br,blink=(t%3800)<140,lk=Math.sin(t/1500)*1.2,F=D.sex==='F',ol='rgba(40,20,30,.85)';
 const bgc=g.createRadialGradient(80,70,10,80,90,120);bgc.addColorStop(0,mixc(D.jacket,'#ffffff',.25));bgc.addColorStop(1,mixc(D.jacket,'#0b1230',.75));g.fillStyle=bgc;g.fillRect(0,0,160,180);
 const hairG=(y0,y1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,mixc(D.hair,'#ffffff',.3));q.addColorStop(.45,D.hair);q.addColorStop(1,mixc(D.hair,'#000000',.45));return q;};
 // back hair
 g.fillStyle=hairG(cy-40,cy+70);
 if(D.style==='pony'){g.beginPath();g.moveTo(cx-34,cy-8);g.bezierCurveTo(cx-40,cy+30,cx-36,cy+62,cx-22,cy+72);g.lineTo(cx+22,cy+72);g.bezierCurveTo(cx+36,cy+62,cx+40,cy+30,cx+34,cy-8);g.bezierCurveTo(cx+34,cy-44,cx-34,cy-44,cx-34,cy-8);g.fill();g.beginPath();g.moveTo(cx+26,cy-28);g.bezierCurveTo(cx+56,cy-30,cx+60,cy+10,cx+48,cy+44);g.bezierCurveTo(cx+44,cy+18,cx+38,cy-4,cx+26,cy-12);g.fill();}
 else if(D.style==='buns'){g.beginPath();g.ellipse(cx,cy-8,33,34,0,0,7);g.fill();for(const bx of[-26,26]){g.beginPath();g.arc(cx+bx,cy-36,13,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=2;g.beginPath();g.arc(cx+bx,cy-36,8,3.6,5.2);g.stroke();}}
 else{g.beginPath();g.ellipse(cx,cy-10,32,31,0,0,7);g.fill();}
 // jacket & shoulders
 const jk=g.createLinearGradient(20,0,140,0);jk.addColorStop(0,mixc(D.jacket,'#000000',.35));jk.addColorStop(.45,mixc(D.jacket,'#ffffff',.15));jk.addColorStop(1,mixc(D.jacket,'#000000',.3));
 g.fillStyle=jk;g.beginPath();g.moveTo(14,182);g.bezierCurveTo(18,146,44,136,62,134+br);g.lineTo(98,134+br);g.bezierCurveTo(116,136,142,146,146,182);g.closePath();g.fill();
 // neck
 const nk=g.createLinearGradient(0,cy+28,0,cy+62);nk.addColorStop(0,mixc(D.skin,'#000000',.32));nk.addColorStop(1,D.skin);g.fillStyle=nk;g.beginPath();g.moveTo(cx-11,cy+26);g.lineTo(cx+11,cy+26);g.lineTo(cx+13,cy+58);g.lineTo(cx-13,cy+58);g.closePath();g.fill();
 // collar
 g.fillStyle=D.trim;g.beginPath();g.moveTo(cx-22,134+br);g.lineTo(cx,160+br);g.lineTo(cx+22,134+br);g.lineTo(cx+14,132+br);g.lineTo(cx,150+br);g.lineTo(cx-14,132+br);g.closePath();g.fill();
 g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.2;g.beginPath();g.moveTo(cx,160+br);g.lineTo(cx,182);g.stroke();g.strokeStyle='rgba(0,0,0,.2)';g.beginPath();g.moveTo(40,160);g.quadraticCurveTo(46,170,44,182);g.moveTo(120,160);g.quadraticCurveTo(114,170,116,182);g.stroke();
 g.fillStyle='#ffd34d';g.beginPath();g.arc(cx-26,150+br,3.2,0,7);g.fill();
 // ears
 for(const ex of[-28,28]){g.fillStyle=mixc(D.skin,'#a04a30',.12);g.beginPath();g.ellipse(cx+ex,cy+4,5.5,8,0,0,7);g.fill();g.fillStyle='rgba(120,40,30,.25)';g.beginPath();g.ellipse(cx+ex*.98,cy+4,2.5,4.5,0,0,7);g.fill();}
 if(F){g.fillStyle='#ffd34d';g.beginPath();g.arc(cx-28,cy+14,2.2,0,7);g.arc(cx+28,cy+14,2.2,0,7);g.fill();}
 // face
 const fp=()=>{g.beginPath();g.moveTo(cx-28,cy-6);g.bezierCurveTo(cx-29,cy+20,cx-15,cy+37,cx,cy+39);g.bezierCurveTo(cx+15,cy+37,cx+29,cy+20,cx+28,cy-6);g.bezierCurveTo(cx+28,cy-38,cx-28,cy-38,cx-28,cy-6);g.closePath();};
 const fg=g.createRadialGradient(cx-8,cy-8,4,cx,cy+4,44);fg.addColorStop(0,mixc(D.skin,'#ffffff',.28));fg.addColorStop(.55,D.skin);fg.addColorStop(1,mixc(D.skin,'#7a3020',.3));g.fillStyle=fg;fp();g.fill();
 g.fillStyle='rgba(255,110,120,.22)';for(const bx of[-15,15]){g.beginPath();g.ellipse(cx+bx,cy+14,7,4,0,0,7);g.fill();}
 // eyes
 for(const ex of[-12,12]){const X=cx+ex,Y=cy+3;
  if(blink){g.strokeStyle=ol;g.lineWidth=2;g.beginPath();g.moveTo(X-7,Y+1);g.quadraticCurveTo(X,Y+4,X+7,Y+1);g.stroke();continue;}
  g.save();g.beginPath();g.moveTo(X-7.5,Y);g.quadraticCurveTo(X,Y-6.5,X+7.5,Y);g.quadraticCurveTo(X,Y+5.5,X-7.5,Y);g.closePath();g.fillStyle='#fbf8f4';g.fill();g.clip();
  const ir=g.createRadialGradient(X+lk,Y+1.5,.5,X+lk,Y+.5,4.6);ir.addColorStop(0,F?'#d07ad0':'#6a9ae0');ir.addColorStop(.7,F?'#7a2f86':'#2a4a8a');ir.addColorStop(1,'#1b1424');g.fillStyle=ir;g.beginPath();g.arc(X+lk,Y+.4,4.6,0,7);g.fill();g.fillStyle='#120a14';g.beginPath();g.arc(X+lk,Y+.6,2,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(X+lk+1.4,Y-1.2,1.2,0,7);g.fill();g.beginPath();g.arc(X+lk-1.2,Y+2,.6,0,7);g.fill();
  g.fillStyle='rgba(0,0,0,.12)';g.fillRect(X-8,Y-6,16,3);g.restore();
  g.strokeStyle=ol;g.lineWidth=F?2.2:1.8;g.beginPath();g.moveTo(X-7.5,Y);g.quadraticCurveTo(X,Y-6.8,X+7.5,Y);g.stroke();
  if(F){g.lineWidth=1.2;const o=ex<0?-1:1;for(let k=0;k<3;k++){g.beginPath();g.moveTo(X+o*(5+k),Y-3+k*1.5);g.lineTo(X+o*(8+k),Y-5+k*1.4);g.stroke();}}}
 // brows
 g.strokeStyle=mixc(D.hair,'#000000',.35);g.lineWidth=F?1.8:2.6;g.lineCap='round';for(const ex of[-12,12]){g.beginPath();g.moveTo(cx+ex-6,cy-7);g.quadraticCurveTo(cx+ex,cy-10.5,cx+ex+6,cy-7.5);g.stroke();}
 // nose & mouth
 g.strokeStyle='rgba(120,50,40,.55)';g.lineWidth=1.4;g.beginPath();g.moveTo(cx+1,cy+6);g.quadraticCurveTo(cx+3.5,cy+15,cx,cy+16.5);g.stroke();g.fillStyle='rgba(120,50,40,.25)';g.beginPath();g.ellipse(cx-2,cy+16.5,3,1.2,0,0,7);g.fill();
 g.fillStyle=F?'#e2667a':'#b9675a';g.beginPath();g.moveTo(cx-8,cy+24);g.quadraticCurveTo(cx,cy+31,cx+8,cy+24);g.quadraticCurveTo(cx,cy+26.5,cx-8,cy+24);g.fill();g.strokeStyle='rgba(90,30,30,.7)';g.lineWidth=1.3;g.beginPath();g.moveTo(cx-8,cy+24);g.quadraticCurveTo(cx,cy+27,cx+8,cy+24);g.stroke();
 if(F){g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(cx+2,cy+27,2,.8,0,0,7);g.fill();}
 // front hair
 g.fillStyle=hairG(cy-44,cy+10);g.beginPath();
 if(D.style==='swoop'){g.moveTo(cx-31,cy+2);g.bezierCurveTo(cx-34,cy-30,cx-14,cy-44,cx+6,cy-41);g.bezierCurveTo(cx+28,cy-40,cx+36,cy-22,cx+31,cy-2);g.bezierCurveTo(cx+26,cy-16,cx+12,cy-22,cx-4,cy-19);g.bezierCurveTo(cx-16,cy-17,cx-24,cy-10,cx-31,cy+2);}
 else if(D.style==='goggles'){g.moveTo(cx-31,cy);const sp=[[-34,-26],[-26,-44],[-14,-32],[-6,-52],[4,-34],[14,-50],[20,-32],[32,-42],[30,-24],[38,-18]];g.lineTo(cx-30,cy-18);for(const[a,b2]of sp)g.lineTo(cx+a,cy+b2);g.lineTo(cx+31,cy);g.bezierCurveTo(cx+24,cy-14,cx-24,cy-14,cx-31,cy);}
 else if(D.style==='buns'){g.moveTo(cx-31,cy+4);g.bezierCurveTo(cx-34,cy-34,cx+34,cy-34,cx+31,cy+4);g.bezierCurveTo(cx+26,cy-8,cx+18,cy-14,cx+10,cy-14);g.quadraticCurveTo(cx+4,cy-8,cx-2,cy-14);g.quadraticCurveTo(cx-10,cy-8,cx-16,cy-14);g.bezierCurveTo(cx-24,cy-12,cx-28,cy-6,cx-31,cy+4);}
 else{g.moveTo(cx-33,cy+30);g.bezierCurveTo(cx-38,cy-30,cx-10,cy-44,cx,cy-40);g.bezierCurveTo(cx+10,cy-44,cx+38,cy-30,cx+33,cy+30);g.bezierCurveTo(cx+30,cy+8,cx+26,cy-8,cx+16,cy-16);g.quadraticCurveTo(cx+6,cy-20,cx,cy-28);g.quadraticCurveTo(cx-6,cy-20,cx-16,cy-16);g.bezierCurveTo(cx-26,cy-8,cx-30,cy+8,cx-33,cy+30);}
 g.closePath();g.fill();
 g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=2.5;g.beginPath();g.arc(cx-4,cy-14,26,3.7,4.6);g.stroke();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(cx+k*9,cy-34);g.quadraticCurveTo(cx+k*11,cy-24,cx+k*12,cy-16);g.stroke();}
 if(D.style==='goggles'){g.fillStyle='#2e2e3a';g.fillRect(cx-32,cy-24,64,6);for(const gx of[-11,11]){const lg=g.createRadialGradient(cx+gx-2,cy-23,1,cx+gx,cy-21,8);lg.addColorStop(0,'#e8fbff');lg.addColorStop(.5,'#5fd6ff');lg.addColorStop(1,'#13607a');g.fillStyle='#4a4a58';g.beginPath();g.arc(cx+gx,cy-21,9,0,7);g.fill();g.fillStyle=lg;g.beginPath();g.arc(cx+gx,cy-21,6.5,0,7);g.fill();}}
 if(D.style==='buns'){g.fillStyle='#fff';g.beginPath();g.ellipse(cx+20,cy-26,5,2.4,-.5,0,7);g.fill();}
 if(D.style==='pony'){for(let k=0;k<5;k++){const a=k*1.2566;g.fillStyle='#ff7ab6';g.beginPath();g.arc(cx-20+Math.cos(a)*3.4,cy-26+Math.sin(a)*3.4,3,0,7);g.fill();}g.fillStyle='#ffe45c';g.beginPath();g.arc(cx-20,cy-26,2.2,0,7);g.fill();}
 const vg=g.createRadialGradient(80,80,50,80,90,120);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,20,.35)');g.fillStyle=vg;g.fillRect(0,0,160,180);
}
function drawDriver(g,x,y,d,D,hat,ol,op){
 op=op||{};const t=op.t||performance.now(),sc=op.sc||1;g.save();g.translate(x,y);g.scale(sc,sc);g.translate(-x,-y);
 const br=Math.sin(t/650+x*.37),blink=((t+x*91)%3600)<130;
 const hu=op.hurt?Math.sin(t/25)*1.6:0,hx=x+d*1.2+Math.sin(t/900+x)*.35+hu,hy=y-19+br*.55,R=9.6;
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x,y+.5,8,2,0,0,7);g.fill();
 // back hair (behind head)
 g.fillStyle=D.hair;g.strokeStyle=ol;g.lineWidth=1.4;
 if(D.style==='pony'){g.beginPath();g.moveTo(hx-d*6,hy-4);g.quadraticCurveTo(hx-d*17,hy-2,hx-d*15,hy+10);g.quadraticCurveTo(hx-d*12,hy+4,hx-d*5,hy+3);g.closePath();g.fill();g.stroke();}
 if(D.style==='buns'){for(const bx of[-7,4]){circ(g,hx+d*bx,hy-9.5,4.2);g.beginPath();g.arc(hx+d*bx,hy-9.5,4.2,0,7);g.stroke();}}
 // torso
 const jg=g.createLinearGradient(x-7,0,x+7,0);jg.addColorStop(0,'rgba(0,0,0,.28)');jg.addColorStop(.45,'rgba(255,255,255,.18)');jg.addColorStop(1,'rgba(0,0,0,.12)');
 g.fillStyle=D.jacket;rr(g,x-d*1-6.5,y-11+br*.3,13,12,4.5);g.fill();g.fillStyle=jg;g.fill();g.stroke();g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=.8;seg(g,x-d*1,y-7,x-d*1,y);seg(g,x-d*4,y-3,x-d*2,y-1);g.strokeStyle=ol;
 g.fillStyle=D.trim;g.beginPath();g.moveTo(x-d*1-3,y-11);g.lineTo(x-d*1,y-7.5);g.lineTo(x-d*1+3,y-11);g.closePath();g.fill();
 // arm to lever
 const hx2=op.wave?x+d*7.5:x+d*9,hy2=op.wave?y-21+Math.sin(t/170)*2.2:y-4.5;g.strokeStyle=ol;g.lineWidth=4.6;g.lineCap='round';seg(g,x+d*2.5,y-8,hx2,hy2);g.strokeStyle=D.jacket;g.lineWidth=3;seg(g,x+d*2.5,y-8,hx2,hy2);
 g.fillStyle=D.skin;circ(g,hx2+d*1,hy2+.3,2.3);g.lineWidth=1;g.beginPath();g.arc(hx2+d*1,hy2+.3,2.3,0,7);g.stroke();
 g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(hx,hy+R-.5,5.5,2,0,0,7);g.fill();
 // head
 const fg=g.createRadialGradient(hx+d*2,hy-2,1,hx,hy,R);fg.addColorStop(0,'#fff3e4');fg.addColorStop(.35,D.skin);fg.addColorStop(1,D.skin);
 g.fillStyle=fg;circ(g,hx,hy,R);const sh=g.createRadialGradient(hx+d*3,hy-3,R*.5,hx,hy,R);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(90,30,20,.22)');g.fillStyle=sh;circ(g,hx,hy,R);g.lineWidth=1.5;g.beginPath();g.arc(hx,hy,R,0,7);g.stroke();
 // front hair
 {const hg=g.createLinearGradient(0,hy-R*1.3,0,hy+4);hg.addColorStop(0,mixc(D.hair,'#ffffff',.35));hg.addColorStop(.5,D.hair);hg.addColorStop(1,mixc(D.hair,'#000000',.3));g.fillStyle=hg;}g.beginPath();
 if(D.style==='swoop'){g.moveTo(hx-d*R,hy+1);g.quadraticCurveTo(hx-d*R*1.05,hy-R*1.15,hx+d*1,hy-R*1.05);g.quadraticCurveTo(hx+d*R*1.1,hy-R*.9,hx+d*R*.95,hy-2);g.quadraticCurveTo(hx+d*4,hy-6.5,hx-d*1,hy-4);g.quadraticCurveTo(hx-d*5,hy-2,hx-d*6,hy+2);}
 else if(D.style==='goggles'){for(let k=0;k<6;k++){const a=Math.PI*(1.05+k*.17);g.lineTo(hx+Math.cos(a)*d*R*1.35,hy+Math.sin(a)*R*1.35);g.lineTo(hx+Math.cos(a+.09)*d*R*.85,hy+Math.sin(a+.09)*R*.85);}g.lineTo(hx+d*R,hy-2);g.lineTo(hx-d*R,hy+1);}
 else if(D.style==='buns'){g.moveTo(hx-d*R,hy+3);g.quadraticCurveTo(hx-d*R*1.1,hy-R*1.1,hx,hy-R*1.05);g.quadraticCurveTo(hx+d*R*1.05,hy-R,hx+d*R*.9,hy-1);g.quadraticCurveTo(hx+d*5,hy-6,hx+d*1,hy-5);g.quadraticCurveTo(hx-d*3,hy-4.5,hx-d*R*.7,hy+5);}
 else{g.moveTo(hx-d*R*1.05,hy+7);g.quadraticCurveTo(hx-d*R*1.2,hy-R*1.15,hx+d*1,hy-R*1.08);g.quadraticCurveTo(hx+d*R*1.1,hy-R*.9,hx+d*R*.95,hy-1.5);g.quadraticCurveTo(hx+d*3.5,hy-5.5,hx-d*1.5,hy-4.5);g.quadraticCurveTo(hx-d*5,hy-1,hx-d*5.5,hy+6);}
 g.closePath();g.fill();g.strokeStyle=ol;g.lineWidth=1.2;g.stroke();
 g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(hx-d*2,hy-R*.8,3.2,1.2,-.3*d,0,7);g.fill();
 // accessories
 if(D.style==='goggles'){g.fillStyle='#3a3a48';rr(g,hx-R,hy-6.4,R*2,2.4,1.2);g.fill();g.fillStyle='#8fe6ff';circ(g,hx+d*3.5,hy-5.2,2.6);g.strokeStyle=ol;g.lineWidth=1;g.beginPath();g.arc(hx+d*3.5,hy-5.2,2.6,0,7);g.stroke();g.fillStyle='#fff';circ(g,hx+d*4.2,hy-6,.8);}
 if(D.style==='buns'){g.fillStyle='#fff';rr(g,hx-d*3-3,hy-R*.98,6,2,1);g.fill();}
 if(D.style==='pony'){g.fillStyle=D.trim;for(let k=0;k<5;k++){const a=k*1.2566;circ(g,hx-d*4+Math.cos(a)*1.6,hy-7.5+Math.sin(a)*1.6,1.3);}g.fillStyle='#ffe45c';circ(g,hx-d*4,hy-7.5,1);}
 // face
 const lk=Math.sin(t/1700+x)*.7,ex=hx+d*(4.2+lk),ey=hy+.8,ex2=hx-d*(.6-lk);
 if(op.hurt){g.strokeStyle='#1b1424';g.lineWidth=1.2;for(const[cx,w2]of[[ex,1.8],[ex2,1.4]]){g.beginPath();g.moveTo(cx-w2,ey-1.5);g.lineTo(cx+w2*.4,ey);g.lineTo(cx-w2,ey+1.5);g.stroke();}}
 else if(blink){g.strokeStyle='#1b1424';g.lineWidth=1.1;seg(g,ex-1.6,ey+.3,ex+1.6,ey+.3);seg(g,ex2-1.3,ey+.3,ex2+1.3,ey+.3);}
 else{g.fillStyle='#1b1424';g.beginPath();g.ellipse(ex,ey,1.7,2.5,0,0,7);g.fill();g.beginPath();g.ellipse(ex2,ey,1.35,2.3,0,0,7);g.fill();
  g.fillStyle=D.sex==='F'?'#b4489a':'#3a5ad0';g.beginPath();g.ellipse(ex,ey+.9,1.2,1.3,0,0,7);g.fill();g.beginPath();g.ellipse(ex2,ey+.9,.95,1.1,0,0,7);g.fill();
  g.fillStyle='#fff';circ(g,ex+d*.55,ey-1,.75);circ(g,ex2+d*.35,ey-1,.55);circ(g,ex-d*.5,ey+1.2,.35);}
 g.strokeStyle=mixc(D.hair,'#000000',.2);g.lineWidth=.8;seg(g,ex-1.5,ey-3.6,ex+1.6,ey-4);
 if(D.sex==='F'){g.strokeStyle='#1b1424';g.lineWidth=.9;seg(g,ex+d*1.2,ey-2,ex+d*2.2,ey-2.9);}
 g.fillStyle='rgba(255,110,120,.45)';g.beginPath();g.ellipse(hx+d*5.6,hy+3.6,1.8,1,0,0,7);g.fill();
 g.strokeStyle='#7a3a2a';g.lineWidth=1;g.beginPath();g.arc(hx+d*3.4,hy+4.6,1.4,.2,Math.PI-.2);g.stroke();
 if(hat){g.fillStyle='#e23434';g.strokeStyle=ol;g.lineWidth=1.3;g.beginPath();g.moveTo(hx-R,hy-5);g.quadraticCurveTo(hx-1,hy-22,hx-d*14,hy-15);g.lineTo(hx+R,hy-5);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';rr(g,hx-R-.5,hy-6.8,2*R+1,4,2);g.fill();g.stroke();circ(g,hx-d*14,hy-15,3);}
 g.restore();
}
const WPN=[{name:'Shot',dmg:250,r:34,n:1,sp:0,col:'#ffd84a'},{name:'Triple',dmg:105,r:24,n:3,sp:5,col:'#5fe6ff'},{name:'Super',dmg:430,r:62,n:1,sp:0,col:'#ff5ce8'}];
let sc=1,ox=0,oy=0,dpr=1,vw=0,vh=0,tk=1;
const top=new Float32Array(W);
let mtn=[],mtn2=[],mtn3=[],isl=[],clouds=[],birds=[],scorch=[],streaks=[];
let drivers=['rico','mia'];try{const v=JSON.parse(localStorage.getItem('gobomp_drivers')||'null');if(Array.isArray(v)&&v.length===2)drivers=v.map(x=>drvOf(x).id);}catch(e){}
let skins=['classic','classic'];try{const v=JSON.parse(localStorage.getItem('gobomp_skins')||'null');if(Array.isArray(v)&&v.length===2)skins=v.map(x=>skinOf(x).id);}catch(e){}
let items=[],towers=[];
const ITEMS={hp:{name:'Health',col:'#3ee06a',dk:'#137a34'},dmg:{name:'Damage',col:'#ff7a2e',dk:'#a83a0c'},sh:{name:'Shield',col:'#3fb4ff',dk:'#14588f'}};
let state='menu',mode='cpu',picks=[0,1],err=2.4,tanks=[],cur=0,wind=0,timer=30,shots=[],parts=[],texts=[],settle=0,charging=false,power=0,weapon=0,shake=0,flashA=0,turnNo=0,ai=null,angAcc=0,banT=0,endT=0,winner=null,frame=0;
const keys={},hold={l:0,r:0,u:0,d:0};let joyMag=0,jx=0,jy=0;
let userZ=1,dragged=false,freeCam=false,freeX=W/2,freeY=H/2;
let cam={x:W/2,y:H/2,z:1},camF={x:W/2,y:H/2},camHold=0,ts=1;

function mkGlow(col){const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),rg=g.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'#ffffff');rg.addColorStop(.22,col);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,64,64);return s;}
const shadowSpr=(()=>{const s=document.createElement('canvas');s.width=148;s.height=28;const g=s.getContext('2d');g.scale(1,.19);const rg=g.createRadialGradient(74,74,2,74,74,72);rg.addColorStop(0,'rgba(15,5,20,.55)');rg.addColorStop(1,'rgba(15,5,20,0)');g.fillStyle=rg;g.fillRect(0,0,148,148);return s;})();
const glows=WPN.map(w=>mkGlow(w.col)),glowF=mkGlow('#ffb030'),glowW=mkGlow('#fff3c0'),glowG=mkGlow('#3ee06a'),glowB=mkGlow('#3fb4ff');
const THEMES=[
 {id:'sunset',sky:['#1f1850','#5b3479','#e0705e','#ffbf7a','#ffe0a3'],stars:.85,sun:['#fffbe8','#ffcf6e'],glow:'255,236,180',m1:['#a2679a','#e3907f'],mist:'255,190,160',m2:['#6c4a86','#8a5c84'],m3:['#3f3266','#4a3a6a'],tree:'#352a5a',dirt:'#8a5530',g:['#2c6e2a','#4caa3b','#9be66a'],tuft:['#3d9333','#6cc94a','#a8ec7a'],sea:['#4f8fd0','#245a9a','#0c2148'],cl:.92},
 {id:'day',sky:['#2a72cf','#4f9be6','#93cbf3','#cfe9fa','#eaf6ff'],stars:0,sun:['#fffef2','#fff0a0'],glow:'255,250,215',m1:['#86a9cc','#bcd5e9'],mist:'235,245,255',m2:['#5f8f7a','#82b192'],m3:['#3d7a53','#4e8b5e'],tree:'#2d6843',dirt:'#8f5c33',g:['#2f7a2c','#4fb83d','#a6ef6e'],tuft:['#3f9a35','#6ccc4c','#b0f07e'],sea:['#5ab6ec','#2a80c2','#0e3a6e'],cl:.95},
 {id:'night',sky:['#04061a','#0b1334','#18245a','#27376c','#34457a'],stars:1,sun:['#ffffff','#cfdcff'],glow:'170,195,255',m1:['#252f5a','#364378'],mist:'110,130,200',m2:['#1b2347','#27315e'],m3:['#111935','#17203e'],tree:'#0d142e',dirt:'#5e3c27',g:['#1d5528','#2e8539','#68c866'],tuft:['#2a7a34','#4fae4a','#8ee07c'],sea:['#1f3f7a','#122a58','#050e28'],cl:.45},
 {id:'desert',sky:['#3570bd','#6aa0d8','#efc289','#ffd8a0','#ffeac4'],stars:0,sun:['#fffbe2','#ffd36e'],glow:'255,222,150',m1:['#c99a6a','#e9c08c'],mist:'255,222,172',m2:['#b07a4a','#c99662'],m3:['#8c5c36','#a16b40'],tree:'#6f4a2a',dirt:'#c3893f',g:['#9a6a2a','#d6a65a','#f3d38e'],tuft:['#7f8f34','#a1b448','#c7d86a'],sea:['#3fb6cb','#1f809c','#0a3a54'],cl:.9},
 {id:'snow',sky:['#4f75a8','#86a9d2','#c2d6ec','#e2edf8','#f4f8fd'],stars:0,sun:['#ffffff','#eef5ff'],glow:'255,255,255',m1:['#a6bbd6','#e0eaf5'],mist:'240,246,255',m2:['#7d96b6','#a9bdd7'],m3:['#5a7496','#6f88a9'],tree:'#3c5876',dirt:'#77584a',g:['#9fb8d2','#e2edf8','#ffffff'],tuft:['#cfe0f2','#eaf3fc','#ffffff'],sea:['#6aa6d6','#3670a6','#103864'],cl:.95}];
let TH=THEMES[0];const dirtC={};
function dirtFor(base){if(dirtC[base])return dirtC[base];const p=document.createElement('canvas');p.width=p.height=160;const g=p.getContext('2d');g.fillStyle=base;g.fillRect(0,0,160,160);
 for(let i=0;i<1100;i++){const x=Math.random()*160,y=Math.random()*160,r=Math.random()*2.2+.4,v=Math.random();g.fillStyle=v<.55?'rgba(60,28,10,'+(.12+v*.3)+')':'rgba(210,150,90,'+((v-.55)*.35)+')';g.beginPath();g.arc(x,y,r,0,7);g.fill();}
 for(let i=0;i<12;i++){const x=10+Math.random()*140,y=10+Math.random()*140,r=2+Math.random()*4;g.fillStyle='#6e4a32';g.beginPath();g.ellipse(x,y,r*1.3,r,0,0,7);g.fill();g.fillStyle='rgba(255,230,190,.35)';g.beginPath();g.ellipse(x-r*.3,y-r*.35,r*.6,r*.35,0,0,7);g.fill();}
 dirtC[base]=p;return p;}
let dirt=dirtFor(TH.dirt);
let dirtPat=null;
const cloudSpr=(()=>{const s=document.createElement('canvas');s.width=260;s.height=120;const g=s.getContext('2d');const b=[[70,78,34],[110,60,44],[160,66,38],[200,82,28],[130,86,40],[50,92,22]];
 g.fillStyle='rgba(120,90,150,.35)';for(const[x,y,r]of b){g.beginPath();g.arc(x,y+8,r,0,7);g.fill();}
 const cg=g.createLinearGradient(0,20,0,110);cg.addColorStop(0,'#fffaf2');cg.addColorStop(1,'#f6c6b8');g.fillStyle=cg;for(const[x,y,r]of b){g.beginPath();g.arc(x,y,r,0,7);g.fill();}return s;})();

const coarse=matchMedia('(pointer:coarse)').matches;let rotd=false;let Q=1,ftE=16,slowN=0;
function applyRot(){const app=$('app');rotd=coarse&&innerHeight>innerWidth;document.documentElement.classList.toggle('rot',rotd);
 if(rotd){app.style.width=innerHeight+'px';app.style.height=innerWidth+'px';app.style.transform='translateX('+innerWidth+'px) rotate(90deg)';}else{app.style.width=app.style.height=app.style.transform='';}}
function resize(){applyRot();dpr=Math.min(MOB?1.05:2,window.devicePixelRatio||1)*Q;vw=rotd?innerHeight:innerWidth;vh=rotd?innerWidth:innerHeight;setTimeout(fitMenus,0);document.documentElement.style.setProperty('--k',clamp(Math.min(vh/600,vw/1000),.56,1).toFixed(3));cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);sc=Math.min(vw/BW,vh/H);ox=(vw-BW*sc)/2;oy=(vh-H*sc)/2;tk=clamp(sc*dpr,MOB?.9:1,MOB?1:2);seaG=null;$('rot').hidden=true;renderBg();renderTerrain();}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,150));

function genTerrain(){
 const p=[rnd(0,6.3),rnd(0,6.3),rnd(0,6.3)],hill=Math.random()<.65?rnd(60,160):-rnd(30,70);
 for(let x=0;x<W;x++){const t=x/BW,q=(x/W-.5)/(.11*BW/W);top[x]=clamp(H*.62+Math.sin(t*7.5+p[0])*62+Math.sin(t*19+p[1])*26+Math.sin(t*44+p[2])*7-Math.exp(-(q**2))*hill,H*.4,H*.8);}
 // terraces (step-like ledges)
 for(let k=0;k<3;k++){const a=Math.round(rnd(380,W-600)),b=a+Math.round(rnd(160,260)),st=rnd(26,40);for(let x=a;x<b;x++)top[x]=Math.round(top[x]/st)*st;}
 // stone towers
 towers=[];const cand=[.22,.34,.46,.58,.7,.8].map(f=>Math.round(f*W+rnd(-40,40))).sort(()=>Math.random()-.5);const nT=Math.random()<.5?3:4;
 for(const cx of cand){if(towers.length>=nT)break;if(towers.some(T=>Math.abs((T.x0+T.x1)/2-cx)<220))continue;const w=Math.round(rnd(78,110)),x0=cx-w/2|0,x1=cx+w/2|0;let mn=H;for(let x=x0;x<=x1;x++)mn=Math.min(mn,top[x]);const ty=Math.max(H*.34,mn-rnd(55,100));
  for(let x=x0;x<=x1;x++)top[x]=ty;for(let e=1;e<=6;e++){top[x0-e]=Math.max(ty+e*1.5,Math.min(top[x0-e],ty+e*30));top[x1+e]=Math.max(ty+e*1.5,Math.min(top[x1+e],ty+e*30));}
  towers.push({x0,x1,y:ty});}
 FT.fill(1e9);FB.fill(-1e9);plats=[];
 for(const[ya,yb,n]of[[H*.2,H*.32,3],[H*.055,H*.1,3]]){for(let k=0,tries=0;k<n&&tries<300;tries++){const w=Math.round(rnd(215,290)),x0=Math.round(rnd(70,W-70-w)),x1=x0+w,y=Math.round(rnd(ya,yb));
  if(plats.some(P=>x0<P.x1+45&&x1>P.x0-45))continue;
  if(towers.some(T=>x0<T.x1+40&&x1>T.x0-40&&y>T.y-130))continue;
  let mn=1e9;for(let x=x0;x<=x1;x++)mn=Math.min(mn,top[x]);if(mn-(y+70)<70)continue;
  for(let x=x0;x<=x1;x++){const u=(x-x0)/w,e=Math.min(u,1-u);FT[x]=y+(e<.07?(.07-e)*110:0)+Math.sin(x*.07)*1.3;FB[x]=y+18+Math.sin(u*Math.PI)*(30+16*hash(x*.31))+hash(x)*6;}
  plats.push({x0,x1,y});k++;}}
 for(let x=0;x<W;x++)if(x<36||x>W-37)top[x]=H+500;
 mtn=[];mtn2=[];mtn3=[];for(let x=-400;x<=BW+400;x+=30){mtn.push([x,H*.36+Math.sin(x*.005+p[0])*60+Math.sin(x*.017)*26]);mtn2.push([x,H*.5+Math.sin(x*.008+p[1])*42+Math.sin(x*.029)*14]);mtn3.push([x,H*.6+Math.sin(x*.011+p[2])*24+Math.sin(x*.041)*8]);}
 isl=[[rnd(.1,.28)*BW,rnd(.16,.26)*H,rnd(.75,1)],[rnd(.78,.92)*BW,rnd(.12,.2)*H,rnd(.5,.7)],[rnd(.44,.58)*BW,rnd(.08,.14)*H,rnd(.35,.45)]];
 clouds=[];for(let i=0;i<8;i++)clouds.push([rnd(-100,W),rnd(30,230),rnd(.45,1)]);
 birds=[];for(let i=0;i<4;i++)birds.push({x:rnd(0,W),y:rnd(90,260),s:rnd(.7,1.2),ph:rnd(0,6)});
 streaks=[];for(let i=0;i<26;i++)streaks.push([rnd(0,W),rnd(60,H*.75),rnd(.6,1.4)]);
 scorch=[];renderBg();renderTerrain();
}
function flat(x0){let s=0,n=0;for(let x=x0-30;x<=x0+30;x++){s+=top[x];n++;}const a=s/n;for(let x=x0-30;x<=x0+30;x++)top[x]=a;}
const groundAt=x=>top[clamp(Math.round(x),0,W-1)];
const FT=new Float32Array(W).fill(1e9),FB=new Float32Array(W).fill(-1e9);let plats=[];
const hasP=i=>FT[i]<FB[i];
const surf=(x,y)=>{const i=clamp(Math.round(x),0,W-1);return(hasP(i)&&y<=FT[i]+8)?FT[i]:top[i];};
const topSurf=x=>{const i=clamp(Math.round(x),0,W-1);return hasP(i)?FT[i]:top[i];};
const solidAt=(xi,y)=>y>=top[xi]||(y>=FT[xi]&&y<=FB[xi]);
function crater(x0,y0,r){for(let x=Math.max(0,Math.floor(x0-r));x<=Math.min(W-1,Math.ceil(x0+r));x++){const dx=x-x0,d=Math.sqrt(Math.max(0,r*r-dx*dx)),a=Math.max(top[x],y0-d),b=Math.min(H,y0+d);if(b>a){top[x]+=b-a;if(top[x]>=H-1)top[x]=H+500;}
  if(hasP(x)){const pa=Math.max(FT[x],y0-d),pb=Math.min(FB[x],y0+d);if(pb>pa){if(pb>=FB[x]-.01&&pa>FT[x]+.01)FB[x]=pa;else FT[x]=Math.max(FT[x],pb);if(FT[x]>=FB[x]-5){FT[x]=1e9;FB[x]=-1e9;}}}}
 {const xa=Math.max(0,Math.floor(x0-r-16)),xb=Math.min(W-1,Math.ceil(x0+r+16));let a=-1;for(let x=xa;x<=xb+1;x++){const on=x<=xb&&hasP(x);if(on&&a<0)a=x;if(!on&&a>=0){if(x-a<14&&(a===xa?!hasP(a-1):true)&&(x>xb?!hasP(x):true))for(let k=a;k<x;k++){FT[k]=1e9;FB[k]=-1e9;}a=-1;}}}
 scorch.push([x0,y0,r]);if(scorch.length>40)scorch.shift();renderTerrain(x0-r-80,x0+r+80);}

function poly(g,pts,a,b,y0,y1){const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.beginPath();g.moveTo(pts[0][0],TB+300);for(const[x,y]of pts)g.lineTo(x,y);g.lineTo(pts[pts.length-1][0],TB+300);g.closePath();g.fill();}
function island(g,x,y,s,i){
 g.save();g.translate(x,y);g.scale(s,s);
 const wf=g.createLinearGradient(0,0,0,300);wf.addColorStop(0,'rgba(225,242,255,.75)');wf.addColorStop(1,'rgba(225,242,255,0)');g.fillStyle=wf;g.fillRect(22,4,9,300);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(24,4,2.5,300);
 const rg=g.createLinearGradient(0,0,0,110);rg.addColorStop(0,'#8a5d6e');rg.addColorStop(1,'#3e2848');g.fillStyle=rg;
 g.beginPath();g.moveTo(-74,0);g.quadraticCurveTo(-58,34,-30,58);g.lineTo(-14,104);g.lineTo(0,70);g.lineTo(12,92);g.lineTo(22,58);g.quadraticCurveTo(56,34,76,0);g.closePath();g.fill();
 g.fillStyle='rgba(255,210,180,.18)';g.beginPath();g.moveTo(-70,2);g.quadraticCurveTo(-54,30,-30,50);g.lineTo(-40,8);g.closePath();g.fill();
 g.fillStyle='#4f9a45';g.beginPath();g.ellipse(0,0,78,13,0,0,7);g.fill();g.fillStyle='#86cf62';g.beginPath();g.ellipse(-4,-3,66,7,0,0,7);g.fill();
 const tr=[[-44,1],[-26,.8],[34,1.1],[50,.7]];for(const[tx2,ts]of tr){g.fillStyle='#5a3a2a';g.fillRect(tx2-2,-18*ts,4,18*ts);g.fillStyle='#2f6e3a';g.beginPath();g.arc(tx2,-22*ts,11*ts,0,7);g.fill();g.fillStyle='#4a9a4c';g.beginPath();g.arc(tx2-3*ts,-25*ts,7*ts,0,7);g.fill();}
 if(i===0){g.fillStyle='#f3e2c0';g.fillRect(-8,-20,16,14);g.fillStyle='#c8502e';g.beginPath();g.moveTo(-11,-20);g.lineTo(0,-30);g.lineTo(11,-20);g.closePath();g.fill();g.fillStyle='#5a3a2a';g.fillRect(-2,-13,4,7);}
 g.restore();
}
function renderBg(){
 if(!vw)return;bc.width=cv.width;bc.height=cv.height;const g=bx;g.setTransform(dpr,0,0,dpr,0,0);
 const sk=g.createLinearGradient(0,0,0,vh);[0,.3,.58,.8,1].forEach((o,i)=>sk.addColorStop(o,TH.sky[i]));g.fillStyle=sk;g.fillRect(0,0,vw,vh);
 for(let i=0;i<80;i++){const x=hash(i)*vw,y=hash(i+300)*vh*.38,a=(1-y/(vh*.38))*TH.stars;if(a<=0)continue;g.fillStyle='rgba(255,255,240,'+a+')';g.beginPath();g.arc(x,y,hash(i+7)*1.4+.3,0,7);g.fill();}
 g.setTransform(dpr*sc,0,0,dpr*sc,dpr*ox,dpr*oy);
 const sx=BW*.68,sy=H*.42;let rg=g.createRadialGradient(sx,sy,20,sx,sy,330);rg.addColorStop(0,'rgba('+TH.glow+',.75)');rg.addColorStop(.3,'rgba('+TH.glow+',.3)');rg.addColorStop(1,'rgba('+TH.glow+',0)');g.fillStyle=rg;g.beginPath();g.arc(sx,sy,330,0,7);g.fill();
 rg=g.createLinearGradient(0,sy-60,0,sy+60);rg.addColorStop(0,TH.sun[0]);rg.addColorStop(1,TH.sun[1]);g.fillStyle=rg;g.beginPath();g.arc(sx,sy,58,0,7);g.fill();
 if(false){for(let i=0;i<9;i++){const a=-Math.PI*.95+i*Math.PI*.23+hash(i+50)*.12,w=.045+hash(i+80)*.05,L2=900;const rg2=g.createRadialGradient(sx,sy,40,sx,sy,L2);rg2.addColorStop(0,'rgba('+TH.glow+',.16)');rg2.addColorStop(1,'rgba('+TH.glow+',0)');g.fillStyle=rg2;g.beginPath();g.moveTo(sx,sy);g.arc(sx,sy,L2,a-w,a+w);g.closePath();g.fill();}}
 if(TH.id==='sunset'){g.fillStyle='rgba(224,112,94,.35)';for(let i=0;i<4;i++)g.fillRect(sx-70,sy+12+i*11,140,3+i);}
 if(TH.id==='night'){g.fillStyle='rgba(180,190,220,.35)';g.beginPath();g.arc(sx-16,sy-10,12,0,7);g.arc(sx+18,sy+14,8,0,7);g.arc(sx+6,sy-24,6,0,7);g.fill();}
 if(mtn.length){
  poly(g,mtn,TH.m1[0],TH.m1[1],H*.25,H*.7);
  {g.strokeStyle='rgba('+TH.glow+',.45)';g.lineWidth=2.2;g.lineJoin='round';g.beginPath();mtn.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
   if(TH.id!=='desert'){g.fillStyle=TH.id==='night'?'rgba(200,215,255,.55)':'rgba(255,255,255,.85)';for(let j=1;j<mtn.length-1;j++){const[x,y]=mtn[j];if(y<mtn[j-1][1]&&y<mtn[j+1][1]&&y<H*.42){const dl=mtn[j-1],dr=mtn[j+1],f=.28;g.beginPath();g.moveTo(x,y);g.lineTo(x+(dr[0]-x)*f,y+(dr[1]-y)*f);g.lineTo(x+(dr[0]-x)*f*.55,y+(dr[1]-y)*f*.75);g.lineTo(x,y+(dr[1]-y)*f*.4+4);g.lineTo(x+(dl[0]-x)*f*.5,y+(dl[1]-y)*f*.8);g.lineTo(x+(dl[0]-x)*f,y+(dl[1]-y)*f);g.closePath();g.fill();}}}}
  const mi=g.createLinearGradient(0,H*.45,0,H*.62);mi.addColorStop(0,'rgba('+TH.mist+',0)');mi.addColorStop(1,'rgba('+TH.mist+',.45)');g.fillStyle=mi;g.fillRect(-500,H*.45,BW+1000,H*.3);
  poly(g,mtn2,TH.m2[0],TH.m2[1],H*.4,H*.75);
  {g.strokeStyle='rgba('+TH.glow+',.25)';g.lineWidth=1.6;g.beginPath();mtn2.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
   g.fillStyle=mixc(TH.m2[0],TH.tree,.5);for(let j=0;j<mtn2.length;j++){const[x,y]=mtn2[j],h=7+hash(j+900)*8;if(hash(j+400)<.6){g.beginPath();g.moveTo(x-4,y+3);g.lineTo(x,y-h);g.lineTo(x+4,y+3);g.closePath();g.fill();}}
   const hz=g.createLinearGradient(0,H*.5,0,H*.75);hz.addColorStop(0,'rgba('+TH.mist+',0)');hz.addColorStop(1,'rgba('+TH.mist+',.3)');g.fillStyle=hz;g.fillRect(-500,H*.5,BW+1000,H*.3);}
  poly(g,mtn3,TH.m3[0],TH.m3[1],H*.55,H*.8);
  {const lt=mixc(TH.tree,'#ffffff',.18);for(let i=0;i<mtn3.length;i++){const[x,y]=mtn3[i],h=16+hash(i)*20,w=6+hash(i+5)*4;if(hash(i+33)<.25){g.fillStyle=TH.tree;g.beginPath();g.arc(x,y-h*.45,h*.42,0,7);g.fill();g.fillStyle=lt;g.beginPath();g.arc(x-h*.12,y-h*.55,h*.22,0,7);g.fill();continue;}
   for(let t=0;t<3;t++){const yy=y-h*t*.28,ww=w*(1-t*.25);g.fillStyle=TH.tree;g.beginPath();g.moveTo(x-ww,yy+4);g.lineTo(x,yy-h*.55);g.lineTo(x+ww,yy+4);g.closePath();g.fill();g.fillStyle=lt;g.beginPath();g.moveTo(x,yy-h*.55);g.lineTo(x+ww,yy+4);g.lineTo(x+ww*.35,yy+4);g.closePath();g.fill();}}}
 }
}
function renderTerrain(xa,xb){
 const g=tx,part=xa!==undefined&&tc.width===Math.ceil(W*tk);
 if(part){g.setTransform(tk,0,0,tk,0,0);xa=Math.max(0,Math.floor(xa));xb=Math.min(W,Math.ceil(xb));g.save();g.beginPath();g.rect(xa,0,xb-xa,TB);g.clip();g.clearRect(xa,0,xb-xa,TB);}
 else{tc.width=Math.ceil(W*tk);tc.height=Math.ceil(TB*tk);g.setTransform(tk,0,0,tk,0,0);g.clearRect(0,0,W,TB);}
 if(!dirtPat)dirtPat=g.createPattern(dirt,'repeat');
 const path=new Path2D();path.moveTo(0,TB);for(let x=0;x<W;x+=2)path.lineTo(x,Math.min(top[x],TB));path.lineTo(W-1,Math.min(top[W-1],TB));path.lineTo(W,TB);path.closePath();
 g.save();g.clip(path);g.fillStyle=dirtPat;g.fillRect(0,0,W,TB);
 {const tp=new Path2D();let pn=false;for(let x=0;x<W;x+=3){if(top[x]<H){pn?tp.lineTo(x,top[x]):tp.moveTo(x,top[x]);pn=true;}else pn=false;}
  g.lineJoin='round';const BANDS=[[22,26,'rgba(255,214,160,.14)'],[52,20,'rgba(90,45,18,.32)'],[86,34,'rgba(200,140,80,.13)'],[130,22,'rgba(70,32,14,.34)'],[178,40,'rgba(180,120,70,.10)'],[240,30,'rgba(55,24,10,.36)']];
  for(const[d,w,c]of BANDS){g.save();g.translate(0,d);g.strokeStyle=c;g.lineWidth=w;g.stroke(tp);g.restore();}
  g.save();g.translate(0,12);g.strokeStyle='rgba(20,8,2,.35)';g.lineWidth=8;g.stroke(tp);g.restore();}
 for(let i=0;i<10;i++){const y0=H*.4+i*42;g.strokeStyle=i%2?'rgba(60,26,8,.16)':'rgba(255,200,140,.08)';g.lineWidth=i%2?13:6;g.beginPath();for(let x=0;x<=W;x+=20)g.lineTo(x,y0+Math.sin(x*.01+i*1.7)*10);g.stroke();}
 for(const T of towers){const x0=T.x0-4,x1=T.x1+4,y0=T.y-2,hh=TB-y0;const sg=g.createLinearGradient(x0,0,x1,0);sg.addColorStop(0,'#6b6577');sg.addColorStop(.35,'#a49eae');sg.addColorStop(1,'#5a5466');g.fillStyle=sg;g.fillRect(x0,y0,x1-x0,hh);
  for(let r=0,y=y0;y<y0+hh;y+=14,r++){const o2=r%2?0:13;for(let x=x0+o2-26;x<x1;x+=26){const h=hash(x*1.3+y*7.1);g.fillStyle=h<.33?'rgba(255,240,220,.10)':h<.66?'rgba(20,10,30,.12)':'rgba(120,90,70,.10)';g.fillRect(Math.max(x0,x)+1,y+1,Math.min(26,x1-Math.max(x0,x))-2,12);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(Math.max(x0,x)+1,y+1,Math.min(26,x1-Math.max(x0,x))-2,2);}}
  g.strokeStyle='rgba(30,22,40,.55)';g.lineWidth=1.6;for(let r=0,y=y0+14;y<y0+hh;y+=14,r++){g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();const o2=r%2?0:13;for(let x=x0+o2;x<x1;x+=26){g.beginPath();g.moveTo(x,y-14);g.lineTo(x,y);g.stroke();}}
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x0+4,y0,5,hh);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x1-8,y0,8,hh);
  {const cg=g.createLinearGradient(0,y0,0,y0+12);cg.addColorStop(0,'#c9c2d2');cg.addColorStop(1,'#77708a');g.fillStyle=cg;g.fillRect(x0-5,y0,x1-x0+10,10);g.fillStyle='rgba(20,10,30,.45)';g.fillRect(x0-5,y0+10,x1-x0+10,3);}
  for(let k=0;k<3;k++){const wx=x0+(k+1)*(x1-x0)/4,wy=y0+40+hash(T.x0+k*9)*(hh*.4);if(wy>TB-30)continue;g.fillStyle='#2a2036';g.beginPath();g.moveTo(wx-4,wy+14);g.lineTo(wx-4,wy);g.arc(wx,wy,4,Math.PI,0);g.lineTo(wx+4,wy+14);g.closePath();g.fill();g.fillStyle='rgba(255,210,120,.35)';g.fillRect(wx-2.5,wy+2,5,10);}
  g.fillStyle='rgba(60,90,40,.55)';for(let k=0;k<6;k++){const vx=x0+hash(T.x0+k)*(x1-x0),vy=y0+10+hash(T.x0*3+k)*90;g.beginPath();g.ellipse(vx,vy,4,9,0,0,7);g.fill();}}
 for(let x=10;x<W;x+=23){const h=hash(x*1.7);if(h>.55||top[x]>=H)continue;const y=top[x]+26+hash(x*2.3)*150,r=4+hash(x*3.9)*9;if(y>TB-10)continue;
  g.fillStyle='rgba(40,20,10,.35)';g.beginPath();g.ellipse(x+1.5,y+2,r*1.3,r*.85,hash(x)*2,0,7);g.fill();g.fillStyle=h<.2?'#8d857e':h<.4?'#7a6a5c':'#9a8f84';g.beginPath();g.ellipse(x,y,r*1.3,r*.85,hash(x)*2,0,7);g.fill();g.fillStyle='rgba(255,250,235,.35)';g.beginPath();g.ellipse(x-r*.35,y-r*.3,r*.55,r*.28,hash(x)*2,0,7);g.fill();}
 g.strokeStyle='rgba(70,40,20,.45)';g.lineWidth=1.4;for(let x=6;x<W;x+=31){if(hash(x*4.1)>.4||top[x]>=H)continue;let px2=x,py2=top[x]+6;g.beginPath();g.moveTo(px2,py2);for(let k=0;k<5;k++){px2+=(hash(x+k)-.5)*10;py2+=5+hash(x*k+1)*6;g.lineTo(px2,py2);}g.stroke();}
 const dg=g.createLinearGradient(0,H*.42,0,TB);dg.addColorStop(0,'rgba(0,0,0,0)');dg.addColorStop(1,'rgba(30,10,30,.65)');g.fillStyle=dg;g.fillRect(0,0,W,TB);
 for(const s of scorch){const r=g.createRadialGradient(s[0],s[1],s[2]*.6,s[0],s[1],s[2]*1.35);r.addColorStop(0,'rgba(25,8,4,.65)');r.addColorStop(1,'rgba(25,8,4,0)');g.fillStyle=r;g.beginPath();g.arc(s[0],s[1],s[2]*1.35,0,7);g.fill();}
 g.lineJoin='round';g.lineCap='round';
 g.strokeStyle='rgba(30,10,4,.3)';g.lineWidth=50;g.stroke(path);g.strokeStyle='rgba(255,215,160,.16)';g.lineWidth=14;g.stroke(path);
 g.restore();
 g.strokeStyle='rgba(45,18,8,.7)';g.lineWidth=2;g.stroke(path);
 const ok=x=>top[x]<H&&x+2<W&&Math.abs(top[x+2]-top[x])<5;
 const gp=new Path2D();let pen=false;for(let x=0;x<W-2;x+=2){if(ok(x)){pen?gp.lineTo(x,top[x]):gp.moveTo(x,top[x]);pen=true;}else pen=false;}
 g.lineJoin='round';g.lineCap='round';
 g.save();g.translate(0,9);g.strokeStyle='rgba(15,5,0,.28)';g.lineWidth=12;g.stroke(gp);g.restore();
 g.save();g.translate(0,5);g.strokeStyle=TH.g[0];g.lineWidth=14;g.stroke(gp);g.restore();
 g.save();g.translate(0,1.5);g.strokeStyle=TH.g[1];g.lineWidth=8;g.stroke(gp);g.restore();
 g.save();g.translate(0,-1.5);g.strokeStyle=TH.g[2];g.lineWidth=3;g.stroke(gp);g.restore();
 g.lineWidth=1.6;
 for(let x=0;x<W-2;x+=4){if(!ok(x))continue;const h=hash(x),y=top[x];g.strokeStyle=TH.tuft[h<.33?0:h<.66?1:2];g.beginPath();g.moveTo(x,y+1);g.lineTo(x+(h-.5)*5,y-4-h*7);g.stroke();
  if(hash(x*3.1)<.035){g.fillStyle=hash(x*5)<.5?'#ff8ac2':'#ffe45c';g.beginPath();g.arc(x,y-6,2.3,0,7);g.fill();g.fillStyle='#fff7d0';g.beginPath();g.arc(x,y-6,.9,0,7);g.fill();}}
 for(let x=20;x<W-20;x+=9){if(!ok(x)||!ok(x-6)||!ok(x+6))continue;const h=hash(x*7.7),y=top[x];
  if(h<.045){const r=7+hash(x*2)*6,gc=g.createRadialGradient(x-r*.3,y-r*1.1,1,x,y-r*.7,r*1.3);gc.addColorStop(0,TH.g[2]);gc.addColorStop(.5,TH.g[1]);gc.addColorStop(1,TH.g[0]);g.fillStyle=gc;g.beginPath();g.arc(x-r*.7,y-r*.55,r*.75,0,7);g.arc(x+r*.7,y-r*.5,r*.7,0,7);g.arc(x,y-r*.95,r,0,7);g.fill();
   if(hash(x*9)<.5){g.fillStyle=hash(x*3)<.5?'#ff6b8a':'#fff176';for(let k=0;k<3;k++){g.beginPath();g.arc(x+(hash(x+k*11)-.5)*r*1.6,y-r*(.5+hash(x+k*13)*.8),1.6,0,7);g.fill();}}}
  else if(h<.075){const r=4+hash(x*2)*5;g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x+1,y+1,r*1.3,r*.45,0,0,7);g.fill();g.fillStyle='#8e8a92';g.beginPath();g.ellipse(x,y-r*.35,r*1.2,r*.8,0,Math.PI,0);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(x-r*.3,y-r*.75,r*.45,r*.2,0,0,7);g.fill();}}
 g.lineWidth=1.3;for(let x=1;x<W-2;x+=3){if(!ok(x))continue;const h=hash(x*1.37),y=top[x];if(h>.5)continue;g.strokeStyle=TH.tuft[(x>>1)%3];g.beginPath();g.moveTo(x-1.5,y+1);g.quadraticCurveTo(x-3,y-5,x-4+h*3,y-8-h*6);g.moveTo(x+1.5,y+1);g.quadraticCurveTo(x+3,y-5,x+4-h*3,y-7-h*5);g.stroke();}
 // floating platforms
 renderPlats(g);
 if(part)g.restore();
}
function renderPlats(g){
 for(const P of plats){let a=-1,l=-1;for(let x=Math.max(0,P.x0-2);x<=Math.min(W-1,P.x1+2);x++){if(hasP(x)){if(a<0)a=x;l=x;}else if(a>=0){if(l-a>2)drawRun(g,a,l);a=-1;}}if(a>=0&&l-a>2)drawRun(g,a,l);}
}
function drawRun(g,a,b){
 const pth=new Path2D();pth.moveTo(a,FT[a]);for(let x=a;x<=b;x+=2)pth.lineTo(x,FT[x]);pth.lineTo(b,FT[b]);for(let x=b;x>=a;x-=2)pth.lineTo(x,FB[x]);pth.lineTo(a,FB[a]);pth.closePath();
 g.save();g.clip(pth);g.fillStyle=dirtPat;g.fillRect(a-2,0,b-a+4,TB);
 let ty=1e9,by=-1e9;for(let x=a;x<=b;x++){ty=Math.min(ty,FT[x]);by=Math.max(by,FB[x]);}
 const ug=g.createLinearGradient(0,ty+8,0,by);ug.addColorStop(0,'rgba(0,0,0,0)');ug.addColorStop(.45,'rgba(70,40,70,.35)');ug.addColorStop(1,'rgba(40,20,45,.85)');g.fillStyle=ug;g.fillRect(a-2,ty,b-a+4,by-ty+2);
 g.strokeStyle='rgba(255,200,150,.1)';g.lineWidth=4;g.beginPath();for(let x=a;x<=b;x+=4)g.lineTo(x,FT[x]+14+Math.sin(x*.05)*3);g.stroke();
 for(const[d,w,c]of[[10,6,'rgba(20,8,2,.35)'],[24,9,'rgba(255,214,160,.13)'],[40,8,'rgba(80,40,16,.3)']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let x=a;x<=b;x+=3)g.lineTo(x,FT[x]+d);g.stroke();}
 g.restore();
 {const cc=TH.id==='desert'?['#ffd27a','#ff9d3d']:TH.id==='sunset'?['#ffb3f0','#b66bff']:['#bff4ff','#4fb8ff'];for(let x=a+10;x<b-10;x+=17){const h=hash(x*5.3);if(h>.38)continue;const y=FB[x]-3,L2=8+h*22,w=3+h*5,tl=(hash(x*2)-.5)*.5;
  g.save();g.translate(x,y);g.rotate(tl);const cg=g.createLinearGradient(-w,0,w,0);cg.addColorStop(0,cc[0]);cg.addColorStop(1,cc[1]);g.fillStyle=cg;g.beginPath();g.moveTo(-w,0);g.lineTo(w,0);g.lineTo(w*.4,L2*.75);g.lineTo(0,L2);g.lineTo(-w*.4,L2*.75);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;g.beginPath();g.moveTo(-w*.3,1);g.lineTo(0,L2*.85);g.stroke();
  g.globalCompositeOperation='lighter';g.globalAlpha=.35;g.drawImage(glowW,-L2*.8,L2*.1,L2*1.6,L2*1.6);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.restore();}}
 for(let x=a+12;x<b-12;x+=21){const h=hash(x*8.1);if(h>.42)continue;const y=FT[x]+4,len=24+h*46;const side=hash(x*3)<.5?a:b;if(Math.abs(x-side)>40)continue;
  g.strokeStyle=TH.g[0];g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+(h-.5)*20,y+len*.4,x-(h-.5)*16,y+len*.7,x+(h-.5)*8,y+len);g.stroke();
  g.fillStyle=TH.g[1];for(let k=1;k<5;k++){const t2=k/5,lx=x+(h-.5)*8*t2*2*Math.sin(t2*3),ly=y+len*t2;g.beginPath();g.ellipse(lx+(k%2?3:-3),ly,3.2,1.8,k%2?.5:-.5,0,7);g.fill();}}
 g.strokeStyle='rgba(45,18,8,.75)';g.lineWidth=2;g.stroke(pth);
 g.strokeStyle='rgba(80,60,40,.8)';g.lineWidth=1.3;for(let x=a+8;x<b-6;x+=13){const h=hash(x*1.7);if(h<.45){g.beginPath();g.moveTo(x,FB[x]-1);g.quadraticCurveTo(x+4*(h-.2),FB[x]+8+h*10,x+2,FB[x]+12+h*16);g.stroke();}}
 const gp=new Path2D();{let pen=false;for(let x=a;x<=b;x+=2){const ok=x+2>b||Math.abs(FT[Math.min(b,x+2)]-FT[x])<6;if(ok){pen?gp.lineTo(x,FT[x]):gp.moveTo(x,FT[x]);pen=true;}else pen=false;}}
 g.lineJoin='round';g.lineCap='round';
 g.save();g.translate(0,5);g.strokeStyle=TH.g[0];g.lineWidth=13;g.stroke(gp);g.restore();
 g.save();g.translate(0,1.5);g.strokeStyle=TH.g[1];g.lineWidth=8;g.stroke(gp);g.restore();
 g.save();g.translate(0,-1.5);g.strokeStyle=TH.g[2];g.lineWidth=3;g.stroke(gp);g.restore();
 g.lineWidth=1.6;for(let x=a+2;x<b-2;x+=4){if(Math.abs(FT[x+2]-FT[x])>=6||Math.abs(FT[x]-FT[x-2])>=6)continue;const h=hash(x+.5),y=FT[x];g.strokeStyle=TH.tuft[h<.33?0:h<.66?1:2];g.beginPath();g.moveTo(x,y+1);g.lineTo(x+(h-.5)*5,y-4-h*7);g.stroke();
  if(hash(x*2.3)<.05){g.fillStyle=hash(x*7)<.5?'#ff8ac2':'#ffe45c';g.beginPath();g.arc(x,y-6,2.3,0,7);g.fill();}}
}

const pivot=o=>{const b=o.bs||1;return[o.x+22*S*b*Math.sin(o.tilt),o.y-22*S*b*Math.cos(o.tilt)];};
const tcy=t=>t.y-TC*(t.bs||1),thr=t=>HR*(t.bs||1);
function mkTank(i,ti,cpu,x,sk,dv,lb){const T=TYPES[ti];return{i,T,sk:sk||'classic',drv:dv||'rico',x,y:groundAt(x),vy:0,dir:x<W/2?1:-1,ang:45,hp:T.hp,max:T.hp,fuel:T.fuel,ss:3,last:0,cpu,alive:true,tilt:0,flash:0,wh:0,rc:0,sunk:false,label:lb||(cpu?'CPU':(mode==='cpu'?'You':'P'+(i+1))),pil:cpu?'none':pilot};}
function updTank(t){
 if(t.sunk)return;
 const g=surf(t.x,t.y);
 if(t.y<g-.5){t.vy+=.35;t.y+=t.vy;if(t.y>=g){t.y=g;t.vy=0;}}else{t.y=g;t.vy=0;}
 if(t.y>SEA+6){if(t.hp>0){t.alive=false;t.hp=0;addText(t.x,SEA-70,'OVERBOARD!','#ff6a4d',true);}splash(t.x,SEA,22);sfx('boom',20);t.sunk=true;t.vy=0;return;}
 const a=surf(t.x-14,t.y),b=surf(t.x+14,t.y);if(Math.abs(a-b)<60)t.tilt+=(clamp(Math.atan2(b-a,28),-.6,.6)-t.tilt)*.3;
 if(t.flash>0)t.flash-=1/60;t.rc*=.85;t.bs=(t.bs||1)+(((t.big?1.45:1))-(t.bs||1))*.12;
}
function move(t,d,sp=1){t.dir=d;if(t.fuel<=0||t.vy!==0)return false;const nx=clamp(t.x+d*1.2*sp,52,W-52),ng=surf(nx,t.y);if(ng<t.y-6)return false;t.x=nx;t.fuel=Math.max(0,t.fuel-sp);t.wh+=1.2*sp;if(frame%(MOB?8:5)===0)parts.push({t:'smoke',x:t.x-d*rnd(10,24),y:t.y-2,vx:-d*rnd(.2,.6),vy:-rnd(.2,.5),r:rnd(2.5,4),l:.6,d:.02});return true;}
function launch(t,ang,pow){const r=ang*Math.PI/180,ux=Math.cos(r)*t.dir,uy=-Math.sin(r),v=pow*VS+1,[px,py]=pivot(t),bl=30*S*(t.bs||1);return[px+ux*bl,py+uy*bl,ux*v,uy*v];}

function addText(x,y,s,col,big){texts.push({x,y,s,col,l:1,big});}
function banner(s){const b=$('ban');b.textContent=s;b.classList.add('show');banT=1.3;}
function splash(x,y,n){for(let i=0;i<n;i++)parts.push({t:'drop',x:x+rnd(-10,10),y,vx:rnd(-2.5,2.5),vy:rnd(-7,-2),r:rnd(2,4),l:1,d:rnd(.015,.03)});parts.push({t:'ring2',x,y,r:30,l:1,d:.04});}

function fire(){
 if(state!=='aim')return;const t=tanks[cur];if(weapon===2&&t.ss>0)weapon=0;
 charging=false;t.last=power;const wp=WPN[weapon];
 const mn=t.multi?(wp.n===1?4:wp.n+2):wp.n,msp=t.multi?Math.max(wp.sp,4.5):wp.sp,mm=t.multi?.6:1;for(let k=0;k<mn;k++){const a=t.ang+(k-(mn-1)/2)*msp;const[x,y,vx,vy]=launch(t,a,power*(t.multi?1+(k%2?-.03:.03):1));shots.push({x,y,vx,vy,w:weapon,o:t,age:0,tr:[],mul:(t.dmgUp?1.5:1)*mm});}t.dmgUp=0;t.multi=0;
 const[x,y]=launch(t,t.ang,power);parts.push({t:'muz',x,y,r:26,l:1,d:.14});for(let i=0;i<4;i++)parts.push({t:'smoke',x,y,vx:rnd(-.6,.6),vy:rnd(-1,-.2),r:rnd(4,7),l:.8,d:.02});
 t.rc=8;if(weapon===2){t.ss=4;flashA=.25;}
 state='fly';freeCam=false;dragged=false;sfx('fire');setFireBtn(false);
}
function stepShots(){
 for(const s of shots){
  if(s.dead)continue;s.age++;s.vx+=wind*WK;s.vy+=G;s.x+=s.vx;s.y+=s.vy;s.tr.push(s.x,s.y);if(s.tr.length>44)s.tr.splice(0,2);
  if(frame%(MOB?3:(s.w===2?1:2))===0)parts.push({t:'spark',x:s.x,y:s.y,vx:rnd(-.6,.6),vy:rnd(-.6,.6),r:s.w===2?3:2,l:1,d:.06,c:s.w});
  if(s.x<-300||s.x>W+300||s.y>H+80){s.dead=true;continue;}
  const xi=s.x|0;
  if(s.y>=SEA&&(xi<0||xi>=W||top[xi]>=H)){s.dead=true;splash(s.x,SEA,16);sfx('splash');camF={x:s.x,y:SEA-40};camHold=.6;continue;}
  let hit=null;for(const t of tanks){if(!t.alive||(t===s.o&&s.age<14))continue;if(Math.hypot(s.x-t.x,s.y-tcy(t))<thr(t)){hit=t;break;}}
  if(hit||(xi>=0&&xi<W&&solidAt(xi,s.y))){s.dead=true;boom(s.x,s.y,WPN[s.w],s.o,hit,s.mul);}
 }
 shots=shots.filter(s=>!s.dead);
}
function spawnItem(fromSky){
 for(let tries=0;tries<30;tries++){const x=rnd(120,W-120),g=groundAt(x);if(g>=H-10)continue;if(tanks.some(t=>Math.abs(t.x-x)<90)||items.some(it=>Math.abs(it.x-x)<80))continue;
  const k=['hp','dmg','sh'][Math.floor(Math.random()*3)];items.push({k,x,y:fromSky?-60:g,vy:0,born:performance.now()});return;}
}
function grab(t,it){
 if(!t||!t.alive)return;it.gone=true;sfx('tick');
 for(let i=0;i<14;i++){const a=rnd(0,6.28),v=rnd(1,3.5);parts.push({t:'spark',x:it.x,y:it.y-18,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,r:2.5,l:1,d:.03,c:-1});}
 reward(t,it.k);
}
function reward(t,k){
 for(let i=0;i<16;i++){const a=rnd(0,6.28),v=rnd(1,3.5);parts.push({t:'spark',x:t.x,y:t.y-30,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,r:2.5,l:1,d:.03,c:-1});}
 if(k==='multi'){t.multi=1;addText(t.x,t.y-110,'MULTI SHOT!','#ffa64d',true);}
 else if(k==='big'){t.big=1;addText(t.x,t.y-140,'GIANT!','#c9a2ff',true);}
 else if(k==='hp'){const add=Math.min(250,t.max-t.hp);t.hp+=add;addText(t.x,t.y-104,'+'+(add||0)+' HP','#5dff8a',true);}
 sfx('tick');
}
let pendingPick=null,pickT=0,matchT=120,endWhy='';
// ===== PRIZE SETTINGS (cg3 / GoBetPlay — ONE prize per battle) =====
// On player links the SERVER draws the amount the moment the play starts (POST /api/play); the first
// hit the player lands reveals it, later hits are damage only, and the battle result never changes the
// amount — win or lose, the drawn bonus is already recorded. In demo/admin the draw happens here with
// the DISPLAYED weights and nothing is recorded.
// WEIGHTS below are the PLAYER-FACING chances (and demo draws) only — marketing display, JD
// 2026-12-18: "don't show 0". The REAL draw lives in the server PRIZES env: 8.88 90% / 18.88 10%,
// 88.8/188/288 weight 0 (never drawn) — same pattern as Sack Race's 888 at displayed 5%, real 0%.
const PRIZES =[8.88,18.88,88.8,188,288];
const WEIGHTS=[60,  25,   9,   4,  2];
const GAME_CAP=288;
let gameAmt=0,revealed=false;   // this battle's prize, and whether a hit has shown it yet
if(WEIGHTS.reduce((a,b)=>a+b,0)!==100)console.warn('GoBomp: WEIGHTS should add up to 100');
function php(n){n=Math.round(n*100)/100;return '₱'+n.toLocaleString('en-US',n%1?{minimumFractionDigits:2,maximumFractionDigits:2}:{maximumFractionDigits:2});}
function rollPrize(){const tot=WEIGHTS.reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(let i=0;i<PRIZES.length;i++){if((r-=WEIGHTS[i])<0)return PRIZES[i];}return PRIZES[0];}
function prizeTable(){let h='<tr><th>Each battle</th>';for(let i=PRIZES.length-1;i>=0;i--)h+='<th>'+php(PRIZES[i])+'</th>';h+='</tr><tr><td>Chance</td>';for(let i=PRIZES.length-1;i>=0;i--)h+='<td>'+WEIGHTS[i]+'%</td>';return h+'</tr><tr><td colspan="'+(PRIZES.length+1)+'">One prize per battle — land a hit to reveal it. Up to '+php(GAME_CAP)+'.</td></tr>';}
function payHit(o,t){if(!o||o.cpu||t===o)return;
 if(revealed){addText(t.x,t.y-150,'HIT!','#9fd0ff',true);sfx('tick');return;}
 revealed=true;const v=Math.round(gameAmt*100)/100;o.peso=v;addText(t.x,t.y-150,'+'+php(v),'#ffd34d',true);sfx('tick');const el=$('peso');if(el){el.textContent=php(o.peso);el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}}
function startPick(){
 const o=pendingPick;pendingPick=null;
 if(!o||!o.alive||tanks.filter(t=>t.alive).length<=1){nextTurn();return;}
 if(o.cpu){const r=Math.random(),k=o.hp/o.max<.45?(r<.6?'big':'tele'):(r<.5?'multi':r<.75?'big':'tele');if(k==='tele'){const cs=teleSpots(o);teleport(o,cs[Math.floor(Math.random()*cs.length)]);state='settle';settle=1.1;return;}reward(o,k);state='settle';settle=.9;return;}
 state='pick';pickT=8;pickFor=o;$('pkt').textContent=(o.label==='You'?'Nice hit!':o.label+' nice hit!');$('pick').hidden=false;
}
let pickFor=null;
function choose(k){if(state!=='pick'||!pickFor)return;$('pick').hidden=true;if(k==='tele'){startTele(pickFor);pickFor=null;return;}reward(pickFor,k);pickFor=null;state='settle';settle=.6;}
let teleFor=null,teleT=0,teleC=[];
function teleSpots(t){const en=null,ens=enemiesOf(t),out=[];
 for(const P of plats.slice().sort((a,b)=>a.y-b.y)){const c0=Math.round((P.x0+P.x1)/2);let x=-1;for(let k=0;k<(P.x1-P.x0)/2;k+=3){if(hasP(c0+k)&&hasP(c0+k-10)&&hasP(c0+k+10)){x=c0+k;break;}if(hasP(c0-k)&&hasP(c0-k-10)&&hasP(c0-k+10)){x=c0-k;break;}}if(x>0&&ens.every(e=>Math.abs(e.x-x)>70||Math.abs(FT[x]-e.y)>40))out.push(x);}
 for(const T of towers){const x=(T.x0+T.x1)/2;if(top[Math.round(x)]<H&&ens.every(e=>Math.abs(e.x-x)>90))out.push(x);}
 for(let k=0;k<40&&out.length<9;k++){const x=rnd(70,W-70),g=groundAt(x);if(g>=H-20)continue;if(ens.some(e=>Math.abs(e.x-x)<160))continue;if(Math.abs(t.x-x)<120)continue;if(out.some(v=>Math.abs(v-x)<120))continue;if(Math.abs(groundAt(x-12)-groundAt(x+12))>14)continue;out.push(x);}
 return out.length?out:[t.x];}
function teleport(t,x){for(let i=0;i<22;i++){const a=rnd(0,6.28),v=rnd(1,4);parts.push({t:'spark',x:t.x,y:tcy(t),vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:3,l:1,d:.03,c:2});}parts.push({t:'ring',x:t.x,y:tcy(t),r:36,l:1,d:.05});
 t.x=x;t.y=topSurf(x)-60;t.vy=0;t.dir=(nearestEnemy(t,x)||{x:W/2}).x>x?1:-1;
 for(let i=0;i<22;i++){const a=rnd(0,6.28),v=rnd(1,4);parts.push({t:'spark',x,y:t.y-10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:3,l:1,d:.03,c:2});}parts.push({t:'ring',x,y:t.y-10,r:36,l:1,d:.05});addText(x,t.y-90,'TELEPORT!','#d69bff',true);sfx('tick');}
function startTele(t){teleFor=t;teleC=teleSpots(t);teleT=8;state='tele';const box=$('tele');box.innerHTML='<div class="th">Tap a spot to teleport</div>'+teleC.map((x,i)=>'<button class="tp" data-i="'+i+'" aria-label="Teleport here"><i></i></button>').join('');box.hidden=false;
 box.querySelectorAll('.tp').forEach(b=>b.onclick=()=>doTele(+b.dataset.i));}
function doTele(i){if(state!=='tele'||!teleFor)return;$('tele').hidden=true;teleport(teleFor,teleC[i]);teleFor=null;state='settle';settle=1;}
function updItems(){
 for(const it of items){if(it.gone)continue;const g=groundAt(it.x);
  if(it.y<g-.5){it.vy+=.3;it.y=Math.min(g,it.y+it.vy);if(it.y>=g)it.vy=0;}else{it.y=g;it.vy=0;}
  if(it.y>SEA){it.gone=true;splash(it.x,SEA,8);continue;}
  for(const t of tanks){if(t.alive&&!t.sunk&&Math.abs(t.x-it.x)<30&&Math.abs(t.y-it.y)<40){grab(t,it);break;}}}
 items=items.filter(it=>!it.gone);
}
function drawItems(now){
 for(const it of items){const C=ITEMS[it.k],bob=Math.sin(now/320+it.x)*3,x=it.x,y=it.y-20+bob;
  c.fillStyle='rgba(20,8,20,.3)';c.beginPath();c.ellipse(x,it.y+1,12-bob*.5,3,0,0,7);c.fill();
  c.globalCompositeOperation='lighter';c.globalAlpha=.55+.25*Math.sin(now/200+it.x);c.drawImage(it.k==='hp'?glowG:it.k==='dmg'?glowF:glowB,x-30,y-30,60,60);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const gr=c.createLinearGradient(0,y-13,0,y+13);gr.addColorStop(0,'#ffffff');gr.addColorStop(.25,C.col);gr.addColorStop(1,C.dk);c.fillStyle=gr;c.beginPath();c.arc(x,y,13,0,7);c.fill();c.strokeStyle='#1b1424';c.lineWidth=2;c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.5;c.beginPath();c.arc(x,y,10,0,7);c.stroke();
  c.fillStyle='#fff';c.strokeStyle='#1b1424';c.lineWidth=1.2;
  if(it.k==='hp'){c.beginPath();c.rect(x-2.6,y-7,5.2,14);c.rect(x-7,y-2.6,14,5.2);c.fill();}
  else if(it.k==='dmg'){c.beginPath();c.moveTo(x,y-8);c.lineTo(x+6.5,y);c.lineTo(x+2.6,y);c.lineTo(x+2.6,y+7);c.lineTo(x-2.6,y+7);c.lineTo(x-2.6,y);c.lineTo(x-6.5,y);c.closePath();c.fill();c.stroke();}
  else{c.beginPath();c.moveTo(x,y-8);c.lineTo(x+6.5,y-5);c.quadraticCurveTo(x+6,y+4,x,y+8);c.quadraticCurveTo(x-6,y+4,x-6.5,y-5);c.closePath();c.fill();c.stroke();}
  c.font="13px 'Lilita One',Impact,sans-serif";c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='rgba(20,10,30,.85)';const lb=it.k==='hp'?'+HP':it.k==='dmg'?'DMG':'SHIELD';c.strokeText(lb,x,y-17);c.fillStyle=C.col;c.fillText(lb,x,y-17);}
}
function boom(x,y,w,o,hit,mul){
 crater(x,y,w.r);camF={x,y};camHold=.85;shake=Math.min(16,shake+w.r/4.5);sfx('boom',w.r);if(w.r>50)flashA=.55;
 parts.push({t:'fire',x,y,r:w.r*1.25,l:1,d:.045},{t:'ring',x,y,r:w.r,l:1,d:.05});
 for(let i=0;i<(18+w.r/2)*PF;i++){const a=rnd(0,6.28),s=rnd(2,6+w.r/10);parts.push({t:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,r:rnd(2,3.5),l:1,d:rnd(.02,.04),c:-1});}
 for(let i=0;i<(10+w.r/5)*PF;i++){const a=rnd(3.4,6),s=rnd(2,5+w.r/14);parts.push({t:'deb',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:rnd(2,5),l:1,d:rnd(.012,.022),a:rnd(0,6),va:rnd(-.3,.3)});}
 for(let i=0;i<(6+w.r/8)*PF;i++)parts.push({t:'smoke',x:x+rnd(-w.r*.5,w.r*.5),y:y+rnd(-w.r*.4,w.r*.2),vx:rnd(-.4,.4),vy:rnd(-1,-.3),r:rnd(w.r*.25,w.r*.5),l:1,d:rnd(.008,.014)});
 for(const it of items){if(!it.gone&&Math.hypot(it.x-x,(it.y-18)-y)<w.r+16)grab(o,it);}
 for(const t of tanks){
  if(!t.alive)continue;const d=Math.hypot(x-t.x,y-tcy(t)),R=w.r+24*(t.bs||1),f=t===hit?1:Math.max(0,1-d/R);
  if(f<=0)continue;const dmg=Math.round(w.dmg*o.T.dmg*(mul||1)*f*(t===o?.5:1));if(dmg<1)continue;
  if(t.big){const red=Math.round(dmg*.3);t.big=0;t.hp=Math.max(0,t.hp-red);t.flash=.4;addText(t.x,t.y-130,'TOUGH! -'+red,'#c9a2ff',true);parts.push({t:'ring',x:t.x,y:tcy(t),r:44,l:1,d:.04});if(t!==o){pendingPick=o;payHit(o,t);}if(t.hp<=0){t.alive=false;addText(t.x,t.y-170,'DESTROYED!','#ff6a4d',true);}continue;}
  if(t.shield>0){t.shield--;addText(t.x,t.y-104,'BLOCKED!','#7fd0ff',true);parts.push({t:'ring',x:t.x,y:t.y-TC,r:34,l:1,d:.04});sfx('tick');continue;}
  t.hp=Math.max(0,t.hp-dmg);t.flash=.4;if(t!==o){pendingPick=o;o.dealt=(o.dealt||0)+dmg;payHit(o,t);}addText(t.x,t.y-104,'-'+dmg,t===hit?'#ffe14d':'#ffffff',true);
  if(t===hit)addText(t.x,t.y-140,'DIRECT HIT!','#ffe14d');
  if(t.hp<=0){t.alive=false;addText(t.x,t.y-170,'DESTROYED!','#ff6a4d',true);for(let i=0;i<10;i++)parts.push({t:'smoke',x:t.x,y:t.y-20,vx:rnd(-.5,.5),vy:rnd(-1.4,-.4),r:rnd(10,20),l:1,d:.008});}
 }
}

function startTurn(){
 const t=tanks[cur];turnNo++;t.fuel=t.T.fuel;if(t.ss>0)t.ss--;if(t.shield){t.shield=0;}
 pendingPick=null;
 freeCam=false;dragged=false;wind=Math.round(rnd(-10,10));timer=30;power=0;charging=false;weapon=0;state='aim';
 ai=t.cpu?{ph:'think',tm:rnd(.7,1.2),mv:Math.random()<.5?Math.round(rnd(-45,45)):0}:null;
 if(ai){const near=items.filter(it=>Math.abs(it.x-t.x)<t.fuel*1.1&&Math.abs(groundAt(it.x)-t.y)<60).sort((a,b)=>Math.abs(a.x-t.x)-Math.abs(b.x-t.x))[0];if(near&&Math.random()<.75)ai.mv=near.x-t.x;}
 banner(t.label==='You'?'Your turn!':t.label+(t.cpu?' (CPU)':'')+'\'s turn');updWpn();
}
function enemiesOf(t){return tanks.filter(o=>o!==t&&o.alive);}
function nearestEnemy(t,x){x=x===undefined?t.x:x;return enemiesOf(t).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];}
function nextTurn(){
 const alive=tanks.filter(t=>t.alive);if(alive.length<=1){endGame(alive[0]||null);return;}
 if(!alive.some(t=>!t.cpu)){endWhy='dead';charging=false;setFireBtn(false);banner('DESTROYED!');endGame(null);return;}
 for(let k=0;k<tanks.length;k++){cur=(cur+1)%tanks.length;if(tanks[cur].alive)break;}startTurn();
}
function endGame(w){state='end';winner=w;endT=1.4;}
function timeUp(){matchT=0;charging=false;setFireBtn(false);banner("TIME'S UP!");const sc2=t=>t.hp/t.max*1000+(t.dealt||0)*.01;const al=tanks.filter(t=>t.alive).sort((a,b)=>sc2(b)-sc2(a));endWhy='time';endGame(al.length&&(al.length<2||sc2(al[0])-sc2(al[1])>.001)?al[0]:null);}
function showEnd(){
 const w=winner;let h='Draw!',s=endWhy==='time'?"Time's up! The top tanks have the same HP left.":'Every tank was destroyed.';
 if(w){if(!w.cpu&&mode==='cpu'){h='You win!';s='Last tank standing! Your '+w.T.name+' has '+w.hp+' HP left.';}else if(w.cpu){h=mode==='cpu'?'You lose!':w.label+' wins!';s=w.label+' (CPU) won with its '+w.T.name+'. Try again!';}else{h=w.label+' wins!';s=w.label+'\'s '+w.T.name+' has '+w.hp+' HP left.';}}
if(endWhy==='dead'){h='You lose!';s='Your tank was destroyed. Try again!';}
 if(endWhy==='time'&&w)s="Time's up! Most HP left wins (damage dealt breaks ties). "+s;
 {const me=tanks.find(t=>!t.cpu);if(me&&mode==='cpu'){
  if(pmode==='player'&&pstate)s+=' Your bonus this battle: '+php(pstate.amount)+' — recorded automatically.';
  else s+=' Bonus this battle: '+php(gameAmt)+(pmode==='admin'?' (admin preview — not recorded).':' (demo — hindi totoong premyo).');}}
 $('ew').textContent=h;$('es').textContent=s;$('end').hidden=false;fitMenus();
 if(pmode==='player'&&pstate){openWin(pstate.amount,pstate.amount>=50);markSeen();renderPinfo();updateGo();}
}

function sim(t,ang,pow,tg){let[x,y,vx,vy]=launch(t,ang,pow);for(let i=0;i<700;i++){vx+=wind*WK;vy+=G;x+=vx;y+=vy;const xi=x|0;if(x<-300||x>W+300||y>H+80||(y>=SEA&&(xi<0||xi>=W||top[xi]>=H)))return{x,y:H+500};if(Math.hypot(x-tg.x,y-tcy(tg))<thr(tg))return{x,y,hit:1};if(xi>=0&&xi<W&&solidAt(xi,y))return{x,y};}return{x,y};}
const BOT_ACC=.65;
function plan(t){
 const es=enemiesOf(t),r0=Math.random();const tg=r0<.45?es.sort((a,b)=>Math.abs(a.x-t.x)-Math.abs(b.x-t.x))[0]:r0<.8?es.sort((a,b)=>a.hp-b.hp)[0]:(es.find(e=>!e.cpu)||es[0]);t.dir=tg.x>t.x?1:-1;let best=null;
 const near=[];for(let ang=12;ang<=85;ang+=(MOB?4:3))for(let pow=25;pow<=100;pow+=(MOB?2:1.5)){const r=sim(t,ang,pow,tg),s=r.hit?0:Math.hypot(r.x-tg.x,r.y-tg.y);if(!best||s<best.s)best={s,ang,pow};if(!r.hit&&s>70&&s<230&&Math.abs(r.x-tg.x)>55)near.push({s,ang,pow});}
 // Bots aim properly only BOT_ACC of the time; otherwise they pick a believable near miss
 if(Math.random()>=BOT_ACC&&near.length)best=near[Math.floor(Math.random()*near.length)];
 ai.ang=best.ang;ai.pow=clamp(best.pow+rnd(-1,1)*err,5,100);ai.w=t.ss===0?2:(Math.random()<.35?1:0);
}
function aiStep(t,dt){
 const a=ai;
 if(a.ph==='think'){a.tm-=dt;if(a.tm<=0)a.ph='move';return;}
 if(a.ph==='move'){if(a.mv!==0&&t.fuel>0){const d=Math.sign(a.mv);if(!move(t,d))a.mv=0;else{a.mv-=d*1.2;if(Math.abs(a.mv)<1.2)a.mv=0;}}else{plan(t);a.ph='aim';}return;}
 if(a.ph==='aim'){if(t.ang<a.ang)t.ang++;else if(t.ang>a.ang)t.ang--;else{a.ph='charge';weapon=a.w;updWpn();charging=true;power=0;}return;}
 if(a.ph==='charge'&&power>=a.pow)fire();
}
function humanStep(t,dt){
 const kx=(keys.ArrowRight||hold.r?1:0)-(keys.ArrowLeft||hold.l?1:0),ky=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
 if(!charging&&kx)move(t,kx,1.5);
 if(jaim){t.ang=jaim.ang;t.dir=jaim.dir;}
 else if(ky)t.ang=clamp(t.ang-ky*45*dt,-90,90);
}

function step(dt){
 frame++;
 for(const cl of clouds){cl[0]+=(.1+wind*.035)*cl[2];if(cl[0]>W+300)cl[0]=-300;if(cl[0]<-300)cl[0]=W+300;}
 for(const b of birds){b.x+=.4*b.s;b.ph+=.15;if(b.x>W+200)b.x=-200;}
 for(const s of streaks){s[0]+=(wind*.9+(wind<0?-.4:.4))*s[2];if(s[0]>W+100)s[0]=-100;if(s[0]<-100)s[0]=W+100;}
 if(banT>0){banT-=dt;if(banT<=0)$('ban').classList.remove('show');}
 if(state!=='menu'){
  for(const t of tanks)updTank(t);updItems();
  if(state==='intro'){introT-=dt;const n=Math.ceil(introT-.4);const tx=n>0?String(n):'GO!';if($('icd').textContent!==tx){$('icd').textContent=tx;const e=$('icd');e.style.animation='none';void e.offsetWidth;e.style.animation='';}if(introT<=0)endIntro();}
  if(state==='aim'){
   const t=tanks[cur];timer-=dt;
   if(t.cpu)aiStep(t,dt);else humanStep(t,dt);
   if(charging&&state==='aim'){power=Math.min(100,power+dt*58);if(power>=100)fire();}
   if(timer<=0&&state==='aim'){if(charging)fire();else{addText(t.x,t.y-104,"Time's up",'#ffffff');state='settle';settle=.6;}}
  }else if(state==='fly'){stepShots();if(!shots.length){state='settle';settle=.9;}}
  else if(state==='settle'){settle-=dt;if(settle<=0&&tanks.every(t=>t.vy===0)){if(pendingPick)startPick();else nextTurn();}}
  else if(state==='tele'){teleT-=dt;if(teleT<=0)doTele(Math.floor(Math.random()*teleC.length));}
  else if(state==='pick'){pickT-=dt;$('pkbar').style.width=Math.max(0,pickT/8*100)+'%';if(pickT<=0)choose('multi');}
  else if(state==='end'&&endT>0){endT-=dt;if(endT<=0)showEnd();}
 }
 for(const p of parts){
  if(p.t==='spark'||p.t==='drop'){p.vy+=p.t==='drop'?.28:.12;p.x+=p.vx;p.y+=p.vy;}
  else if(p.t==='deb'){p.vy+=.3;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;}
  else if(p.t==='smoke'){p.x+=p.vx+wind*.03;p.y+=p.vy;p.vy*=.98;p.r+=.25;}
  p.l-=p.d;
 }
 parts=parts.filter(p=>p.l>0);const PM=MOB?200:500;if(parts.length>PM)parts.splice(0,parts.length-PM);
 for(const s of texts){s.y-=.6;s.l-=.012;}texts=texts.filter(s=>s.l>0);
 shake*=.88;flashA*=.9;updCam(dt);
}
function updCam(dt){
 let tx=W/2,ty=H/2,tz=userZ,f=.06;
 if(state==='fly'&&shots.length){const s=shots[Math.floor(shots.length/2)];tx=s.x+s.vx*10;ty=s.y+s.vy*5;tz=1.75;f=.12;}
 else if(camHold>0){camHold-=dt;tx=camF.x;ty=camF.y;tz=1.95;f=.1;}
 else if(freeCam&&state!=='tele'){tx=freeX;ty=freeY;tz=userZ*1.2;f=.35;}
 else if(state==='aim'&&tanks[cur]){const t=tanks[cur];tx=W/2+(t.x-W/2)*.45;ty=Math.min(H/2+55,t.y+70);tz=1.2*userZ;}
 else if(state==='intro'){tx=W/2;ty=H/2;tz=Math.max(.5,Math.min(1,vw/(sc*W*1.02)));}
 else if(state==='tele'){tx=W/2;ty=H/2;tz=Math.max(.5,Math.min(1,vw/(sc*W*1.02)));}
 cam.z+=(tz-cam.z)*f;cam.x+=(tx-cam.x)*f;cam.y+=(ty-cam.y)*f;
 const ww=vw/(sc*cam.z),hh=vh/(sc*cam.z);
 cam.x=ww<W?clamp(cam.x,ww/2,W-ww/2):W/2;
 const y0=hh/2-380,y1=SEA+70-hh/2;cam.y=y0<y1?clamp(cam.y,y0,y1):y1;
 if(freeCam){const wt=vw/(sc*userZ*1.2),ht=vh/(sc*userZ*1.2),a0=ht/2-380,a1=SEA+70-ht/2;freeX=wt<W?clamp(freeX,wt/2,W-wt/2):W/2;freeY=a0<a1?clamp(freeY,a0,a1):a1;}
}
function camXf(par,sx,sy){const z=1+(cam.z-1)*par,cx=W/2+(cam.x-W/2)*par,cy=H/2+(cam.y-H/2)*par,k=sc*z,tx=vw/2-cx*k+sx,ty=vh/2-cy*k+sy;c.setTransform(dpr*k,0,0,dpr*k,dpr*tx,dpr*ty);return{k,tx,ty};}

function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();}
const circ=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill();};
const seg=(g,a,b,c2,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c2,d);g.stroke();};
function hullPath(g){g.beginPath();g.moveTo(-24,-12);g.lineTo(24,-12);g.lineTo(22,-17);g.lineTo(15,-24);g.lineTo(-16,-24);g.lineTo(-22,-19);g.closePath();}
function skinPat(g,p,a,b,now){
 if(p==='camo'){const bl=[[-16,-20,6,3,0],[-3,-15.5,7,2.6,1],[9,-21,6,2.8,0],[18,-14.5,5,2.4,1],[-20,-14,4,2,1],[2,-22,4,1.8,1],[14,-18,3,1.8,0]];for(const[x,y,rx,ry,k]of bl){g.fillStyle=k?a:b;g.globalAlpha=k?.8:.55;g.beginPath();g.ellipse(x,y,rx,ry,.3,0,7);g.fill();}g.globalAlpha=1;}
 else if(p==='gold'){const sh=((now/18)%90)-40;g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(sh,-26);g.lineTo(sh+6,-26);g.lineTo(sh-4,-10);g.lineTo(sh-10,-10);g.closePath();g.fill();}
 else if(p==='neon'){g.shadowColor=a;g.shadowBlur=SBK*6;g.strokeStyle=a;g.lineWidth=1.1;g.beginPath();g.moveTo(-20,-19);g.lineTo(-8,-19);g.lineTo(-5,-21.5);g.lineTo(12,-21.5);g.moveTo(-14,-13.5);g.lineTo(18,-13.5);g.stroke();g.shadowBlur=SBK*0;}
 else if(p==='stripe'){g.fillStyle=a;g.fillRect(-4,-26,3.2,16);g.fillRect(1.5,-26,3.2,16);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-4,-26,1,16);}
 else if(p==='candy'){g.fillStyle=a;for(let x=-34;x<30;x+=7){g.beginPath();g.moveTo(x,-10);g.lineTo(x+3,-10);g.lineTo(x+11,-26);g.lineTo(x+8,-26);g.closePath();g.fill();}}
 else if(p==='lava'){const gl=.6+.4*Math.sin(now/260);g.shadowColor=a;g.shadowBlur=SBK*8*gl;g.strokeStyle=a;g.globalAlpha=gl;g.lineWidth=1.2;g.beginPath();g.moveTo(-18,-23);g.lineTo(-13,-18);g.lineTo(-15,-13);g.moveTo(-13,-18);g.lineTo(-6,-17);g.moveTo(4,-24);g.lineTo(7,-19);g.lineTo(3,-14);g.moveTo(7,-19);g.lineTo(14,-20);g.lineTo(18,-15);g.stroke();g.globalAlpha=1;g.shadowBlur=SBK*0;}
 else if(p==='carbon'){g.strokeStyle='rgba(255,255,255,.09)';g.lineWidth=1;for(let x=-40;x<40;x+=3){g.beginPath();g.moveTo(x,-27);g.lineTo(x+16,-9);g.stroke();}g.strokeStyle='rgba(0,0,0,.25)';for(let x=-40;x<40;x+=3){g.beginPath();g.moveTo(x+16,-27);g.lineTo(x,-9);g.stroke();}g.fillStyle=a;g.fillRect(-26,-21.2,52,1.6);g.fillRect(-26,-18.6,52,.8);}
 else if(p==='galaxy'){const ng=g.createRadialGradient(-8,-19,1,-8,-19,14);ng.addColorStop(0,'rgba(255,120,220,.55)');ng.addColorStop(1,'rgba(255,120,220,0)');g.fillStyle=ng;g.fillRect(-26,-27,52,18);const n2=g.createRadialGradient(12,-15,1,12,-15,11);n2.addColorStop(0,'rgba(90,220,255,.45)');n2.addColorStop(1,'rgba(90,220,255,0)');g.fillStyle=n2;g.fillRect(-26,-27,52,18);g.fillStyle=a;for(const[x,y,r]of[[-18,-21,.8],[-12,-14,.6],[-3,-22,1],[4,-17,.6],[9,-22,.7],[16,-14,.9],[20,-20,.6],[-20,-15,.5],[0,-12.5,.5]]){const tw=.6+.4*Math.sin(now/300+x);g.globalAlpha=tw;circ(g,x,y,r);}g.globalAlpha=1;}
 else if(p==='tiger'){g.fillStyle=a;for(const x of[-20,-12,-4,4,12,20]){g.beginPath();g.moveTo(x-2,-27);g.quadraticCurveTo(x+3,-20,x-1,-14);g.quadraticCurveTo(x+1,-19,x+1.6,-27);g.closePath();g.fill();g.beginPath();g.moveTo(x+3,-9);g.quadraticCurveTo(x+1,-13,x+4.5,-17);g.quadraticCurveTo(x+3,-12,x+5,-9);g.closePath();g.fill();}}
 else if(p==='chrome'){const cg=g.createLinearGradient(0,-26,0,-10);cg.addColorStop(0,'rgba(255,255,255,.7)');cg.addColorStop(.35,'rgba(255,255,255,0)');cg.addColorStop(.55,'rgba(40,46,58,.35)');cg.addColorStop(.7,'rgba(255,255,255,.35)');cg.addColorStop(1,'rgba(40,46,58,.2)');g.fillStyle=cg;g.fillRect(-30,-27,60,18);const sh=((now/14)%110)-55;g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.moveTo(sh,-27);g.lineTo(sh+4,-27);g.lineTo(sh-6,-9);g.lineTo(sh-10,-9);g.closePath();g.fill();}
 else if(p==='royal'){g.strokeStyle=a;g.lineWidth=1.3;g.beginPath();g.moveTo(-22,-22.5);g.lineTo(22,-22.5);g.moveTo(-23,-13);g.lineTo(23,-13);g.stroke();g.fillStyle=a;g.beginPath();g.moveTo(-5,-20.5);g.lineTo(-3.5,-17);g.lineTo(-1.5,-19.5);g.lineTo(0,-16.5);g.lineTo(1.5,-19.5);g.lineTo(3.5,-17);g.lineTo(5,-20.5);g.lineTo(4.5,-15.2);g.lineTo(-4.5,-15.2);g.closePath();g.fill();g.fillStyle='#ff3b5c';circ(g,0,-17.6,.8);}
 else if(p==='dragon'){g.strokeStyle='rgba(10,56,24,.55)';g.lineWidth=.9;for(let r=0;r<5;r++)for(let x=-28+(r%2)*3;x<28;x+=6){g.beginPath();g.arc(x,-25+r*3.6,3,0,Math.PI);g.stroke();}g.fillStyle='rgba(255,255,255,.15)';g.fillRect(-26,-25,52,3);}
 else if(p==='dots'){g.fillStyle='rgba(255,255,255,.85)';for(const[x,y,r]of[[-16,-20,1.6],[-8,-15,1.2],[0,-21,1.8],[8,-16,1.3],[15,-21,1.5],[19,-14,1],[-20,-14,1]]){circ(g,x,y,r);}g.fillStyle=b;for(const[x,y]of[[-12,-22],[4,-13.5],[12,-23]]){for(let k=0;k<5;k++){const an=k*1.2566;circ(g,x+Math.cos(an)*1.5,y+Math.sin(an)*1.5,1.1);}}}
}
function drawBody(g,o,b,c1,c2,c3,c4,ol,now,al){
 const wk=(o.wh||0)*.22,gr=(a,b2,y0,y1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b2);return q;};
 const wheel=(x,y,r,tire,hub)=>{g.fillStyle=tire;circ(g,x,y,r);g.strokeStyle=ol;g.lineWidth=1.3;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.fillStyle=hub;circ(g,x,y,r*.55);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;for(let k=0;k<3;k++){const a=wk*2+k*2.09;seg(g,x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,x-Math.cos(a)*r*.5,y-Math.sin(a)*r*.5);}g.fillStyle='rgba(255,255,255,.5)';circ(g,x-r*.25,y-r*.3,r*.15);};
 const tread=(x0,x1,yt,h)=>{const w=x1-x0;g.fillStyle=gr('#4d4e63','#15151d',yt,yt+h);rr(g,x0,yt,w,h,h/2);g.fill();g.strokeStyle=ol;g.lineWidth=1.5;g.stroke();
  const off=((o.wh||0)%5+5)%5;g.fillStyle='#62647c';for(let x=x0+3+off;x<x1-4;x+=5){rr(g,x,yt+.5,3.2,1.6,.7);g.fill();}g.fillStyle='#1c1c26';for(let x=x1-7-off;x>x0+2;x-=5){rr(g,x,yt+h-1.9,3,1.3,.6);g.fill();}
  const n=Math.max(3,Math.round(w/9));for(let k=0;k<n;k++){const cx=x0+h/2+k*(w-h)/(n-1),r=h*.37,wg=g.createRadialGradient(cx-1,yt+h/2-1,.5,cx,yt+h/2,r);wg.addColorStop(0,'#c9ccdc');wg.addColorStop(1,'#565870');g.fillStyle=wg;circ(g,cx,yt+h/2,r);g.fillStyle='#2b2b38';circ(g,cx,yt+h/2,r*.33);const a2=wk*2+k;g.strokeStyle='#2b2b38';g.lineWidth=.8;seg(g,cx+Math.cos(a2)*r*.8,yt+h/2+Math.sin(a2)*r*.8,cx-Math.cos(a2)*r*.8,yt+h/2-Math.sin(a2)*r*.8);}};
 const rivets=(x0,x1,y,st)=>{for(let x=x0;x<=x1+.01;x+=st){g.fillStyle='rgba(0,0,0,.45)';circ(g,x,y,.8);g.fillStyle='rgba(255,255,255,.45)';circ(g,x-.25,y-.3,.3);}};
 const plate=(x,y,w,h,col,rad)=>{g.fillStyle=gr(mixc(col,'#ffffff',.3),mixc(col,'#000000',.3),y,y+h);rr(g,x,y,w,h,rad===undefined?1.5:rad);g.fill();g.strokeStyle=ol;g.lineWidth=1.1;g.stroke();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+1,y+.6,Math.max(0,w-2),.8);};
 const exhaust=(x,y)=>{g.fillStyle='#3a3a48';rr(g,x-1.5,y,3,5,1);g.fill();g.strokeStyle=ol;g.lineWidth=.8;g.stroke();if(!al)return;for(let k=0;k<3;k++){const ph=((now/650)+k/3+o.x*.01)%1;g.fillStyle='rgba(95,95,110,'+(.4*(1-ph))+')';circ(g,x-ph*7,y-1-ph*11,1.4+ph*3.2);}};
 const STEEL=al?'#7d8597':'#555555';
 g.lineJoin='round';g.lineCap='round';g.strokeStyle=ol;
 if(b==='kalabaw'){
  const fur1=al?'#8f899c':'#666',fur2=al?'#4f4a5a':'#444';
  for(const[lx,ph,dk]of[[-14,0,1],[11,Math.PI,1],[-9,Math.PI,0],[16,0,0]]){const sw=Math.sin(wk*1.6+ph)*2.2;g.fillStyle=dk?fur2:'#6c6778';rr(g,lx-3+sw,-12,6,12,2.6);g.fill();g.lineWidth=1.2;g.stroke();g.fillStyle='#24202a';rr(g,lx-3.4+sw,-2.4,6.8,2.6,1);g.fill();}
  g.strokeStyle=fur2;g.lineWidth=2.2;g.beginPath();g.moveTo(-22,-19);g.quadraticCurveTo(-29,-15+Math.sin(now/280)*2.5,-27.5,-8);g.stroke();g.fillStyle=fur2;circ(g,-27.5,-8,1.8);
  g.fillStyle=gr(fur1,fur2,-28,-8);g.beginPath();g.ellipse(-1,-17.5,23,10.5,0,0,7);g.fill();g.strokeStyle=ol;g.lineWidth=1.6;g.stroke();
  g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=.9;for(const x of[-12,-6,6,12]){g.beginPath();g.arc(x,-13,3,.2,Math.PI-.2);g.stroke();}
  g.fillStyle=gr(c4,c1,-29,-14);g.beginPath();g.moveTo(-15,-25.5);g.quadraticCurveTo(-1,-29.5,11,-25.5);g.lineTo(12,-14.5);g.quadraticCurveTo(-1,-12,-16,-14.5);g.closePath();g.fill();g.strokeStyle=ol;g.lineWidth=1.3;g.stroke();
  g.strokeStyle=c3;g.lineWidth=1.3;g.beginPath();for(let x=-15;x<=11;x+=3)g.lineTo(x,-16.5+((x/3)%2?1.4:-1.4));g.stroke();g.fillStyle=c3;circ(g,-2,-21,1.8);
  g.fillStyle=gr(fur1,fur2,-26,-12);g.beginPath();g.ellipse(23,-20,8.5,6.8,.15,0,7);g.fill();g.strokeStyle=ol;g.lineWidth=1.4;g.stroke();
  g.fillStyle='#8c869a';g.beginPath();g.ellipse(29.5,-16.5,4.6,4,0,0,7);g.fill();g.stroke();g.fillStyle='#2a2430';circ(g,31,-17.2,.8);circ(g,31.2,-15.4,.8);
  g.strokeStyle='#e0b400';g.lineWidth=1.3;g.beginPath();g.arc(32.5,-14.5,2,-.6,Math.PI*.9);g.stroke();
  g.fillStyle='#fff';circ(g,24.5,-22,2);g.fillStyle='#1b1424';circ(g,25.2,-21.8,1.2);g.fillStyle='#fff';circ(g,25.6,-22.3,.4);
  g.fillStyle='#efe3c6';g.strokeStyle=ol;g.lineWidth=1.3;for(const sgn of[1,-1]){g.beginPath();g.moveTo(20,-25);g.quadraticCurveTo(14+sgn*1,-34,6+sgn*2,-31);g.quadraticCurveTo(12,-31,17,-23.5);g.closePath();g.fill();g.stroke();}
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-6,-25,8,1.6,0,0,7);g.fill();
  plate(-27,-27,9,7,STEEL,2);rivets(-25,-20,-24,2.5);g.fillStyle='#c8a040';g.fillRect(-26,-23.5,7,1);
  plate(13,-23,7,10,STEEL,2.5);rivets(15,18,-20,3);rivets(15,18,-15.5,3);
  for(const lx of[-9,16]){plate(lx-3.6,-11,7.2,4,STEEL,1.5);}
  g.fillStyle=gr(mixc(STEEL,'#ffffff',.35),mixc(STEEL,'#000000',.35),-29,-21);g.beginPath();g.ellipse(23,-24.5,7,3.6,.15,Math.PI,0);g.closePath();g.fill();g.strokeStyle=ol;g.lineWidth=1.2;g.stroke();rivets(19,27,-23.5,2.7);
  exhaust(-21,-31);
 }
 else if(b==='jeep'){
  tread(-27,24,-11.5,11.5);
  g.fillStyle=gr(c4,c1,-24,-9);rr(g,-26,-21,46,12,3);g.fill();g.lineWidth=1.5;g.stroke();
  g.fillStyle=gr(c1,c2,-20,-9);g.beginPath();g.moveTo(18,-19);g.lineTo(27,-17);g.lineTo(28,-10);g.lineTo(18,-9.5);g.closePath();g.fill();g.stroke();
  g.fillStyle='#cfd6e4';rr(g,26.5,-12.5,3.5,4,1);g.fill();g.stroke();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.8;for(let y=-16.5;y<-11;y+=1.6)seg(g,24,y,27.5,y+.3);
  g.fillStyle='#fff6c4';circ(g,25.5,-15.8,1.6);g.strokeStyle=ol;g.lineWidth=.8;g.beginPath();g.arc(25.5,-15.8,1.6,0,7);g.stroke();
  g.fillStyle=c3;g.fillRect(-26,-16,46,2);g.fillStyle=c2;g.fillRect(-26,-13.5,46,1.2);
  g.strokeStyle='#ff4a6a';g.lineWidth=1.2;g.beginPath();g.moveTo(-23,-18.5);g.quadraticCurveTo(-18,-21,-13,-18.5);g.quadraticCurveTo(-8,-16,-3,-18.5);g.stroke();
  g.strokeStyle=ol;g.lineWidth=1.4;for(const x of[-23,-11,1,13])seg(g,x,-21,x,-28.5);
  plate(-22,-27.5,34,6,STEEL,1);g.fillStyle='#14141c';for(const x of[-18,-6,6]){rr(g,x,-25.5,7,1.4,.7);g.fill();}rivets(-20,10,-23,5);
  g.fillStyle=gr(c1,c2,-31,-27);rr(g,-25,-31,40,3.6,1.6);g.fill();g.strokeStyle=ol;g.lineWidth=1.3;g.stroke();
  g.fillStyle='#d9dde8';g.beginPath();g.moveTo(19,-21);g.lineTo(20.5,-25);g.lineTo(22,-21);g.closePath();g.fill();g.stroke();g.fillStyle='#ffd34d';circ(g,20.5,-25.5,1.2);
  g.fillStyle='#c9ccd8';rr(g,-28,-12,4,3,1);g.fill();
  plate(-28,-13.5,52,3.4,c2,1.4);rivets(-25,21,-11.8,5.5);
  g.strokeStyle='#5a6078';g.lineWidth=2;seg(g,28,-19,31,-19);seg(g,28,-14,31,-14);seg(g,31,-20,31,-11);
  exhaust(-24,-26);
 }
 else if(b==='tarsier'){
  for(const[lx,ph]of[[-7,0],[7,Math.PI]]){const sw=Math.sin(wk*1.8+ph)*2.5;g.strokeStyle=ol;g.lineWidth=4;seg(g,lx,-8,lx+sw,-2);g.strokeStyle='#8a8ea6';g.lineWidth=2.6;seg(g,lx,-8,lx+sw,-2);g.fillStyle='#4a4e66';rr(g,lx+sw-4.5,-2.6,9,2.8,1.4);g.fill();g.strokeStyle=ol;g.lineWidth=1;g.stroke();}
  g.fillStyle=c2;g.strokeStyle=ol;g.lineWidth=1.4;for(const ex of[-12,12]){g.beginPath();g.ellipse(ex,-28,6.4,7,ex<0?-.4:.4,0,7);g.fill();g.stroke();g.fillStyle='#ffb8cc';g.beginPath();g.ellipse(ex,-28,3.6,4.4,ex<0?-.4:.4,0,7);g.fill();g.fillStyle=c2;}
  const bg=g.createRadialGradient(-4,-21,2,0,-16,15);bg.addColorStop(0,c4);bg.addColorStop(.45,c1);bg.addColorStop(1,c2);g.fillStyle=bg;circ(g,0,-16,13.5);g.lineWidth=1.6;g.beginPath();g.arc(0,-16,13.5,0,7);g.stroke();
  g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=.9;g.beginPath();g.arc(0,-16,10,.4,Math.PI-.4);g.stroke();
  const bl=((now+o.x*53)%3000)<140;
  for(const[ex,er]of[[6,5.6],[-3.5,5]]){g.fillStyle='#1b1424';circ(g,ex,-17.5,er+1);if(bl){g.strokeStyle=c3;g.lineWidth=1.6;seg(g,ex-er,-17.5,ex+er,-17.5);}else{const eg=g.createRadialGradient(ex,-17.5,1,ex,-17.5,er);eg.addColorStop(0,'#fff6c0');eg.addColorStop(.5,c3);eg.addColorStop(1,'#d08a00');g.fillStyle=eg;circ(g,ex,-17.5,er);g.fillStyle='#1b1424';circ(g,ex+1,-17.2,er*.45);g.fillStyle='#fff';circ(g,ex+1.8,-19,er*.18);}}
  g.strokeStyle=ol;g.lineWidth=1;g.beginPath();g.arc(2,-9.5,1.6,.2,Math.PI-.2);g.stroke();
  g.strokeStyle='#5a5e76';g.lineWidth=1.2;seg(g,-2,-29,-4,-35);g.fillStyle=al?'#ff4a6a':'#666';circ(g,-4,-35.5,1.7);
  plate(-9,-8.5,16,5,STEEL,2.5);rivets(-6,4,-6,2.5);
  plate(-20,-25,8,12,STEEL,2);for(let k=0;k<3;k++){g.fillStyle='#e23434';g.beginPath();g.moveTo(-18.6+k*2.6,-25);g.lineTo(-17.4+k*2.6,-28.5);g.lineTo(-16.2+k*2.6,-25);g.closePath();g.fill();}rivets(-18,-14,-15,2);
  for(const lx of[-7,7]){const sw=Math.sin(wk*1.8+(lx<0?0:Math.PI))*2.5;plate(lx+sw*.5-2.6,-7,5.2,3,STEEL,1);}
 }
 else if(b==='palayok'){
  tread(-22,22,-9,9);g.save();g.translate(0,-4.5);
  const pg=g.createRadialGradient(-6,-20,2,0,-15,24);pg.addColorStop(0,'#f0a070');pg.addColorStop(.5,'#c8653a');pg.addColorStop(1,'#7a3418');g.fillStyle=pg;g.beginPath();g.ellipse(0,-15.5,22,12,0,0,7);g.fill();g.strokeStyle=ol;g.lineWidth=1.6;g.stroke();
  g.save();g.beginPath();g.ellipse(0,-15.5,22,12,0,0,7);g.clip();g.fillStyle=gr(c4,c1,-19,-13);g.fillRect(-23,-19,46,5);g.fillStyle=c3;for(let x=-19;x<=19;x+=6){g.beginPath();g.moveTo(x,-18.6);g.lineTo(x+2.2,-16.5);g.lineTo(x,-14.4);g.lineTo(x-2.2,-16.5);g.closePath();g.fill();}g.restore();
  g.fillStyle='#b65a30';rr(g,-12,-29.5,24,4.5,2);g.fill();g.stroke();g.fillStyle='#d97a48';rr(g,-14,-31,28,3,1.5);g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-9,-21,5,2.2,-.4,0,7);g.fill();
  g.strokeStyle='#4a4e60';g.lineWidth=2.4;g.beginPath();g.ellipse(0,-15.5,22.3,12.3,0,Math.PI*.08,Math.PI*.92);g.stroke();g.beginPath();g.ellipse(0,-15.5,19,5.5,0,0,Math.PI);g.stroke();rivets(-16,16,-10.2,4);
  if(al){for(let k=0;k<3;k++){const ph=((now/1400)+k/3)%1;g.fillStyle='rgba(255,255,255,'+(.4*(1-ph))+')';circ(g,-8+k*6+Math.sin(ph*6)*2,-33-ph*12,2+ph*3);}}
  g.restore();
 }
 else if(b==='kubo'){
  for(const[lx,ph]of[[-8,0],[8,Math.PI]]){const sw=Math.sin(wk*1.7+ph)*3,lift=Math.max(0,Math.sin(wk*1.7+ph))*2;g.strokeStyle=ol;g.lineWidth=3.6;seg(g,lx,-13,lx+sw,-2-lift);g.strokeStyle='#f0a030';g.lineWidth=2.2;seg(g,lx,-13,lx+sw,-2-lift);g.strokeStyle='#e08a20';g.lineWidth=1.4;const fx=lx+sw,fy=-1.5-lift;seg(g,fx,fy,fx+4,fy+.5);seg(g,fx,fy,fx-2.5,fy+1);seg(g,fx,fy,fx+1.5,fy+1.5);}
  g.fillStyle='#a8793a';rr(g,-20,-15.5,40,3,1);g.fill();g.strokeStyle=ol;g.lineWidth=1.2;g.stroke();
  g.fillStyle=gr('#e8c47a','#b98a44',-27,-15);g.fillRect(-17,-27,34,11.5);g.strokeStyle=ol;g.lineWidth=1.3;g.strokeRect(-17,-27,34,11.5);
  g.strokeStyle='rgba(90,60,20,.45)';g.lineWidth=.8;for(let x=-15;x<17;x+=3)seg(g,x,-26.5,x,-16);
  g.fillStyle='#3a2a1a';g.fillRect(4,-25,8,6);g.strokeStyle='#8a6030';g.lineWidth=1;g.strokeRect(4,-25,8,6);seg(g,8,-25,8,-19);g.fillStyle='#6a4a26';g.fillRect(-12,-24.5,6,8.5);
  g.fillStyle=gr('#e9c868','#b88a30',-38,-26);g.beginPath();g.moveTo(-24,-25.5);g.lineTo(24,-25.5);g.lineTo(14,-37);g.lineTo(-14,-37);g.closePath();g.fill();g.strokeStyle=ol;g.lineWidth=1.4;g.stroke();
  g.strokeStyle='rgba(120,80,20,.5)';g.lineWidth=.8;for(let x=-20;x<=20;x+=3.5)seg(g,x,-26,x*.6,-36.5);
  g.fillStyle=c1;rr(g,-15,-38.5,30,2.6,1.2);g.fill();g.strokeStyle=ol;g.lineWidth=1;g.stroke();
  plate(-17,-23,9,6,STEEL,1);rivets(-15.5,-9.5,-20,3);plate(13,-27,4,11,STEEL,1);
  for(const[x,y2]of[[-19,-17.6],[-14.5,-17.6],[15,-17.6]]){g.fillStyle=gr('#d8c48a','#9a8650',y2-2.5,y2+1);g.beginPath();g.ellipse(x,y2,3,1.9,0,0,7);g.fill();g.strokeStyle=ol;g.lineWidth=.8;g.stroke();}
  for(const[lx,ph]of[[-8,0],[8,Math.PI]]){const sw=Math.sin(wk*1.7+ph)*3;plate(lx+sw*.45-2.4,-11,4.8,4,STEEL,1.2);}
 }

 // 3D lighting pass
 const sp=.25+.12*Math.sin(now/700+o.x);g.fillStyle='rgba(255,255,255,'+sp+')';
 if(b==='kalabaw'){g.beginPath();g.ellipse(-8,-25.5,8,1.8,-.08,0,7);g.fill();g.beginPath();g.ellipse(22,-24.5,3.2,1.2,.2,0,7);g.fill();g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(0,-9.5,18,2.6,0,0,7);g.fill();}
 else if(b==='jeep'){g.fillRect(-24,-30.4,36,1.1);g.beginPath();g.ellipse(-6,-19.6,14,1.1,0,0,7);g.fill();g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-26,-11.5,46,2);}
 else if(b==='tarsier'){g.beginPath();g.ellipse(-6,-24,5,2.6,-.5,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.4;g.beginPath();g.arc(0,-16,12.2,-.9,.5);g.stroke();g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(0,-5,9,2,0,0,7);g.fill();}
 else if(b==='palayok'){g.beginPath();g.ellipse(-11,-12,3,6,.5,0,7);g.fill();g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(4,-6,15,2.4,0,0,7);g.fill();}
 else if(b==='kubo'){g.beginPath();g.moveTo(-14,-36.5);g.lineTo(-6,-36.5);g.lineTo(-17,-26);g.lineTo(-22,-26);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-17,-18,34,2.4);}
}
function drawTank(g,o){
 const kz=(o.sz||S/1.25)*(o.bs||1),ph=performance.now()/430+o.x*.13,sq=o.alive?Math.sin(ph):0,hov=o.alive&&o.T.body==='tarsier'?Math.sin(ph*.8)*1.6:0;
 const jit=o.alive?Math.sin(performance.now()/38+o.x)*.22:0;g.save();g.translate(o.x,o.y-hov+jit);g.scale(kz*(1-sq*.018)*(o.tsx||1),kz*(1+sq*.03));g.translate(-o.x,-o.y);
 drawTank0(g,o);g.restore();
}
function drawSprTank(g,o){
 const T=o.T,al=o.alive,d=o.dir,now=performance.now(),[sx,sy,sw,sh]=T.spr,k=.46;
 g.drawImage(shadowSpr,o.x-40,o.y-6,80,14);
 g.save();g.translate(o.x,o.y);g.rotate(o.tilt);g.scale(d,1);
 const rb=al?Math.abs(Math.sin(now/110+o.x))*.6:0;g.translate(-(o.rc||0)*.5,-rb);
 if(al&&o.pil==='ace'&&T.seat2&&PILOT.complete&&PILOT.naturalWidth){const pw=54,ph=pw*PILOT.naturalHeight/PILOT.naturalWidth,f=T.seat2[2]||1,bx=(T.seat2[0]-.5)*sw*k,by=-sh*k+3+T.seat2[1]*k+13,hb=o.flash>0?Math.sin(now/30)*1.5:Math.sin(now/260+o.x)*.6;g.save();g.translate(bx+hb,by);g.scale(f,1);g.drawImage(PILOT,-pw*.5,-ph,pw,ph);g.restore();}
 if(SPRI.complete&&SPRI.naturalWidth)g.drawImage(al?SPRI:SPRD,sx,sy,sw,sh,-sw*k/2,-sh*k+3,sw*k,sh*k);
 else{g.fillStyle=T.c1;rr(g,-30,-34,60,34,8);g.fill();}
 g.restore();
 if(false&&al&&o.drv&&T.seat2){const lx=((T.seat2[0]-.5)*sw*k-(o.rc||0)*.5)*d,ly=-sh*k+3+T.seat2[1]*k-rb,ct=Math.cos(o.tilt),st=Math.sin(o.tilt);drawDriver(g,o.x+ct*lx-st*ly,o.y+st*lx+ct*ly,d,drvOf(o.drv),false,'#1b1424',{sc:o.dsc||1.15,wave:o.wave,t:now,hurt:o.flash>0});}
 if(o.flash>0){g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(.9,o.flash*2.2);g.drawImage(glowW,o.x-40,o.y-56,80,80);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
}
function drawMystery(g,x,y,sc){const now=performance.now();g.save();g.translate(x,y);g.scale(sc,sc);const bb=Math.sin(now/300)*2;
 g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,0,30,5,0,0,7);g.fill();
 const gr2=g.createLinearGradient(0,-58,0,-6);gr2.addColorStop(0,'#b07aff');gr2.addColorStop(1,'#4a2390');g.fillStyle=gr2;rr(g,-26,-58+bb,52,50,10);g.fill();g.strokeStyle='#ffd34d';g.lineWidth=3;g.stroke();
 g.fillStyle='#ffd34d';g.font="40px 'Lilita One',Impact,sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText('?',0,-32+bb);g.restore();}
function drawTank0(g,o){
 if(o.T.spr){drawSprTank(g,o);return;}
 const S=1.25,pivot=o=>[o.x+22*S*Math.sin(o.tilt),o.y-22*S*Math.cos(o.tilt)];
 const T=o.T,al=o.alive,K=skinOf(o.sk),P=K.c1?K:T,c1=al?P.c1:'#62626e',c2=al?P.c2:'#3a3a44',c3=al?P.c3:'#2e2e36',c4=al?P.c4:'#8a8a94',ol='#1b1424',now=performance.now(),d=o.dir,pat=al?K.pat:null;
 const bar1=al&&K.bar?K.bar:'#8a91a8',bar2=al&&K.bar?c2:'#5a6077';
 const[px,py]=pivot(o);
 g.drawImage(shadowSpr,o.x-37,o.y-6,74,14);
 const ax=px-d*10*S,ay=py-3,tx2=ax-d*4,ty2=ay-28,wv=Math.sin(now/150+o.x)*3;
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=ol;g.lineWidth=1.8;seg(g,ax,ay,tx2,ty2);g.fillStyle=ol;circ(g,tx2,ty2,1.8);
 g.fillStyle=al&&K.flag?K.flag:c1;g.beginPath();g.moveTo(tx2,ty2+1);g.quadraticCurveTo(tx2-d*9,ty2+wv,tx2-d*17,ty2+4+wv);g.lineTo(tx2,ty2+10);g.closePath();g.fill();g.lineWidth=1.3;g.stroke();
 const r=o.ang*Math.PI/180,ux=Math.cos(r)*d,uy=-Math.sin(r),L=30*S-(o.rc||0),ex=px+ux*L,ey=py+uy*L;
 g.strokeStyle=ol;g.lineWidth=11;seg(g,px,py,ex,ey);g.strokeStyle=bar1;g.lineWidth=7;seg(g,px,py,ex,ey);
 g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;seg(g,px+uy*1.7,py-Math.abs(ux)*1.7,ex+uy*1.7,ey-Math.abs(ux)*1.7);
 if(al&&K.pat==='neon'){g.save();g.shadowColor=c3;g.shadowBlur=SBK*10;g.strokeStyle=c3;g.lineWidth=1.6;seg(g,px,py,ex,ey);g.restore();}
 for(const f of[.45,.72]){const bx=px+ux*L*f,by=py+uy*L*f;g.strokeStyle=ol;g.lineWidth=10;seg(g,bx-ux*1.8,by-uy*1.8,bx+ux*1.8,by+uy*1.8);g.strokeStyle=bar2;g.lineWidth=8;seg(g,bx-ux*1.2,by-uy*1.2,bx+ux*1.2,by+uy*1.2);}
 g.save();g.translate(ex,ey);g.rotate(Math.atan2(uy,ux));g.fillStyle=ol;rr(g,-7,-6,10,12,2.4);g.fill();g.fillStyle=bar2;rr(g,-6,-5,8,10,1.8);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-5.5,-4.5,7,2);g.fillStyle=ol;g.fillRect(-2.6,-5,1.3,10);g.fillRect(.6,-2.2,2.4,4.4);g.restore();
 if(T.body){g.save();g.translate(o.x,o.y);g.rotate(o.tilt);g.scale(S,S);g.scale(d,1);drawBody(g,o,T.body,c1,c2,c3,c4,ol,now,al);g.restore();
  if(al){const ct=Math.cos(o.tilt),st=Math.sin(o.tilt),sxp=o.x-d*3*ct+T.seat*S*st,syp=o.y-d*3*st-T.seat*S*ct;drawDriver(g,sxp-d*(o.rc||0)*.35,syp,d,drvOf(o.drv),K.hat,ol,{sc:o.dsc||1.38,wave:o.wave,t:now,hurt:o.flash>0});}
  if(o.flash>0){g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(.9,o.flash*2.2);g.drawImage(glowW,o.x-40,o.y-56,80,80);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
  return;}
 g.save();g.translate(o.x,o.y);g.rotate(o.tilt);g.scale(S,S);
 const tg=g.createLinearGradient(0,-13,0,0);tg.addColorStop(0,'#4d4e63');tg.addColorStop(.6,'#2a2a37');tg.addColorStop(1,'#15151d');g.fillStyle=tg;rr(g,-25,-13,50,13,6.5);g.fill();g.strokeStyle=ol;g.lineWidth=1.6;g.stroke();
 const off=((o.wh||0)%5+5)%5;g.fillStyle='#5e6078';for(let x=-22+off;x<21;x+=5){rr(g,x,-12.6,3.4,1.7,.8);g.fill();}g.fillStyle='#1f1f29';for(let x=-21-off+5;x<21;x+=5){rr(g,x,-1.7,3.2,1.4,.7);g.fill();}
 const wa=(o.wh||0)/4*d;
 for(const[i,rw]of[[-19.5,4.9],[-9.8,4.2],[0,4.2],[9.8,4.2],[19.5,4.9]]){const wg=g.createRadialGradient(i-1.2,-7.8,.5,i,-6.5,rw);wg.addColorStop(0,'#c4c7d8');wg.addColorStop(1,'#5b5d73');g.fillStyle=wg;circ(g,i,-6.5,rw);g.strokeStyle=ol;g.lineWidth=.9;g.beginPath();g.arc(i,-6.5,rw,0,7);g.stroke();
  g.strokeStyle='#3a3a4a';g.lineWidth=1.1;for(let k=0;k<(rw>4.5?3:2);k++){const a2=wa+k*Math.PI/(rw>4.5?3:2);seg(g,i+Math.cos(a2)*(rw-1),-6.5+Math.sin(a2)*(rw-1),i-Math.cos(a2)*(rw-1),-6.5-Math.sin(a2)*(rw-1));}
  g.fillStyle='#2b2b38';circ(g,i,-6.5,1.6);g.fillStyle='rgba(255,255,255,.6)';circ(g,i-.5,-7,.6);}
 {const sk=g.createLinearGradient(0,-15,0,-8);sk.addColorStop(0,c1);sk.addColorStop(1,c2);g.fillStyle=sk;g.beginPath();g.moveTo(-27,-15);g.lineTo(27,-15);g.lineTo(25.5,-9.5);g.quadraticCurveTo(25,-8.4,23.8,-8.4);g.lineTo(-23.8,-8.4);g.quadraticCurveTo(-25,-8.4,-25.5,-9.5);g.closePath();g.fill();g.strokeStyle=ol;g.lineWidth=1.3;g.stroke();
 g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-26,-14.6,52,1.1);g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=.8;for(const x of[-13,0,13]){g.beginPath();g.moveTo(x,-14.6);g.lineTo(x,-8.8);g.stroke();}
 g.fillStyle='rgba(0,0,0,.45)';for(const x of[-21,-16,-8,-3,5,10,18,22])circ(g,x,-11.6,.7);g.fillStyle='rgba(255,255,255,.4)';for(const x of[-21,-16,-8,-3,5,10,18,22])circ(g,x-.25,-11.9,.3);}
 g.scale(d,1);
 if(T.k==='lawin'){g.fillStyle=c2;g.beginPath();g.moveTo(-14,-22);g.lineTo(-34,-37);g.lineTo(-27,-37);g.lineTo(-6,-23);g.closePath();g.fill();g.strokeStyle=ol;g.lineWidth=1.5;g.stroke();g.fillStyle=c4;g.beginPath();g.moveTo(-16,-24);g.lineTo(-30,-35);g.lineTo(-27,-35);g.lineTo(-12,-24);g.closePath();g.fill();}
 g.fillStyle='#3a3a48';rr(g,-27.5,-21.5,5,3,1.2);g.fill();g.strokeStyle=ol;g.lineWidth=.9;g.stroke();g.fillStyle='#16161d';circ(g,-27.3,-20,1);
 const hg=g.createLinearGradient(0,-25,0,-11);hg.addColorStop(0,c4);hg.addColorStop(.28,c1);hg.addColorStop(1,c2);g.fillStyle=hg;
 hullPath(g);g.fill();
 g.save();hullPath(g);g.clip();
 if(pat)skinPat(g,pat,c3,c4,now);
 g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-26,-15.2,52,4);g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(-16,-24);g.lineTo(15,-24);g.lineTo(17,-22);g.lineTo(-18,-22);g.closePath();g.fill();
 g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=.8;seg(g,8,-23.5,11.5,-16.5);seg(g,-10,-23.5,-13,-16.5);
 g.restore();
 hullPath(g);g.strokeStyle=pat==='neon'?c3:ol;g.lineWidth=1.8;if(pat==='neon'){g.save();g.shadowColor=c3;g.shadowBlur=SBK*8;g.stroke();g.restore();}else g.stroke();
 g.fillStyle=c3;g.fillRect(-23,-16.6,46,2.4);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-23,-16.6,46,.7);
 g.fillStyle='rgba(0,0,0,.4)';for(const x of[-18,-12,-6,0,6,12,18])circ(g,x,-15.4,.75);
 const hl=al?(.75+.25*Math.sin(now/300)):0;g.fillStyle=al?'#fff4b8':'#666';g.beginPath();g.ellipse(21.4,-15.4,1.9,1.5,0,0,7);g.fill();g.strokeStyle=ol;g.lineWidth=.8;g.stroke();
 if(al){g.fillStyle='rgba(255,240,170,'+(.35*hl)+')';g.beginPath();g.moveTo(22.5,-15.4);g.lineTo(34,-19);g.lineTo(34,-11.5);g.closePath();g.fill();}
 if(T.k==='kidlat'){g.fillStyle=al?'#fff6c4':'#999';g.beginPath();g.moveTo(3,-23.5);g.lineTo(-4,-18.6);g.lineTo(0,-18.6);g.lineTo(-3,-13);g.lineTo(6,-19.4);g.lineTo(2,-19.4);g.lineTo(5,-23.5);g.closePath();g.fill();g.strokeStyle=ol;g.lineWidth=.8;g.stroke();}
 if(T.k==='bato'){g.fillStyle=c2;g.strokeStyle=ol;g.lineWidth=1.1;for(const x of[-19,-7]){rr(g,x,-22.5,10,5.5,1.8);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+1,-22,8,1);g.fillStyle=c2;}g.fillStyle='#d9dbe6';for(const[a,b]of[[-13,-11.5],[-19,-16.5]]){g.beginPath();g.moveTo(22.5,a);g.lineTo(29,a+1.5);g.lineTo(22,b+3);g.closePath();g.fill();g.stroke();}}
 g.restore();
 g.fillStyle=ol;g.beginPath();g.ellipse(px,py+2.6,16.5,3.2,0,0,7);g.fill();g.fillStyle=c3;g.beginPath();g.ellipse(px,py+2,15.2,2.2,0,0,7);g.fill();
 const tp=()=>{g.beginPath();g.moveTo(px-d*15.5,py+2.2);g.lineTo(px-d*14,py-5.5);g.quadraticCurveTo(px-d*12.5,py-11.2,px-d*6.5,py-11.8);g.lineTo(px+d*6,py-11.8);g.quadraticCurveTo(px+d*12,py-11.2,px+d*14.5,py-6);g.lineTo(px+d*16.5,py+2.2);g.closePath();};
 const dg=g.createLinearGradient(0,py-12,0,py+2);dg.addColorStop(0,c4);dg.addColorStop(.3,c1);dg.addColorStop(1,c2);g.fillStyle=dg;tp();g.fill();
 g.save();tp();g.clip();if(pat){g.save();g.translate(px,py+13);skinPat(g,pat,c3,c4,now);g.restore();}g.fillStyle='rgba(0,0,0,.22)';g.fillRect(px-20,py-3,40,6);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(px-14,py-11.8,28,2);g.restore();
 tp();g.strokeStyle=pat==='neon'?c3:ol;g.lineWidth=1.8;g.stroke();
 g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=.9;g.beginPath();g.moveTo(px-d*13.6,py-4);g.lineTo(px+d*15.2,py-4);g.stroke();
 g.fillStyle='rgba(0,0,0,.45)';for(const k of[-10,-4,4,10])circ(g,px+d*k,py-1,.75);
 g.fillStyle='#3a3a48';rr(g,px-d*13-(d<0?7:0),py-14.5,7,3,1);g.fill();g.strokeStyle=ol;g.lineWidth=.8;g.stroke();g.strokeStyle='#2a2a36';g.lineWidth=1.6;seg(g,px-d*10,py-13,px-d*3,py-16);
 {const ba=Math.atan2(uy,ux);g.save();g.translate(px,py);g.rotate(ba);const mg=g.createLinearGradient(0,-6,0,6);mg.addColorStop(0,c4);mg.addColorStop(.4,c1);mg.addColorStop(1,c2);g.fillStyle=mg;rr(g,-3,-6,14,12,3.5);g.fill();g.strokeStyle=ol;g.lineWidth=1.5;g.stroke();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(8,-6,1.4,12);g.restore();}
 if(pat==='neon'){g.save();g.shadowColor=c3;g.shadowBlur=SBK*10;g.strokeStyle=c3;g.lineWidth=1.4;tp();g.stroke();g.restore();}
 if(al)drawDriver(g,px-d*2-d*(o.rc||0)*.35,py-10.5,d,drvOf(o.drv),K.hat,ol,{sc:o.dsc||1.38,wave:o.wave,t:now,hurt:o.flash>0});
 if(pat==='gold'){for(let i=0;i<3;i++){const ph=(now/700+i*.37)%1;if(ph<.35){const a=Math.sin(ph/.35*Math.PI),sx=o.x+[-18,6,22][i]*d,sy=o.y-[22,34,18][i];g.fillStyle='rgba(255,255,240,'+a+')';g.beginPath();g.moveTo(sx,sy-5*a);g.lineTo(sx+1.3,sy-1.3);g.lineTo(sx+5*a,sy);g.lineTo(sx+1.3,sy+1.3);g.lineTo(sx,sy+5*a);g.lineTo(sx-1.3,sy+1.3);g.lineTo(sx-5*a,sy);g.lineTo(sx-1.3,sy-1.3);g.closePath();g.fill();}}}
 if(o.flash>0){g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(.9,o.flash*2.2);g.drawImage(glowW,o.x-40,o.y-56,80,80);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
}
function setW(sx,sy){c.setTransform(dpr*sc,0,0,dpr*sc,dpr*(ox+sx*sc),dpr*(oy+sy*sc));}
let vig=null,vigK='',seaG=null,lastX=null;
function draw(){
 const now=performance.now();
 c.setTransform(1,0,0,1,0,0);{const bz=1+Math.min(.15,Math.max(0,cam.z-1)*.06),bw=cv.width*bz,bh=cv.height*bz,mx=(bw-cv.width)/2,my=(bh-cv.height)/2,px=clamp(-(cam.x-W/2)*sc*dpr*.3,-mx,mx),py=clamp(-(cam.y-H/2)*sc*dpr*.08,-my,my);c.drawImage(bc,-mx+px,-my+py,bw,bh);}
 camXf(.5,0,0);
 for(const[x,y,s]of clouds){c.globalAlpha=TH.cl;c.drawImage(cloudSpr,x-130*s,y-60*s,260*s,120*s);}c.globalAlpha=1;
 c.strokeStyle='#3a2850';c.lineWidth=1.6;c.lineCap='round';for(const b of birds){const f=Math.sin(b.ph)*4*b.s,w=8*b.s;c.beginPath();c.moveTo(b.x-w,b.y+f);c.quadraticCurveTo(b.x-w*.4,b.y-2,b.x,b.y);c.quadraticCurveTo(b.x+w*.4,b.y-2,b.x+w,b.y+f);c.stroke();}
 let sx=0,sy=0;if(shake>.3){sx=rnd(-shake,shake);sy=rnd(-shake,shake);}
 const X=camXf(1,sx*sc*cam.z,sy*sc*cam.z);lastX=X;
 const L=-X.tx/X.k-40,R=(vw-X.tx)/X.k+40;
 if(!seaG){seaG=c.createLinearGradient(0,SEA,0,TB+200);seaG.addColorStop(0,TH.sea[0]);seaG.addColorStop(.3,TH.sea[1]);seaG.addColorStop(1,TH.sea[2]);}c.fillStyle=seaG;c.fillRect(L,SEA,R-L,Math.max(TB+400,(vh-X.ty)/X.k+40));
 c.fillStyle='rgba(255,220,150,.35)';for(let i=0;i<6;i++){const w=60-i*7+Math.sin(now/400+i)*8;c.fillRect(W*.68-w/2,SEA+6+i*9,w,2.2);}
 for(let k=0;k<3;k++){c.strokeStyle='rgba(255,255,255,'+(.45-k*.12)+')';c.lineWidth=2-k*.4;c.beginPath();for(let x=L;x<=R;x+=14){const y=SEA+2+k*12+Math.sin(x*.035+now/(500+k*200)+k)*2.5;x===L?c.moveTo(x,y):c.lineTo(x,y);}c.stroke();}
 c.drawImage(tc,0,0,W,TB);
 if(Math.abs(wind)>1&&state!=='menu'){c.strokeStyle='rgba(255,255,255,'+Math.min(.35,Math.abs(wind)*.035)+')';c.lineWidth=1.4;const ln=14+Math.abs(wind)*4;for(const s of streaks)seg(c,s[0],s[1],s[0]-Math.sign(wind)*ln*s[2],s[1]);}
 drawItems(now);
 for(const t of tanks){if(t.sunk)continue;drawTank(c,t);
  if(t.shield>0&&t.alive){const pr=.6+.25*Math.sin(now/180);c.globalCompositeOperation='lighter';c.globalAlpha=pr*.5;c.drawImage(glowB,t.x-52,t.y-TC-52,104,104);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.strokeStyle='rgba(127,208,255,'+pr+')';c.lineWidth=2.5;c.beginPath();c.arc(t.x,t.y-TC,40,0,7);c.stroke();}
  if(t.multi&&t.alive){c.globalCompositeOperation='lighter';c.globalAlpha=.35+.2*Math.sin(now/150);c.drawImage(glowF,t.x-44,tcy(t)-44,88,88);c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  if(t.big&&t.alive){c.strokeStyle='rgba(201,162,255,'+(.55+.3*Math.sin(now/170))+')';c.lineWidth=3;c.beginPath();c.arc(t.x,tcy(t),44*(t.bs||1),0,7);c.stroke();}
  if(t.dmgUp&&t.alive){c.globalCompositeOperation='lighter';c.globalAlpha=.4+.2*Math.sin(now/150);c.drawImage(glowF,t.x-40,t.y-TC-44,80,80);c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  if(t.alive){const w=64,yb=t.y-112*(t.bs||1);c.fillStyle='rgba(10,14,30,.75)';rr(c,t.x-w/2-2,yb,w+4,11,5.5);c.fill();c.fillStyle=t.hp/t.max<.3?'#ff5a45':'#6dff5a';if(t.hp>0){rr(c,t.x-w/2,yb+2,Math.max(6,w*t.hp/t.max),7,3.5);c.fill();}
   c.font="20px 'Lilita One',Impact,sans-serif";c.textAlign='center';c.lineWidth=5;c.strokeStyle='rgba(20,10,30,.8)';c.strokeText(t.label,t.x,yb-5);c.fillStyle='#fff';c.fillText(t.label,t.x,yb-5);}}
 if(state==='aim'){const t=tanks[cur];const b=Math.sin(now/180)*4;c.fillStyle='#ffd34d';c.strokeStyle='#7a4a00';c.lineWidth=2;c.beginPath();const bb=(t.bs||1);c.moveTo(t.x-13,t.y-158*bb+b);c.lineTo(t.x+13,t.y-158*bb+b);c.lineTo(t.x,t.y-142*bb+b);c.closePath();c.fill();c.stroke();
  if(!t.cpu){const r=t.ang*Math.PI/180,ux=Math.cos(r)*t.dir,uy=-Math.sin(r),[px,py]=pivot(t);for(let i=0;i<8;i++){c.fillStyle='rgba(255,255,255,'+(.95-i*.1)+')';circ(c,px+ux*(50+i*13),py+uy*(50+i*13),3-i*.25);}}}
 for(const p of parts){c.globalAlpha=Math.max(0,Math.min(1,p.l));
  if(p.t==='smoke'){c.fillStyle='rgba(75,62,80,'+(.55*p.l)+')';circ(c,p.x,p.y,p.r);}
  else if(p.t==='deb'){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle='#5a3418';c.fillRect(-p.r,-p.r*.7,p.r*2,p.r*1.4);c.fillStyle='#8a5a30';c.fillRect(-p.r,-p.r*.7,p.r*2,p.r*.5);c.restore();}
  else if(p.t==='drop'){c.fillStyle='#d6eeff';circ(c,p.x,p.y,p.r);}
  else if(p.t==='ring2'){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3*p.l;c.beginPath();c.ellipse(p.x,p.y,p.r*(2-p.l),p.r*(2-p.l)*.25,0,0,7);c.stroke();}}
 c.globalAlpha=1;
 for(const s of shots){const gl=glows[s.w],big=s.w===2;c.globalCompositeOperation='lighter';
  for(let i=0;i<s.tr.length;i+=(MOB?4:2)){const k=i/s.tr.length,z=(big?26:16)*k;c.globalAlpha=k*.7;c.drawImage(gl,s.tr[i]-z/2,s.tr[i+1]-z/2,z,z);}
  c.globalAlpha=1;const z=big?70+Math.sin(now/60)*10:40;c.drawImage(gl,s.x-z/2,s.y-z/2,z,z);c.globalCompositeOperation='source-over';
  const a=Math.atan2(s.vy,s.vx);c.save();c.translate(s.x,s.y);c.rotate(a);c.fillStyle='#2a2233';c.beginPath();c.ellipse(0,0,big?8:6,big?5:4,0,0,7);c.fill();c.fillStyle=WPN[s.w].col;c.beginPath();c.ellipse(-1,-1.2,big?4:3,1.4,0,0,7);c.fill();c.restore();}
 c.globalCompositeOperation='lighter';
 for(const p of parts){c.globalAlpha=Math.max(0,Math.min(1,p.l));
  if(p.t==='spark'){const z=p.r*5*p.l+2;c.drawImage(p.c>=0?glows[p.c]:glowF,p.x-z/2,p.y-z/2,z,z);}
  else if(p.t==='muz'){const z=p.r*3*(1.4-p.l*.4);c.drawImage(glowW,p.x-z/2,p.y-z/2,z,z);}
  else if(p.t==='fire'){const rad=p.r*(1.5-p.l*.5)*2;c.drawImage(glowF,p.x-rad/2,p.y-rad/2,rad,rad);const r2=rad*.55;c.drawImage(glowW,p.x-r2/2,p.y-r2/2,r2,r2);}
  else if(p.t==='ring'){c.strokeStyle='rgba(255,236,190,'+p.l*.8+')';c.lineWidth=7*p.l;c.beginPath();c.arc(p.x,p.y,p.r*(2.2-p.l*1.2),0,7);c.stroke();}}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 c.textAlign='center';c.lineJoin='round';
 for(const s of texts){c.globalAlpha=Math.max(0,Math.min(1,s.l*1.5));c.font=(s.big?'38px':'26px')+" 'Lilita One',Impact,sans-serif";c.lineWidth=7;c.strokeStyle='rgba(40,12,20,.9)';c.strokeText(s.s,s.x,s.y);c.fillStyle=s.col;c.fillText(s.s,s.x,s.y);}
 c.globalAlpha=1;
 c.setTransform(dpr,0,0,dpr,0,0);
 const vk=vw+'x'+vh;if(vk!==vigK){vigK=vk;vig=c.createRadialGradient(vw/2,vh*.45,Math.min(vw,vh)*.35,vw/2,vh*.5,Math.max(vw,vh)*.75);vig.addColorStop(0,'rgba(20,8,40,0)');vig.addColorStop(1,'rgba(20,8,40,.38)');}
 if(!MOB){c.fillStyle=vig;c.fillRect(0,0,vw,vh);}
 if(flashA>.02){c.fillStyle='rgba(255,245,220,'+flashA+')';c.fillRect(0,0,vw,vh);}
}

const _hc={};
function sT(id,v){v=String(v);if(_hc[id]!==v){_hc[id]=v;$(id).textContent=v;}}
function sS(id,pr,v){const k=id+'|'+pr;if(_hc[k]!==v){_hc[k]=v;$(id).style[pr]=v;}}
function sC(id,cl,on){const k=id+'.'+cl;if(_hc[k]!==on){_hc[k]=on;$(id).classList.toggle(cl,on);}}
function updHUD(){
 if(state==='menu'||!tanks.length)return;
 for(let i=0;i<4;i++){const h=!tanks[i];if(_hc['hid'+i]!==h){_hc['hid'+i]=h;$('pc'+i).hidden=h;}}
 if(state==='tele'&&lastX){$('tele').querySelectorAll('.tp').forEach(b=>{const x=teleC[+b.dataset.i],y=topSurf(x);b.style.transform='translate('+(lastX.tx+x*lastX.k).toFixed(1)+'px,'+(lastX.ty+y*lastX.k).toFixed(1)+'px)';});}
 tanks.forEach((t,i)=>{const bk=(t.multi?'m':'')+(t.big?'b':'');if($('bf'+i).dataset.k!==bk){$('bf'+i).dataset.k=bk;$('bf'+i).innerHTML=(t.multi?'<span class="d">MULTI SHOT</span>':'')+(t.big?'<span class="g">GIANT</span>':'');}
  sC('pc'+i,'dead',!t.alive);sT('n'+i,t.label===t.T.name?t.label:t.label+' · '+t.T.name);sT('hv'+i,t.hp);sS('h'+i,'width',(100*t.hp/t.max).toFixed(1)+'%');sC('h'+i,'low',t.hp/t.max<.3);sC('pc'+i,'on',i===cur&&state==='aim');});
 const t=tanks[cur];
 sT('wv',Math.abs(wind));sS('warr','transform','scaleX('+(wind<0?-1:1)+')');sS('warr','opacity',wind===0?'.3':'1');
 const ms=Math.max(0,Math.ceil(matchT));sT('clk',Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0'));sC('clk','hurry',ms<=15);
 const tm=Math.max(0,Math.ceil(timer));sT('tm',tm);sC('tm','hurry',tm<=5&&state==='aim');
 const ar=Math.round(t.ang);if(_hc.ang!==ar+'|'+t.dir){_hc.ang=ar+'|'+t.dir;sT('av',ar+'°');drawJline();}
 sS('fu','width',(100*t.fuel/t.T.fuel).toFixed(1)+'%');
 sS('pf','width',power.toFixed(1)+'%');sS('pl','left','calc('+t.last.toFixed(1)+'% - 1px)');sT('pwl','Power '+Math.round(power)+' · last shot: '+Math.round(t.last));
 sC('bt','wait',state!=='aim'||t.cpu);
 const ssb=$('ssb');if(_hc.ss!==t.ss){_hc.ss=t.ss;ssb.disabled=t.ss>0;ssb.querySelector('small').textContent=t.ss>0?t.ss+(t.ss>1?' turns':' turn'):'Super';}
}
function updWpn(){document.querySelectorAll('.wb').forEach(b=>b.classList.toggle('on',+b.dataset.w===weapon));}
function setWpn(w){if(state!=='aim'||tanks[cur].cpu||charging)return;if(w===2&&tanks[cur].ss>0)return;weapon=w;updWpn();}
function setFireBtn(v){$('fire').classList.toggle('dn',v);}
function startCharge(){if(state!=='aim'||tanks[cur].cpu||charging)return;charging=true;power=0;setFireBtn(true);sfx('tick');}
function release(){setFireBtn(false);if(charging&&state==='aim'&&!tanks[cur].cpu)fire();}

let ac=null,muted=false,nb=null;
function sfx(k,r){
 if(muted)return;
 try{
  if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate*.8,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const t=ac.currentTime,g=ac.createGain();g.connect(ac.destination);
  if(k==='fire'){const o=ac.createOscillator();o.type='square';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(45,t+.22);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);o.connect(g);o.start(t);o.stop(t+.3);}
  else if(k==='tick'){const o=ac.createOscillator();o.frequency.value=660;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.08);o.connect(g);o.start(t);o.stop(t+.1);}
  else{const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=nb;f.type=k==='splash'?'highpass':'lowpass';f.frequency.setValueAtTime(k==='splash'?1200:900,t);f.frequency.exponentialRampToValueAtTime(k==='splash'?400:90,t+.6);s.connect(f);f.connect(g);const v=k==='splash'?.2:Math.min(.7,.25+(r||30)/120);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);s.start(t);s.stop(t+.75);}
 }catch(e){}
}

function startGame(){
 TH=THEMES[Math.floor(Math.random()*THEMES.length)];dirt=dirtFor(TH.dirt);dirtPat=null;seaG=null;
 genTerrain();
 const zones=[[.045,.14],[.86,.955],[.3,.42],[.58,.7]].map(([a,b])=>[a*W,b*W]),xs=zones.map(([a,b])=>{for(let k=0;k<30;k++){const x=Math.round(rnd(a,b));if(!towers.some(T=>x>T.x0-50&&x<T.x1+50)&&top[x]<H)return x;}return Math.round((a+b)/2);});
 xs.forEach(x=>flat(x));renderTerrain();
 const humans=mode==='2p'?2:1;const slot=[0,1,2,3].sort(()=>Math.random()-.5),used=drivers.slice(0,humans);const rndDrv=()=>{let f=DRIVERS.filter(D=>!used.includes(D.id));if(!f.length)f=DRIVERS;const D=f[Math.floor(Math.random()*f.length)];used.push(D.id);return D.id;};
 tanks=[];
 const usedT=[];const pickT=v=>{let k=v;if(k<0){const f=TYPES.map((_,j)=>j).filter(j=>!usedT.includes(j));k=f[Math.floor(Math.random()*f.length)];}usedT.push(k);return k;};
 for(let i=0;i<humans;i++)if(picks[i]>=0)usedT.push(picks[i]);
 for(let i=0;i<4;i++){const x=xs[slot[i]];if(i<humans){const k=pickT(picks[i]);tanks.push(mkTank(i,k,false,x,skins[i],drivers[i],mode==='2p'?'P'+(i+1):'You'));}else{const k=pickT(-1);tanks.push(mkTank(i,k,true,x,'classic',rndDrv(),TYPES[k].name));}}
 tanks.forEach(t=>{const near=plats.filter(P=>Math.abs((P.x0+P.x1)/2-t.x)<260);if(near.length&&Math.random()<.4){const P=near[Math.floor(Math.random()*near.length)],x=Math.round((P.x0+P.x1)/2);if(!tanks.some(o=>o!==t&&Math.abs(o.x-x)<80)){t.x=x;t.y=FT[x];}}t.dir=t.x<W/2?1:-1;});
 shots=[];parts=[];texts=[];items=[];turnNo=0;winner=null;matchT=120;endWhy='';revealed=false;cur=Math.floor(Math.random()*4);
 {const el=$('peso');if(el)el.textContent='₱0';}$('menu').hidden=true;$('end').hidden=true;$('pick').hidden=true;$('tele').hidden=true;teleFor=null;pendingPick=null;pickFor=null;$('hud').hidden=false;startIntro();
}
let introT=0,introC=[];
const ICOL=['#ffd34d','#ff6a5a','#4fc3ff','#7be06a'];
function startIntro(){state='intro';introT=3.4;const row=$('irow');
 row.innerHTML=tanks.map((t,i)=>'<div class="ipl" style="--c:'+ICOL[i]+';animation-delay:'+(i*.12)+'s"><canvas width="400" height="300"></canvas><b>'+t.label+'</b><small>'+(t.label===t.T.name?t.T.info:t.T.name)+'</small><span class="tag">'+(t.cpu?'CPU':'PLAYER')+'</span></div>').join('');
 introC=[...row.querySelectorAll('canvas')].map((cn,i)=>({g:cn.getContext('2d'),t:tanks[i]}));$('icd').textContent='3';$('intro').hidden=false;fitMenus();}
function drawIntro(){const now=performance.now();for(const{g,t}of introC){g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,200,150);const sp=g.createRadialGradient(100,40,5,100,110,110);sp.addColorStop(0,'rgba(255,240,190,.25)');sp.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=sp;g.fillRect(0,0,200,150);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(100,128,60,8,0,0,7);g.fill();const c=Math.cos(now/1600+t.i*1.3);drawTank(g,{T:t.T,pil:t.pil,sk:t.sk,drv:t.drv,x:100,y:128,dir:t.cpu?-1:1,tsx:1,ang:30+Math.sin(now/600+t.i)*10,tilt:0,alive:true,flash:0,wh:now/50,rc:0,sz:1.6,wave:true});}}
function endIntro(){if(state!=='intro')return;$('intro').hidden=true;startTurn();}
$('intro').addEventListener('pointerdown',endIntro);
function toMenu(){$('intro').hidden=true;TH=THEMES[0];dirt=dirtFor(TH.dirt);dirtPat=null;seaG=null;state='menu';$('end').hidden=true;$('hud').hidden=true;$('menu').hidden=false;demo();fitMenus();}
function demo(){genTerrain();flat(260);flat(W-260);renderTerrain();tanks=[mkTank(0,Math.max(0,picks[0]),false,260,skins[0],drivers[0]),mkTank(1,4,true,W-260,'classic','jun')];items=[];tanks[0].ang=38;tanks[1].ang=50;shots=[];parts=[];texts=[];}

function fitCard(el){if(!el||el.offsetParent===null&&el.closest('.ov').hidden)return;el.style.transform='none';const W2=vw-16,H2=vh-16,w=el.offsetWidth,h=el.offsetHeight;const k=Math.min(1,W2/w,H2/h);el.style.transform='scale('+k.toFixed(3)+')';}
function fitMenus(){document.documentElement.classList.toggle('land',vw>vh*1.15);document.querySelectorAll('.ov:not([hidden]) .card').forEach(fitCard);}
let PREV=[[],[]],mT=0;
const showC=document.getElementById('show'),showG=showC.getContext('2d');
function drawShow(){const g=showG,now=performance.now();g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,320,150);
const cx=190,fy=136,sx=1+Math.sin(now/700)*.03,dir=1;
 const sp=g.createRadialGradient(cx,0,5,cx,fy,170);sp.addColorStop(0,'rgba(255,240,190,.35)');sp.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=sp;g.beginPath();g.moveTo(cx-24,0);g.lineTo(cx+24,0);g.lineTo(cx+120,fy+10);g.lineTo(cx-120,fy+10);g.closePath();g.fill();
 const fl=g.createRadialGradient(cx,fy,4,cx,fy,110);fl.addColorStop(0,'rgba(140,170,255,.45)');fl.addColorStop(1,'rgba(140,170,255,0)');g.fillStyle=fl;g.beginPath();g.ellipse(cx,fy,110,16,0,0,7);g.fill();
 g.strokeStyle='rgba(255,211,77,.55)';g.lineWidth=1.5;g.beginPath();g.ellipse(cx,fy,110,12,0,0,7);g.stroke();
 if(picks[0]<0){drawMystery(g,cx,fy,1.9);g.font="16px 'Lilita One',Impact,sans-serif";g.textAlign='left';g.fillStyle='#ffd34d';g.fillText('Mystery',12,22);g.font='11px Nunito,sans-serif';g.fillStyle='#c9d3ec';g.fillText('A random character',12,37);return;}
 const o={T:TYPES[picks[0]],pil:pilot,sk:skins[0],drv:drivers[0],x:cx,y:fy,dir,ang:28,tilt:0,alive:true,flash:0,wh:now/40,rc:0,sz:2,wave:true};
 g.save();g.translate(cx,fy);g.scale(sx,-.32);g.translate(-cx,-fy);g.globalAlpha=.22;drawTank(g,o);g.restore();
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(cx,fy+1,80*sx+12,6,0,0,7);g.fill();
 g.save();g.translate(cx,fy);g.scale(sx,1);g.translate(-cx,-fy);drawTank(g,o);g.restore();
 g.globalCompositeOperation='lighter';for(let k=0;k<10;k++){const ph=((now/2600)+k*.1)%1,px=cx+Math.sin(k*2.3)*95,py=fy-ph*110;g.globalAlpha=Math.sin(ph*Math.PI)*.8;g.drawImage(glowW,px-6,py-6,12,12);}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 g.font="16px 'Lilita One',Impact,sans-serif";g.textAlign='left';g.fillStyle='#ffd34d';g.fillText(TYPES[picks[0]].name,12,22);g.font="11px Nunito,sans-serif";g.fillStyle='#c9d3ec';g.fillText(TYPES[picks[0]].info,12,37);}
function buildPicks(i){
 const box=$('tk'+i);box.innerHTML=TYPES.map((T,k)=>'<button class="tk'+(picks[i]===k?' on':'')+'" data-k="'+k+'"><canvas width="192" height="112"></canvas><b>'+T.name+'</b><small>'+T.info+'</small></button>').join('')+'<button class="tk'+(picks[i]<0?' on':'')+'" data-k="-1"><canvas width="192" height="112"></canvas><b>Mystery</b><small>Random pick</small></button>';updStats();
 PREV[i]=[];box.querySelectorAll('canvas').forEach((cn,k)=>{const g=cn.getContext('2d');const f=()=>{const now=performance.now();g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,96,56);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(48,52,36,4,0,0,7);g.fill();const tc=Math.cos(now/1800+k*1.1);if(k>=TYPES.length){drawMystery(g,48,52,.78);return;}drawTank(g,{T:TYPES[k],pil:pilot,sk:skins[i],drv:drivers[i],x:48,y:52,dir:1,ang:30,tilt:0,alive:true,flash:0,wh:now/60,rc:0,sz:.88});};f();PREV[i].push(f);});
 box.querySelectorAll('.tk').forEach(b=>b.onclick=()=>{picks[i]=+b.dataset.k;sfx('tick');buildPicks(i);if(i===0&&state==='menu'&&tanks[0]&&picks[0]>=0)tanks[0].T=TYPES[picks[0]];});
 {const pt=$('ptab');if(pt&&!pt.innerHTML)pt.innerHTML=prizeTable();}fitMenus();
}
function buildPilot(){const box=$('dr0');box.innerHTML=[['ace','Ace','Female',PILOT.src],['none','No driver','Tank only','']].map(([id,n,sub,src])=>'<button class="dr'+(pilot===id?' on':'')+'" data-p="'+id+'">'+(src?'<img src="'+src+'" alt="">':'<img alt="" style="opacity:0">')+'<span>'+n+'</span><small>'+sub+'</small></button>').join('');box.querySelectorAll('.dr').forEach(b=>b.onclick=()=>{pilot=b.dataset.p;try{localStorage.setItem('gobomp_pilot',pilot);}catch(e){}sfx('tick');buildPicks(0);if(state==='menu'&&tanks[0])tanks[0].pil=pilot;});}
function updStats(){const el=$('stats');if(!el)return;const T=TYPES[picks[0]];const row=(ic,n,v,c)=>'<div class="st"><span>'+ic+' '+n+'</span><i>'+[0,1,2,3,4].map(j=>'<em style="background:'+(T&&j<v?c:'rgba(255,255,255,.08)')+'"></em>').join('')+'</i></div>';el.innerHTML=row('⚔','Attack',T?T.atk:0,'#ffc83d')+row('🛡','Defense',T?T.def:0,'#38c8ff')+row('⚡','Speed',T?T.spd:0,'#6ee05a');}
function buildDrivers(i){
 const box=$('dr'+i);box.innerHTML=DRIVERS.map(D=>'<button class="dr'+(drivers[i]===D.id?' on':'')+'" data-d="'+D.id+'"><canvas width="240" height="270"></canvas><span>'+D.name+'</span><small>'+(D.sex==='M'?'Male':'Female')+'</small></button>').join('');
 box.querySelectorAll('canvas').forEach((cn,n)=>{const g=cn.getContext('2d');const f=()=>{const D=DRIVERS[n],now=performance.now()+n*900;g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,160,180);
 const bgc=g.createRadialGradient(80,60,8,80,95,125);bgc.addColorStop(0,mixc(D.jacket,'#ffffff',.35));bgc.addColorStop(1,mixc(D.jacket,'#0b1230',.78));g.fillStyle=bgc;g.fillRect(0,0,160,180);
 const sp=g.createLinearGradient(0,0,0,170);sp.addColorStop(0,'rgba(255,245,210,.35)');sp.addColorStop(1,'rgba(255,245,210,0)');g.fillStyle=sp;g.beginPath();g.moveTo(62,0);g.lineTo(98,0);g.lineTo(140,165);g.lineTo(20,165);g.closePath();g.fill();
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(80,160,40,7,0,0,7);g.fill();g.strokeStyle='rgba(255,211,77,.45)';g.lineWidth=1.5;g.beginPath();g.ellipse(80,160,46,8.5,0,0,7);g.stroke();
 g.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const ph=((now/2400)+k/6)%1;g.globalAlpha=Math.sin(ph*Math.PI)*.7;g.drawImage(glowW,80+Math.sin(k*2.1)*55-5,160-ph*140-5,10,10);}g.globalAlpha=1;g.globalCompositeOperation='source-over';
 g.save();g.translate(80,158);g.scale(3.9,3.9);g.lineJoin='round';drawDriver(g,0,0,1,D,false,'#1b1424',{wave:drivers[i]===D.id,t:now});g.restore();
 const vg=g.createRadialGradient(80,85,55,80,90,120);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,20,.35)');g.fillStyle=vg;g.fillRect(0,0,160,180);};f();PREV[i].push(f);});
 box.querySelectorAll('.dr').forEach(b=>b.onclick=()=>{drivers[i]=b.dataset.d;try{localStorage.setItem('gobomp_drivers',JSON.stringify(drivers));}catch(e){}buildPicks(i);if(i===0&&state==='menu'&&tanks[0])tanks[0].drv=drivers[0];});
}
function buildSkins(i){
 const box=$('sk'+i);box.innerHTML=SKINS.map(k=>'<button class="sk'+(skins[i]===k.id?' on':'')+'" data-s="'+k.id+'"><canvas width="120" height="68"></canvas><span>'+k.name+'</span></button>').join('');
 box.querySelectorAll('canvas').forEach((cn,n)=>{const g=cn.getContext('2d');g.scale(1.25,1.25);drawTank(g,{T:TYPES[picks[i]],sk:SKINS[n].id,drv:drivers[i],x:44,y:52,dir:1,ang:35,tilt:0,alive:true,flash:0,wh:0,rc:0,sz:.58});});
 box.querySelectorAll('.sk').forEach(b=>b.onclick=()=>{skins[i]=b.dataset.s;try{localStorage.setItem('gobomp_skins',JSON.stringify(skins));}catch(e){}buildPicks(i);if(i===0&&state==='menu'&&tanks[0])tanks[0].sk=skins[0];});
}
document.querySelectorAll('#modes .opt').forEach(b=>b.onclick=()=>{mode=b.dataset.m;document.querySelectorAll('#modes .opt').forEach(x=>x.classList.toggle('on',x===b));$('pk1').hidden=mode!=='2p';$('pkl0').textContent=mode==='2p'?'P1 mobile':'Choose your mobile';fitMenus();});

function goLand(){try{const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;if(rq&&!document.fullscreenElement){const pr=rq.call(el);if(pr&&pr.then)pr.then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>{});}}catch(e){}}
$('go').onclick=()=>{sfx('tick');beginRun();};
$('again').onclick=()=>{closeWin();beginRun();};
$('tomenu').onclick=toMenu;
$('mute').onclick=()=>{muted=!muted;$('mute').textContent='Sound: '+(muted?'off':'on');};
document.querySelectorAll('.wb').forEach(b=>b.onclick=()=>setWpn(+b.dataset.w));
document.querySelectorAll('.rw').forEach(b=>b.onclick=()=>choose(b.dataset.r));

const holdBtn=(id,k)=>{const b=$(id);const on=e=>{e.preventDefault();hold[k]=1;b.classList.add('dn');},off=()=>{hold[k]=0;b.classList.remove('dn');};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);};
const joy=$('joy'),knob=$('knob');let jid=null;
function joyMove(e){const r=joy.getBoundingClientRect(),Rd=r.width/2;const sx=e.clientX-(r.left+Rd),sy=e.clientY-(r.top+Rd);let dx=rotd?sy:sx,dy=rotd?-sx:sy;const m=Math.hypot(dx,dy),lim=Rd*.62;if(m>lim){dx*=lim/m;dy*=lim/m;}knob.style.transform='translate3d('+dx+'px,'+dy+'px,0)';
 if(m<Rd*.12)return;
 const dir=dx>2?1:dx<-2?-1:(jaim?jaim.dir:(tanks[cur]?tanks[cur].dir:1));
 const ang=clamp(Math.atan2(-dy,Math.abs(dx))*180/Math.PI,-90,90);
 if(!jaim||jaim.dir!==dir){try{navigator.vibrate&&navigator.vibrate(8);}catch(x){}}
 jaim={ang,dir};drawJline();}
function drawJline(){const t=tanks[cur];if(!t)return;const a=t.ang*Math.PI/180,L=38;$('jline').setAttribute('x2',50+Math.cos(a)*t.dir*L);$('jline').setAttribute('y2',50-Math.sin(a)*L);}
let jaim=null;
let lastDir='';
joy.addEventListener('pointerdown',e=>{e.preventDefault();jid=e.pointerId;try{joy.setPointerCapture(jid);}catch(x){}joy.classList.add('act');joyMove(e);});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)joyMove(e);});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;joy.classList.remove('act');knob.style.transform='';jaim=null;};
const holdBtn2=(id,k)=>{const b=$(id);const on=e=>{e.preventDefault();hold[k]=1;b.classList.add('dn');},off=()=>{hold[k]=0;b.classList.remove('dn');};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);};
holdBtn2('bl','l');holdBtn2('br','r');
joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
const ptrs=new Map();let pinch0=0,z0=1;
const toLocal=(dx,dy)=>rotd?[dy,-dx]:[dx,dy];
cv.addEventListener('pointerdown',e=>{if(state==='menu'||state==='end')return;try{cv.setPointerCapture(e.pointerId);}catch(x){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!freeCam){freeX=cam.x;freeY=cam.y;}if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);z0=userZ;}});
cv.addEventListener('pointermove',e=>{const p0=ptrs.get(e.pointerId);if(!p0)return;
 if(ptrs.size===1){const[dx,dy]=toLocal(e.clientX-p0.x,e.clientY-p0.y);if(Math.abs(dx)+Math.abs(dy)>0){if(!freeCam){freeX=cam.x;freeY=cam.y;}freeCam=true;dragged=true;freeX-=dx/(sc*cam.z);freeY-=dy/(sc*cam.z);}}
 p0.x=e.clientX;p0.y=e.clientY;
 if(ptrs.size===2&&pinch0>0){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);userZ=clamp(z0*d/pinch0,.6,2.2);focusMine();}});
const pend=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch0=0;};
cv.addEventListener('pointerup',pend);cv.addEventListener('pointercancel',pend);
cv.addEventListener('wheel',e=>{if(state==='menu'||state==='end')return;e.preventDefault();userZ=clamp(userZ*Math.exp(-e.deltaY*.0015),.6,2.2);focusMine();},{passive:false});
function focusMine(){const t=tanks[cur];if(t&&!dragged){freeX=t.x;freeY=t.y-40;}else if(!freeCam){freeX=cam.x;freeY=cam.y;}freeCam=true;}
function zoomBy(f){userZ=clamp(userZ*f,.6,2.2);focusMine();}
$('zin').onclick=()=>zoomBy(1.25);$('zout').onclick=()=>zoomBy(.8);$('zc').onclick=()=>{freeCam=false;dragged=false;userZ=1;};
const fb=$('fire');fb.addEventListener('pointerdown',e=>{e.preventDefault();startCharge();});fb.addEventListener('pointerup',release);fb.addEventListener('pointercancel',release);fb.addEventListener('pointerleave',()=>{if(charging)release();});
addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();
 keys[e.code]=true;
 if(e.code==='Space'&&!e.repeat)startCharge();
 if(state==='pick'){if(e.code==='Digit1')choose('multi');if(e.code==='Digit2')choose('big');if(e.code==='Digit3')choose('tele');return;}
 if(e.code==='Digit1')setWpn(0);if(e.code==='Digit2')setWpn(1);if(e.code==='Digit3')setWpn(2);
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space')release();});
addEventListener('blur',()=>{jaim=null;for(const k in keys)keys[k]=false;for(const k in hold)hold[k]=0;});

// ================= GoBomp promo mechanics — server-driven (cg3 API, GoBetPlay) =================
// The server (app.py, cg3 family) owns the money: deposits and turnover are read live from the
// GoBetPlay DB (test accounts excluded), every battle's amount is drawn server-side from the PRIZES
// env, and entries are accumulated-deposit: every P200 of Success deposits = 1 battle, max 5/day,
// 1x turnover. This client only reveals the drawn AMOUNT on the player's first hit — see payHit().
let CONF={brand:'gobomp',brandLabel:'GoBetPlay',game:'GoBomp',perPlay:200,maxPlays:5,turnover:1,dailyCap:10000,
  depFrom:'12:00',depTo:'23:59',playFrom:'12:00',playUntil:'23:59',
  prizes:[{amt:8.88,p:90},{amt:18.88,p:10}],wagerCats:['all'],linkBase:''};
function hm12(s){const p=String(s||'00:00').split(':').map(Number),h=p[0]||0,m2=p[1]||0,ap=h>=12?'PM':'AM',hh=((h+11)%12)+1;return hh+(m2?':'+String(m2).padStart(2,'0'):'')+' '+ap}
function hours(){return hm12(CONF.depFrom)+'–'+hm12(CONF.depTo)}
const TGMSG=()=>"💣 GOBOMP — GoBetPlay TANK BATTLE!\n\n🕑 Deposit Hours: "+hours()+" · Play until "+hm12(CONF.playUntil||'23:59')+"\n\nHOW TO JOIN\n\n• Every "+php(CONF.perPlay)+" in accumulated deposits = 1 battle (max "+CONF.maxPlays+" per day)\n• Bets on any game count toward the 1× turnover that unlocks each battle\n• Hit an enemy tank to reveal your prize — win up to "+php(GAME_CAP)+"!\n\n🎁 Bonus credited the following day at 1:00 PM.\n\nPlay here: ";
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rawHash=decodeURIComponent(location.hash.slice(1)).toLowerCase();
const pmode=rawHash==='admin'?'admin':/^[a-z0-9]{1,32}-[a-z0-9]{2,8}$/.test(rawHash)?'player':'demo';
const pcode=pmode==='player'?rawHash:'';
let SES=null,pstate=null,busyPlay=false,lastSig='',replayed=false;
async function api(path,opts){const r=await fetch(path,Object.assign({headers:{'Content-Type':'application/json'}},opts||{}));const j=await r.json().catch(()=>({}));return {ok:r.ok,status:r.status,j}}
function postJSON(path,body){return fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{})}
function paidPlays(){return SES&&SES.plays?SES.plays.filter(p=>p.status==='paid'):[]}
function canPlay(){if(pmode!=='player')return true;return !!(SES&&SES.ready)}
function agreed(){return $('agree').checked}
function needAgree(){if(agreed())return false;const l=$('agreeRow');l.classList.remove('nudge');void l.offsetWidth;l.classList.add('nudge');banner('Please tick the T&C box first.');return true}
function sigOf(s){return s?JSON.stringify([s.playsUsed,s.playsTotal,s.ready,s.missing,s.stopped,s.capped,(s.plays||[]).map(p=>p.id+':'+p.seen)]):''}
async function refreshSes(force){if(pmode!=='player')return;let r=null;try{r=await api('/api/session/'+encodeURIComponent(pcode))}catch(e){}
 if(!r||!r.j)return;const j=r.j;if(j.config)CONF=Object.assign(CONF,j.config);SES=j;
 const sig=sigOf(j);if(force||sig!==lastSig){lastSig=sig;renderPinfo();renderMech();updateGo();maybeReplay()}}
// an unclaimed battle (paid, not seen) restarts on load with the SAME recorded amount
function maybeReplay(){if(replayed||pmode!=='player'||state!=='menu')return;
 const pp=paidPlays(),pl=pp[pp.length-1];if(!pl||pl.seen)return;replayed=true;
 pstate={id:pl.id,amount:Number(pl.amount),seen:false};gameAmt=pstate.amount;
 banner('Ipinagpapatuloy ang huling laban mo…');if(coarse)goLand();startGame()}
function markSeen(){if(pmode==='player'&&pstate&&pstate.id&&!pstate.seen){pstate.seen=true;postJSON('/api/seen/'+encodeURIComponent(pcode),{id:pstate.id});
 if(SES&&SES.plays){const p=SES.plays.find(x=>x.id===pstate.id);if(p)p.seen=1}}}
function renderPinfo(){const el=$('pinfo');if(!el)return;
 if(pmode==='demo'){el.innerHTML="<span class='tag'>DEMO · you need a link from your agent to win real prizes</span>";return}
 if(pmode==='admin'){el.innerHTML="<span class='tag'>ADMIN PREVIEW · battles here are not recorded</span>";return}
 if(!SES){el.innerHTML="<span class='runb'>Loading your battles…</span>";return}
 if(!SES.exists){el.innerHTML="<span class='runb'>This link is not valid. Ask your agent for a new link.</span>";return}
 if(SES.expired){el.innerHTML="<span class='runb'>This link has expired (ibang araw na). Ask your agent for a new link.</span>";return}
 const N=SES.playsTotal||0,used=paidPlays().length,won=paidPlays().reduce((a,p)=>a+Number(p.amount),0);
 const who="<span>"+esc(SES.name||SES.account)+" · GoBetPlay"+(SES.free?" · <b class='freeb'>FREE PLAY</b>":"")+"</span>";
 if(SES.stopped){el.innerHTML=who+"<span class='runb'>Naka-pause ang laro ngayon"+(SES.stopNote?' ('+esc(SES.stopNote)+')':'')+".</span>";return}
 if(!N){el.innerHTML=who+"<span class='runb'>Waiting for a qualifying deposit — "+php(CONF.perPlay)+" = 1 battle, "+hours()+".</span>";return}
 if(used>=N){el.innerHTML=who+"<span class='runb'>All "+N+(N===1?' battle':' battles')+" played · Total "+php(won)+"</span>";return}
 let extra='';
 if(!SES.ready)extra="<span class='tag'>"+esc((SES.missing||[]).join(' at ')||(SES.capped?'Ubos na ang daily bonus budget':!SES.playOpen?'Sarado na ngayong araw':'Sandali lang…'))+"</span>";
 el.innerHTML=who+"<span class='runb'>Battle <b>"+(used+1)+"</b> of "+N+"</span>"+extra}
function updateGo(){const g=$('go');if(!g)return;
 if(pmode==='demo'){g.disabled=false;g.textContent='START DEMO BATTLE';return}
 if(pmode==='admin'){g.disabled=false;g.textContent='PREVIEW BATTLE';return}
 if(!SES||!SES.exists||SES.expired){g.disabled=true;g.textContent=!SES?'LOADING…':'INVALID LINK';return}
 if(!canPlay()){g.disabled=true;
  g.textContent=(SES.playsTotal||0)<=0?'WAITING FOR YOUR DEPOSIT':paidPlays().length>=(SES.playsTotal||0)?'ALL BATTLES PLAYED':(SES.missing&&SES.missing.length?'FINISH YOUR TURNOVER FIRST':'NOT READY YET');return}
 g.disabled=false;g.textContent='START BATTLE!'}
function beginRun(){
 if(pmode!=='player'){gameAmt=rollPrize();pstate=null;if(coarse)goLand();startGame();return}
 if(!canPlay()){renderPinfo();updateGo();return}
 if(needAgree())return;
 if(busyPlay)return;busyPlay=true;const g=$('go');g.disabled=true;g.textContent='CHECKING YOUR DEPOSIT…';
 api('/api/play/'+encodeURIComponent(pcode),{method:'POST',body:'{}'}).then(r=>{busyPlay=false;
  if(!r.ok||!r.j.play){if(r.j&&r.j.exists){SES=r.j;lastSig=sigOf(SES)}banner((r.j&&(r.j.msg||r.j.error))||'Please try again.');renderPinfo();updateGo();return}
  SES=r.j;lastSig=sigOf(SES);const pl=r.j.play;
  pstate={id:pl.id,amount:Number(pl.amount),seen:!!pl.seen};gameAmt=pstate.amount;replayed=true;
  postJSON('/api/plan/'+encodeURIComponent(pcode),{id:pl.id,plan:{v:1,amt:pstate.amount}});
  if(coarse)goLand();startGame()
 }).catch(()=>{busyPlay=false;banner('No connection. Try again.');renderPinfo();updateGo()})}
// ---------- mechanics + T&C ----------
function renderMech(){if(!$('mechSteps'))return;
 $('mechOffer').textContent='GoBomp Tank Battle · GoBetPlay Deposit Promo';
 const steps=['<b>Every '+php(CONF.perPlay)+' in deposits = 1 battle</b>, up to <b>'+CONF.maxPlays+' battles per day</b>. Deposits add up, whatever their size — ₱400 = 2 battles.',
  '<b>Bets on any game count.</b> Each battle unlocks once your turnover for the day reaches '+CONF.turnover+'× the deposit behind it.',
  '<b>Deposit hours: '+hours()+'</b> · play until '+hm12(CONF.playUntil||'23:59')+' daily. Max promo bonus: '+php(CONF.dailyCap)+' per day for all players.',
  '<b>How to get your link:</b> ask your agent after you deposit. Your deposits and turnover are checked automatically — nothing to send.',
  '<b>Your link expires at midnight</b> on the day it was issued. Deposit again tomorrow for new battles.',
  '<b>GoBomp:</b> pick your tank, then take turns with 3 rivals — aim with the joystick, hold FIRE for power, watch the wind.',
  '<b>Your prize is drawn by the system the moment you press Start.</b> Landing a hit on an enemy tank reveals it. Win or lose the battle, the drawn bonus is yours and is recorded automatically.']
  .concat(['<b>Claiming:</b> every win is recorded automatically — no screenshot needed. The bonus is credited the following day at 1:00 PM and must be wagered '+CONF.turnover+'× before withdrawal.',
   '<b>Results are final.</b> Refreshing or reopening the link does not give extra battles; an unclaimed battle is shown again.']);
 $('mechSteps').innerHTML=steps.map(s=>'<li>'+s+'</li>').join('')+"<li><b>Prizes and chances per battle:</b><table class='odds'><thead><tr><th>Prize</th><th>Chance</th></tr></thead><tbody>"+PRIZES.map((v,i)=>i).reverse().map(i=>'<tr><td>'+php(PRIZES[i])+'</td><td>'+WEIGHTS[i]+'%</td></tr>').join('')+'</tbody></table></li>';
 const T=['Open to verified GoBetPlay players aged 21 and above. Self-excluded, restricted or unverified accounts are not eligible.',
  'Every '+php(CONF.perPlay)+' of accumulated deposits made between '+hours()+' gives 1 battle (₱400 = 2 battles — deposits add up, whatever their size), up to '+CONF.maxPlays+' battles per player per day. Pending, failed or reversed deposits do not qualify.',
  'Each battle unlocks only once your turnover for the day reaches '+CONF.turnover+'× the deposit for that battle. Bets on any game count. Turnover is read from your account and refreshes every few minutes.',
  'One prize per battle, drawn by the system the moment the battle starts: '+PRIZES.map((v,i)=>i).reverse().map(i=>php(PRIZES[i])+' ('+WEIGHTS[i]+'%)').join(', ')+'. Landing a hit reveals the prize; your skill in the battle does not change the drawn amount.',
  'The promo runs daily; deposits count from '+hours()+' and battles can be played until '+hm12(CONF.playUntil||'23:59')+' the same day. Your link and any unused battles expire at midnight and cannot be used the next day.',
  'Total promo bonus is capped at '+php(CONF.dailyCap)+' per day for all players; once the cap is reached, new battles wait for the next day.',
  'Results are final once a battle starts. Refreshing the page, reopening the link or using another device does not give another battle; an unclaimed battle is shown again.',
  'Every win is recorded automatically. The bonus is credited the following day at 1:00 PM after verification and must be wagered '+CONF.turnover+'× before it can be withdrawn.',
  'One claim per battle. Multiple or linked accounts or any attempt to abuse this promo void the bonus and may lead to action on the account.',
  'GoBetPlay may change, suspend or end this promo at any time. GoBetPlay management\'s decision on any dispute is final.',
  'Play responsibly. Set limits on your deposits and time, and ask for help if gambling stops being fun.'];
 $('tncSteps').innerHTML=T.map(s=>'<li>'+s+'</li>').join('')}
function openInfo(which){$('info').hidden=false;$('mechBox').hidden=which!=='m';$('tncBox').hidden=which!=='t';$('tabM').classList.toggle('on',which==='m');$('tabT').classList.toggle('on',which==='t')}
if($('tncLink')){$('tncLink').onclick=e=>{e.preventDefault();openInfo('t')};$('mechLink').onclick=e=>{e.preventDefault();openInfo('m')};
 $('tabM').onclick=()=>openInfo('m');$('tabT').onclick=()=>openInfo('t');$('infoClose').onclick=()=>$('info').hidden=true;
 try{$('agree').checked=localStorage.getItem('gobomp-tnc')==='yes'}catch(e){}
 $('agree').addEventListener('change',()=>{try{localStorage.setItem('gobomp-tnc',agreed()?'yes':'no')}catch(e){}});}
// ---------- win pop-up ----------
let confettiRAF=null;
function prnd(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
function openWin(amt,big){const jp=$('jp'),a=$('jpAmt');jp.classList.toggle('big',!!big);
 $('jpTitle').textContent=big?'JACKPOT!':'YOU WON!';$('jpSub').textContent='GoBomp Tank Battle';jp.hidden=false;
 const s=performance.now(),dur=big?1600:1100;
 (function f(now2){const k=Math.min(1,(now2-s)/dur);a.textContent=php(Math.round(amt*(1-Math.pow(1-k,3))*100)/100);if(k<1&&!jp.hidden)requestAnimationFrame(f);else a.textContent=php(amt)})(s);
 confettiFx(big?180:90,big)}
function confettiFx(count,big){const cv2=$('confetti'),c=cv2.getContext('2d'),d=window.devicePixelRatio||1,W2=cv2.clientWidth,H2=cv2.clientHeight;cv2.width=W2*d;cv2.height=H2*d;c.setTransform(d,0,0,d,0,0);
 const cols=big?['#ffd34d','#ffffff','#ff8a2e','#ffe08a']:['#ffd34d','#ffffff','#4fc3ff'];
 const ps=Array.from({length:count},()=>({x:W2/2+(prnd()-.5)*80,y:H2*.42,vx:(prnd()-.5)*14,vy:-prnd()*14-4,r:4+prnd()*5,c:cols[Math.floor(prnd()*cols.length)],a:prnd()*6,va:(prnd()-.5)*.3}));
 const s=performance.now();
 (function fr(now2){c.clearRect(0,0,W2,H2);ps.forEach(p=>{p.vy+=.28;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;c.save();c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);c.restore()});
  if(now2-s<4500&&!$('jp').hidden)confettiRAF=requestAnimationFrame(fr);else c.clearRect(0,0,W2,H2)})(s)}
function closeWin(){if($('jp')){$('jp').hidden=true;cancelAnimationFrame(confettiRAF)}}
if($('jpClose'))$('jpClose').onclick=closeWin;
// ---------- admin: cg3 link maker ----------
let adminToken='';try{adminToken=sessionStorage.getItem('gobomp-adm-token')||''}catch(e){}
function aflash(btn,txt){const o=btn.dataset.l||(btn.dataset.l=btn.textContent);btn.textContent=txt;clearTimeout(btn._t);btn._t=setTimeout(()=>btn.textContent=o,1500)}
async function copyText(t,btn){try{await navigator.clipboard.writeText(t);aflash(btn,'Copied')}catch(e){try{const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();const k=document.execCommand('copy');ta.remove();aflash(btn,k?'Copied':'Copy failed')}catch(e2){aflash(btn,'Copy failed')}}}
async function adm(path,opts){opts=opts||{};opts.headers=Object.assign({'Content-Type':'application/json','X-Admin-Token':adminToken},opts.headers||{});
 const r=await fetch(path,opts);const j=await r.json().catch(()=>({}));
 if(r.status===403&&adminToken){adminToken='';try{sessionStorage.removeItem('gobomp-adm-token')}catch(e){}location.reload()}
 return {ok:r.ok,j}}
let look=null;
function playerLink(){return look&&look.code?(CONF.linkBase?CONF.linkBase+'/':location.href.split('#')[0])+'#'+look.code:''}
function renderLookup(){const tb=$('aTier'),l=look;
 $('makeRow').hidden=!(l&&l.found&&!l.code);
 const ok=!!(l&&l.code);$('plink').textContent=ok?playerLink():'—';$('copyLink').disabled=!ok;$('copyMsg').disabled=!ok;
 if(!l){tb.className='tb';tb.textContent="Type the player's username and press Check.";return}
 if(!l.found){tb.className='tb bad';tb.innerHTML='<b>Not found:</b> '+esc(l.account||'')+'. Use the username, user ID or in-game code. Test accounts are excluded.';return}
 const used=l.playsUsed||0,tot=l.playsTotal||0;
 tb.className='tb';tb.innerHTML='<b>'+esc(l.name)+'</b> · '+esc(l.account)+(l.gameId?' · '+esc(l.gameId):'')
  +'<br>Deposits today ('+hours()+'): <b>'+php(l.dep||0)+'</b> ('+((l.deposits||[]).length)+') · battles <b>'+used+' used / '+tot+'</b>'
  +'<br>Turnover today: <b>'+php(l.slot||0)+'</b>'+(l.nextNeed?' · next battle needs '+php(l.nextNeed)+(l.betOk?' ✓':' (short '+php(Math.max(0,l.nextNeed-(l.slot||0)))+')'):'')
  +'<br>'+(l.ready?"<span class='ok'>READY</span> — next battle can start now":"<span class='no'>NOT READY</span> "+esc((l.missing||[]).join(' · ')||(l.capped?'daily budget used up':l.stopped?'game paused':'')))}
async function doLookup(){const a=$('accInp').value.trim();if(!a)return;$('aMsg').textContent='Looking up…';
 const r=await adm('/api/lookup?account='+encodeURIComponent(a));$('aMsg').textContent=r.ok?'':(r.j.error||'Error');look=r.ok?r.j:null;renderLookup();loadCap()}
async function makeLink(fresh){if(!look||!look.found)return;$('aMsg').textContent='Making the link…';
 const r=await adm('/api/link',{method:'POST',body:JSON.stringify({account:look.account,fresh:!!fresh})});
 if(!r.ok){$('aMsg').textContent=r.j.msg||r.j.error||'Error';loadCap();return}
 look=Object.assign({found:true},r.j);renderLookup();loadLinksToday();
 $('aMsg').textContent=fresh?'New link. Same battles — they are tied to the account, not the link.':'The link is ready.'}
async function loadCap(){const r=await adm('/api/cap');if(!r.ok)return;
 $('capText').innerHTML='Today: <b>'+php(r.j.capUsed||0)+'</b> used of <b>'+php(r.j.dailyCap||0)+'</b> · left '+php(r.j.capLeft||0)+(r.j.capped?' · <span class="no">CAPPED</span>':'')}
async function setCap(){const v=parseInt($('capInput').value,10);if(!(v>=0)){$('capMsg').textContent='Enter the new budget (whole number).';return}
 if(!confirm('Set today’s daily budget to '+php(v)+'?'))return;
 const r=await adm('/api/cap',{method:'POST',body:JSON.stringify({dailyCap:v})});
 $('capMsg').textContent=r.ok?'Today’s budget updated.':(r.j.msg||r.j.error||'Error');if(r.ok){loadCap();$('capInput').value='';if(look&&look.found)doLookup()}}
function renderStop(s){$('stopText').innerHTML=s.stopped?'<b class="no">STOPPED</b>'+(s.stopNote?' · '+esc(s.stopNote):''):'Running normally.';$('stopBtn').textContent=s.stopped?'RESUME':'STOP ALL'}
async function loadStop(){const r=await adm('/api/stop');if(r.ok)renderStop(r.j)}
async function toggleStop(){const r0=await adm('/api/stop');if(!r0.ok)return;const going=!r0.j.stopped;
 let note='';if(going)note=prompt('Reason (optional, shown to other admins):','')||'';
 if(!confirm(going?'STOP all links and battles now?':'Resume the game?'))return;
 const r=await adm('/api/stop',{method:'POST',body:JSON.stringify({stopped:going,note})});if(r.ok)renderStop(r.j)}
async function loadLinksToday(){const r=await adm('/api/links-today'),tb=$('pRows');
 if(!r.ok){tb.innerHTML='<tr><td colspan="6" class="mute">Error loading.</td></tr>';return}
 const rows=r.j.players||[];
 tb.innerHTML=rows.length?rows.map(p=>'<tr><td><b>'+esc(p.account)+'</b>'+(p.free_links?' <span class="freeb">FREE LINK ×'+p.free_links+'</span>':'')+'</td><td>'+php(p.depAmount||0)+'</td><td>'+php(p.turnover||0)+'</td><td>'+((p.links_issued||0)+(p.free_links||0))+'</td><td>'+((p.rounds||0)+(p.free_rounds||0))+'</td><td>'+php(p.won||0)+(p.free_won?' <span class="freeb">+'+php(p.free_won)+' free</span>':'')+'</td></tr>').join(''):'<tr><td colspan="6" class="mute">No links today yet.</td></tr>';
 $('pNote').textContent=rows.length+' player'+(rows.length===1?'':'s')+' with links today.'}
// estimated formula: cost = users x battles per user x sum(prize x REAL probability) from CONF.prizes
// (the server draw) — NOT the display WEIGHTS; 0-weight decoys must cost nothing here.
function fxUI(){if(!$('fxUsers'))return;
 const users=Math.max(0,Math.floor(+$('fxUsers').value||0)),dep=Math.max(0,+$('fxDep').value||0),battles=Math.min(CONF.maxPlays,Math.floor(dep/CONF.perPlay)),plays=users*battles,total=users*dep;
 const r2=x=>Math.round(x*100)/100,n0=x=>Math.round(x).toLocaleString('en-US');let cost=0;
 const real=(CONF.prizes||[]).map(p=>({amt:Number(p.amt),pct:Number(p.p)||0}));
 const tot=real.reduce((a,p)=>a+p.pct,0)||1;
 $('fxRows').innerHTML=real.slice().reverse().map(p=>{const pr=p.pct/tot*100,u=plays*pr/100,c=u*p.amt;cost+=c;
  return '<tr><td>'+php(p.amt)+(p.pct===0?' <span class="mute">(display only)</span>':'')+'</td><td>'+(pr?r2(pr)+'%':'0%')+'</td><td>'+n0(u)+'</td><td>'+php(r2(c))+'</td></tr>'}).join('');
 cost=r2(cost);const pct=total?(cost/total*100):0,roas=cost?total/cost:0;
 $('fxSum').innerHTML='<dt>Users</dt><dd>'+n0(users)+'</dd><dt>Deposit per user</dt><dd>'+php(dep)+'</dd><dt>Battles per user</dt><dd>'+battles+'</dd><dt>Total deposit</dt><dd>'+php(total)+'</dd>'+
  '<dt>Total bonus cost</dt><dd>'+php(cost)+'</dd><dt>Bonus ÷ deposit</dt><dd>'+pct.toFixed(2)+'%</dd><dt>ROAS (deposit ÷ bonus)</dt><dd>'+(cost?roas.toFixed(1)+'×':'–')+'</dd>'+
  '<dt>Wagering (deposit × '+CONF.turnover+')</dt><dd>'+php(total*CONF.turnover)+'</dd><dt>Daily bonus cap</dt><dd>'+php(CONF.dailyCap)+(cost>CONF.dailyCap?' (over)':'')+'</dd>'}
if(pmode==='admin'){
 $('admin').hidden=false;
 $('admPreview').onclick=()=>$('admin').hidden=true;
 const unlock=()=>{$('admLogin').hidden=true;$('adminBody').hidden=false;$('logout').hidden=false;$('admWho').textContent='Admin';
  $('dbNote').textContent='Server-driven: deposits and turnover are read live from the GoBetPlay database (test accounts excluded). Every battle’s prize is drawn by the server and recorded automatically.';
  renderLookup();loadCap();loadStop();loadLinksToday();fxUI()};
 $('admLogin').onsubmit=async e=>{e.preventDefault();const p=$('admPin').value,er=$('admErr'),b=$('admLoginBtn');
  if(!p){er.textContent='Enter the password.';return}
  b.disabled=true;er.textContent='Checking…';
  let r=null;try{r=await fetch('/api/admin-login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:p})})}catch(e2){}
  b.disabled=false;
  if(!r||!r.ok){er.textContent='Wrong password.';return}
  adminToken=(await r.json()).token;try{sessionStorage.setItem('gobomp-adm-token',adminToken)}catch(e2){}
  er.textContent='';$('admPin').value='';unlock()};
 $('logout').onclick=()=>{adminToken='';try{sessionStorage.removeItem('gobomp-adm-token')}catch(e){}location.reload()};
 $('lookupBtn').onclick=doLookup;$('accInp').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doLookup()}});
 $('makeLink').onclick=()=>makeLink(false);$('newLink').onclick=()=>{if(look&&look.found)makeLink(true)};
 $('copyLink').onclick=()=>{const u=playerLink();if(u)copyText(u,$('copyLink'))};
 $('copyMsg').onclick=()=>{const u=playerLink();if(u)copyText(TGMSG()+u,$('copyMsg'))};
 $('capBtn').onclick=setCap;$('stopBtn').onclick=toggleStop;$('linksRefreshBtn').onclick=loadLinksToday;
 ['fxUsers','fxDep'].forEach(id=>$(id).addEventListener('input',fxUI));
 if(adminToken)unlock();
}
// boot: config for demo/admin, live session for players (refreshes while on the menu)
fetch('/api/config').then(r=>r.json()).then(j=>{if(j&&j.perPlay)CONF=Object.assign(CONF,j);renderMech();renderPinfo();updateGo();if(pmode==='admin')fxUI()}).catch(()=>{});
if(pmode==='player'){refreshSes(true);setInterval(()=>{if(state==='menu'&&!busyPlay)refreshSes(false)},20000)}
renderMech();renderPinfo();updateGo();
// ================= end promo mechanics =================
genTerrain();resize();buildPicks(0);buildPicks(1);demo();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{buildPicks(0);buildPicks(1);fitMenus();});
let last=performance.now(),acc=0;
function loop(now){const fdt=now-last;ftE+=(Math.min(100,fdt)-ftE)*.05;if(state!=='menu'&&Q>.7&&ftE>20){if(++slowN>45){Q=Math.max(.7,Q-.15);slowN=0;resize();}}else slowN=0;let slow=false;if(state==='fly')for(const s of shots){if(s.vy>0)for(const t of tanks)if(t.alive&&t!==s.o&&Math.hypot(s.x-t.x,s.y-t.y)<170)slow=true;}ts+=((slow?.33:1)-ts)*.15;acc+=Math.min(.1,(now-last)/1000)*ts;last=now;let nst=0;while(acc>=1/60&&nst<3){step(1/60);acc-=1/60;nst++;}if(nst>=3)acc=0;if(state==='intro'&&(!MOB||mT%2===0))drawIntro();mT++;
 const inMenu=state==='menu'&&!$('menu').hidden;if(inMenu){mT++;if(!MOB||mT%2===0)drawShow();if(mT%(MOB?4:2)===0){PREV[0].forEach(f=>f());if(mode==='2p')PREV[1].forEach(f=>f());}}
 if(!inMenu||mT%(MOB?12:3)===1)draw();updHUD();requestAnimationFrame(loop);}
requestAnimationFrame(loop);
}
