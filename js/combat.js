'use strict';
/* ===================== VFX 2.0: unique per-skill visuals ===================== */
const VFX=(()=>{
const TAU=Math.PI*2,R=Math.random,cos=Math.cos,sin=Math.sin,fx=[];let CUR=null,dT=0,eT=0,aT=0,dM=null;
const tm=()=>performance.now()/1000;
const P32=2,snap=v=>Math.round(v/P32)*P32;
const hs=s=>{let h=0;for(const ch of String(s||''))h=(h*31+ch.charCodeAt(0))>>>0;return h%4};
const lim=()=>(state&&state.settings&&state.settings.particles===false)?220:720;
const pk=(s,a,b)=>{const k=s[(R()*s.length)|0];return k==='1'?a:k==='2'?b:'#fff'};
function P(o){if(fx.length<lim())fx.push(Object.assign({k:'p',vx:0,vy:0,g:0,d:0,s:4,life:.5,t:0,c:'#fff',c2:'#94a3b8',sh:'sq',rot:0,vr:0,grow:0},o))}

// Rich 32-bit 4-tone palettes: [motif, highlight, midtone, shadow]
const K={
  Rocket:['dart','#fef9c3','#fb923c','#9a3412'],Spin:['wind','#f7fee7','#a3e635','#3f6212'],
  Blade:['wind','#ffffff','#cbd5e1','#475569'],Spring:['blob','#ffedd5','#fb923c','#9a3412'],
  Bomb:['flame','#fecaca','#ef4444','#7f1d1d'],Smoke:['gas','#f8fafc','#94a3b8','#334155'],
  Spike:['dart','#f8fafc','#94a3b8','#334155'],Flame:['flame','#fef9c3','#f97316','#9a3412'],
  Falcon:['wind','#fef3c7','#d97706','#78350f'],Ice:['ice','#f0f9ff','#38bdf8','#0369a1'],
  Sand:['gas','#fef08a','#eab308','#854d0e'],Dark:['void','#e9d5ff','#9333ea','#3b0764'],
  Diamond:['ice','#ecfeff','#22d3ee','#0e7490'],Light:['star','#ffffff','#fde047','#ca8a04'],
  Rubber:['blob','#ffe4e6','#fb7185','#be123c'],Ghost:['wisp','#eef2ff','#818cf8','#312e81'],
  Magma:['rock','#fde047','#ea580c','#7c2d12'],Barrier:['dart','#dcfce7','#4ade80','#15803d'],
  Quake:['rock','#e0f2fe','#60a5fa','#1e3a8a'],Buddha:['star','#fef9c3','#facc15','#a16207'],
  Love:['heart','#fce7f3','#f472b6','#be185d'],Spider:['dart','#ffffff','#cbd5e1','#475569'],
  Sound:['note','#ffe4e6','#f43f5e','#9f1239'],Phoenix:['flame','#e0f2fe','#38bdf8','#1d4ed8'],
  Portal:['void','#cffafe','#06b6d4','#164e63'],Rumble:['bolt','#f0f9ff','#38bdf8','#0369a1'],
  Pain:['void','#fce7f3','#f472b6','#831843'],Blizzard:['ice','#ffffff','#bae6fd','#0284c7'],
  Gravity:['void','#ddd6fe','#8b5cf6','#3b0764'],Mammoth:['rock','#fde68a','#b45309','#451a03'],
  TRex:['dart','#ecfccb','#65a30d','#365314'],Dough:['blob','#fef9c3','#fde047','#b45309'],
  Shadow:['void','#c4b5fd','#6d28d9','#1e1b4b'],Venom:['gas','#f5d0fe','#a855f7','#581c87'],
  Gas:['gas','#cffafe','#22d3ee','#0e7490'],Spirit:['wisp','#fbcfe8','#a855f7','#4c1d95'],
  Yeti:['ice','#ffffff','#7dd3fc','#0369a1'],Leopard:['dart','#ffedd5','#fb923c','#9a3412'],
  Magnet:['bolt','#f1f5f9','#94a3b8','#334155'],Kitsune:['flame','#f0f9ff','#38bdf8','#1e40af'],
  Control:['wind','#ecfeff','#22d3ee','#0e7490'],Dragon:['flame','#fef08a','#ef4444','#7f1d1d'],
  Katana:['wind','#ffffff','#cbd5e1','#475569'],DualKatana:['wind','#f1f5f9','#94a3b8','#334155'],
  IronMace:['rock','#f1f5f9','#64748b','#1e293b'],SharkSaw:['blob','#e0f2fe','#0284c7','#0c4a6e'],
  TripleKatana:['ice','#f0f9ff','#38bdf8','#0369a1'],Pipe:['flame','#fef08a','#f97316','#9a3412'],
  DualHeaded:['void','#e0e7ff','#818cf8','#312e81'],WardensSword:['void','#f3e8ff','#a855f7','#581c87'],
  Trident:['blob','#cffafe','#22d3ee','#0e7490'],SoulCane:['wisp','#fce7f3','#f472b6','#831843'],
  Bisento:['rock','#fef9c3','#eab308','#713f12'],Saber:['star','#fef9c3','#f59e0b','#78350f'],
  Pole:['bolt','#f0f9ff','#38bdf8','#0369a1'],Combat:['star','#ffffff','#cbd5e1','#475569'],
  DarkStep:['flame','#fef08a','#f97316','#9a3412'],Electric:['bolt','#f0f9ff','#38bdf8','#0369a1'],
  WaterKungFu:['blob','#e0f2fe','#0ea5e9','#0c4a6e']
};
const mo=k=>K[k]||['star','#ffffff','#7dd3fc','#0369a1'];

// 32-bit pixel primitives
function px(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(snap(x),snap(y),Math.max(P32,snap(w)),Math.max(P32,snap(h)))}
function pxCircle(c,cx,cy,r,col,outline){
  const rr=Math.max(P32,snap(r)),sx=snap(cx),sy=snap(cy);
  if(outline){c.fillStyle=outline;for(let dy=-rr-P32;dy<=rr+P32;dy+=P32){const dx=snap(Math.sqrt(Math.max(0,(rr+P32)*(rr+P32)-dy*dy)));c.fillRect(sx-dx,sy+dy,dx*2+P32,P32)}}
  c.fillStyle=col;for(let dy=-rr;dy<=rr;dy+=P32){const dx=snap(Math.sqrt(Math.max(0,rr*rr-dy*dy)));c.fillRect(sx-dx,sy+dy,dx*2+P32,P32)}
}
function pxRing(c,cx,cy,r,col,a,w){
  const rr=Math.max(4,snap(r)),step=Math.max(24,Math.floor(rr*1.3)),pw=Math.max(P32,snap(w||P32*2));
  c.globalAlpha=Math.max(0,Math.min(1,a));c.fillStyle=col;
  for(let i=0;i<step;i++){const an=i/step*TAU;c.fillRect(snap(cx+cos(an)*rr-pw/2),snap(cy+sin(an)*rr-pw/2),pw,pw)}
}
function pxEllipseRing(c,cx,cy,rx,ry,col,a,w){
  const step=Math.max(24,Math.floor(Math.max(rx,ry)*1.2)),pw=Math.max(P32,snap(w||P32*2));
  c.globalAlpha=Math.max(0,Math.min(1,a));c.fillStyle=col;
  for(let i=0;i<step;i++){const an=i/step*TAU;c.fillRect(snap(cx+cos(an)*rx-pw/2),snap(cy+sin(an)*ry-pw/2),pw,pw)}
}
function pxLine(c,x1,y1,x2,y2,col,w){
  const pw=Math.max(P32,snap(w||P32)),n=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)/pw));
  c.fillStyle=col;for(let i=0;i<=n;i++){const u=i/n;c.fillRect(snap(x1+(x2-x1)*u-pw/2),snap(y1+(y2-y1)*u-pw/2),pw,pw)}
}
function jag(c,x1,y1,x2,y2,n,amp,w1,s1,w2){
  const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
  let lx=x1,ly=y1;
  for(let i=1;i<=n;i++){
    const u=i/n,o=i===n?0:(R()-.5)*amp,px2=x1+dx*u+nx*o,py2=y1+dy*u+ny*o;
    pxLine(c,lx,ly,px2,py2,s1,w1);
    if(w2)pxLine(c,lx,ly,px2,py2,'#ffffff',w2);
    lx=px2;ly=py2;
  }
}
function cres(c,x,y,r,a0,a1,w,fill,outline){
  const N=Math.max(16,Math.floor(r*0.46)),pw=Math.max(P32,snap(w*0.5));
  if(outline){c.fillStyle=outline;for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N,rr=r-w*0.45*sin(Math.PI*i/N);c.fillRect(snap(x+cos(a)*rr)-pw,snap(y+sin(a)*rr)-pw,pw*2,pw*2)}}
  c.fillStyle=fill;
  for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N,thick=Math.max(P32,w*sin(Math.PI*i/N));for(let k=0;k<thick;k+=P32){const rr=r-k;c.fillRect(snap(x+cos(a)*rr)-P32,snap(y+sin(a)*rr)-P32,P32*2,P32*2)}}
}
function hh(c,x,y,s,col,a){
  c.globalAlpha=Math.max(0,a);const z=Math.max(P32,snap(s*0.35));
  px(c,x-z*2,y-z,z*2,z*2,col);px(c,x+z*0.2,y-z,z*2,z*2,col);
  px(c,x-z*2,y,z*4.2,z*1.4,col);px(c,x-z,y+z,z*2.2,z,col);px(c,x-z*0.3,y+z*2,z*0.8,z,col);
}
function poly(c,pts,fill,stroke){
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(snap(p[0]),snap(p[1])):c.moveTo(snap(p[0]),snap(p[1])));c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=P32;c.stroke()}
}

const RC={flame:{sh:'sq',s:6,sp:85,g:-110,life:.55,grow:-5,c:'12',bk:75},ice:{sh:'sh',s:6,sp:115,g:60,life:.58,grow:-3,c:'1w',bk:50,vr:6},bolt:{sh:'s',s:4,sp:290,life:.24,c:'1w'},void:{sh:'sq',s:6,sp:95,life:.55,grow:-5,c:'21',bk:30,d:2},star:{sh:'sq',s:6,sp:140,life:.52,grow:-5,c:'1w',bk:40,vr:8},wind:{sh:'l',s:6,sp:120,g:15,life:.5,grow:-4,c:'12',bk:85,vr:10},rock:{sh:'sq',s:7,sp:175,g:360,life:.6,grow:-2,c:'21',bk:40,vr:6},gas:{sh:'sm',s:9,sp:48,g:-28,life:.72,grow:13,c:'21',bk:25},heart:{sh:'h',s:7,sp:65,g:-65,life:.78,grow:1,c:'12',bk:15},note:{sh:'n',s:14,sp:65,g:-75,life:.78,c:'12',bk:15},blob:{sh:'sq',s:6,sp:135,g:260,life:.5,grow:-5,c:'12',bk:40},wisp:{sh:'sq',s:7,sp:60,g:-55,life:.7,grow:-5,c:'12w',bk:25,d:1},dart:{sh:'s',s:4,sp:235,life:.32,c:'12',bk:70}};
function em(m,x,y,c1,c2,n,mul,ang){const r=RC[m]||RC.star;for(let i=0;i<n;i++){const a=R()*TAU,v=r.sp*mul*(.35+R()*.65),b=ang===undefined?0:r.bk*mul;P({x,y,vx:cos(a)*v-(ang===undefined?0:cos(ang)*b),vy:sin(a)*v-(ang===undefined?0:sin(ang)*b),g:r.g||0,d:r.d||0,s:snap(r.s*(.75+R()*.55)),life:r.life*(.75+R()*.55),grow:r.grow||0,sh:r.sh,c:pk(r.c,c1,c2),c2,rot:R()*TAU,vr:(r.vr||0)*(R()-.5)*2})}}

// ---------- Overhauled 32-Bit Projectile Heads ----------
const H={
  flame:(c,x,y,r,a,c1,c2,c3,t)=>{
    pxCircle(c,x,y,r*1.4,c3);pxCircle(c,x,y,r*1.15,c2);pxCircle(c,x,y,r*.75,c1);pxCircle(c,x,y,r*.35,'#fff');
    for(let i=1;i<=4;i++){const ox=x-cos(a)*r*i*.85,oy=y-sin(a)*r*i*.85+sin(t*28+i*2)*5;px(c,ox-P32*2,oy-P32*2,P32*4,P32*4,i%2?c1:c2)}
  },
  ice:(c,x,y,r,a,c1,c2,c3,t)=>{
    c.save();c.translate(snap(x),snap(y));c.rotate(a);
    poly(c,[[r*2.6,0],[0,-r*.85],[-r*1.5,0],[0,r*.85]],c2,c3);
    poly(c,[[r*1.8,0],[0,-r*.45],[-r*.9,0],[0,r*.45]],c1);
    px(c,-r*.2,-r*1.25,P32*2,r*2.5,'#fff');c.restore();
  },
  bolt:(c,x,y,r,a,c1,c2,c3,t)=>{
    jag(c,x-cos(a)*r*5.2,y-sin(a)*r*5.2,x,y,7,r*2.1,r*.8,c2,P32);
    pxCircle(c,x,y,r*.95,c1,c3);pxCircle(c,x,y,r*.4,'#fff');
  },
  void:(c,x,y,r,a,c1,c2,c3,t)=>{
    pxRing(c,x,y,r*1.75,c1,.95,P32*2);pxCircle(c,x,y,r*1.15,'#05020e',c2);pxCircle(c,x,y,r*.48,c1);
    px(c,x+cos(t*11)*r*1.6,y+sin(t*11)*r*1.6,P32*2,P32*2,'#fff');
  },
  star:(c,x,y,r,a,c1,c2,c3,t)=>{
    pxCircle(c,x,y,r*1.2,c2,c3);px(c,x-r*2.1,y-P32,r*4.2,P32*2,c1);px(c,x-P32,y-r*2.1,P32*2,r*4.2,c1);pxCircle(c,x,y,r*.55,'#fff');
  },
  wind:(c,x,y,r,a,c1,c2,c3,t)=>{
    pxRing(c,x,y,r*1.45,c3,.92,P32*3);pxRing(c,x,y,r*1.25,c2,.95,P32*2);pxRing(c,x,y,r*.8,c1,.95,P32);
    cres(c,x,y,r*1.1,a-1.1,a+1.1,P32*3,c1);
  },
  rock:(c,x,y,r,a,c1,c2,c3,t)=>{pxCircle(c,x,y,r*1.2,c2,c3);px(c,x-r*.6,y-r*.6,r*.75,r*.75,c1);px(c,x-P32,y-P32,P32*2,P32*2,'#fff')},
  gas:(c,x,y,r,a,c1,c2,c3,t)=>{for(let i=0;i<6;i++){const o=t*7+i*1.05;pxCircle(c,x+cos(o)*r*.6,y+sin(o)*r*.6,r*.85,i%2?c2:c1,c3)}pxCircle(c,x,y,r*.45,'#fff')},
  heart:(c,x,y,r,a,c1,c2,c3,t)=>{hh(c,x,y,r*1.75,c3,1);hh(c,x,y,r*1.45,c2,1);hh(c,x-P32,y-P32,r*.75,c1,1)},
  note:(c,x,y,r,a,c1,c2,c3,t)=>{px(c,x-r*.7,y,r*.85,r*.75,c2);px(c,x,y-r*1.7,P32*2,r*1.9,c1);px(c,x,y-r*1.7,r*.95,P32*2,c1);pxRing(c,x,y,r*1.5,c2,.8,P32)},
  blob:(c,x,y,r,a,c1,c2,c3,t)=>{pxCircle(c,x,y,r*1.2,c2,c3);px(c,x-r*.5,y-r*.5,P32*3,P32*3,c1);px(c,x-r*.3,y-r*.3,P32,P32,'#fff')},
  wisp:(c,x,y,r,a,c1,c2,c3,t)=>{pxCircle(c,x,y,r*1.1,c2,c3);for(let i=1;i<=4;i++)pxCircle(c,x-cos(a)*i*r*.68,y-sin(a)*i*r*.68,r*(1.1-i*.16),i%2?c1:c2);px(c,x-P32*2,y-P32,P32,P32*2,'#1e1b4b');px(c,x+P32,y-P32,P32,P32*2,'#1e1b4b')},
  dart:(c,x,y,r,a,c1,c2,c3,t)=>{c.save();c.translate(snap(x),snap(y));c.rotate(a);poly(c,[[r*2.6,0],[-r*.5,-r*.85],[-r*1.3,0],[-r*.5,r*.85]],c1,c3);poly(c,[[r*1.3,0],[-r*.4,-r*.45],[-r*.85,0],[-r*.4,r*.45]],c2);px(c,-r*1.7,-P32,r*.8,P32*2,'#fde047');c.restore()}
};

// ---------- Overhauled 32-Bit AoE / Nova Painters ----------
const A={
  flame:(c,x,y,r,e,c1,c2,c3,t)=>{
    const rr=r*(.32+e*.78);pxCircle(c,x,y,rr*.6,c3);pxCircle(c,x,y,rr*.48,c2);pxCircle(c,x,y,rr*.28,c1);
    for(let i=0;i<12;i++){const an=i/12*TAU+t*1.2,L=rr*(.82+.24*sin(t*20+i));pxLine(c,x+cos(an)*rr*.2,y+sin(an)*rr*.2,x+cos(an)*L,y+sin(an)*L,i%2?c1:c2,P32*4)}
    pxCircle(c,x,y,rr*.16,'#fff');
  },
  ice:(c,x,y,r,e,c1,c2,c3,t,nv,v)=>{
    const n=12,g=Math.min(1,e*3);
    for(let i=0;i<n;i++){const an=i/n*TAU+v,L=r*g*(.7+.3*((i*3)%2));pxLine(c,x,y,x+cos(an)*L,y+sin(an)*L,c3,P32*4);pxLine(c,x,y,x+cos(an)*L*.92,y+sin(an)*L*.92,i%2?c1:c2,P32*2)}
    pxRing(c,x,y,r*.65,c1,1-e,P32*2);pxCircle(c,x,y,r*.22,'#fff',c2);
  },
  bolt:(c,x,y,r,e,c1,c2,c3,t)=>{
    for(let i=0;i<10;i++){const an=i/10*TAU+t*.5;jag(c,x,y,x+cos(an)*r,y+sin(an)*r,7,28,P32*3,c2,P32)}
    pxCircle(c,x,y,r*.28,c1,c3);pxCircle(c,x,y,r*.14,'#fff');
  },
  void:(c,x,y,r,e,c1,c2,c3,t)=>{
    for(let s=0;s<18;s++){const an=s/18*TAU+t*4.5,rr=r*(1-e*.6);px(c,x+cos(an)*rr,y+sin(an)*rr,P32*3,P32*3,s%2?c1:c2)}
    pxCircle(c,x,y,r*.28,'#06020e',c1);pxRing(c,x,y,r*.48,c2,1-e,P32*2);
  },
  star:(c,x,y,r,e,c1,c2,c3,t)=>{
    for(let i=0;i<8;i++){const an=i/8*TAU+t*.45,px2=x+cos(an)*r*.75,py2=y+sin(an)*r*.75;px(c,px2-P32*4,py2-260,P32*8,260,c2);px(c,px2-P32*2,py2-260,P32*4,260,c1);px(c,px2-P32,py2-260,P32*2,260,'#fff')}
    pxRing(c,x,y,r*.58,c1,1-e,P32*3);pxCircle(c,x,y,r*.24,'#fff',c2);
  },
  wind:(c,x,y,r,e,c1,c2,c3,t)=>{
    for(let i=0;i<5;i++){const rr=r*(.26+i*.18),s=t*(7+i)+i*1.3;cres(c,x,y,rr,s,s+2.4,P32*3,i%2?c1:c2,c3)}
    pxCircle(c,x,y,r*.18,c1);
  },
  rock:(c,x,y,r,e,c1,c2,c3,t,nv,v)=>{
    for(let i=0;i<12;i++){const an=i/12*TAU+v;pxLine(c,x,y,x+cos(an)*r,y+sin(an)*r,c3,P32*4);pxLine(c,x,y,x+cos(an)*r*.88,y+sin(an)*r*.88,c1,P32*2)}
    pxCircle(c,x,y,r*.3,c2,c3);
  },
  gas:(c,x,y,r,e,c1,c2,c3,t)=>{for(let i=0;i<12;i++){const an=i/12*TAU+t*.6,rr=r*(.22+e*.6);c.globalAlpha=(1-e)*.68;pxCircle(c,x+cos(an)*rr,y+sin(an)*rr,r*.25,i%2?c2:c1,c3)}},
  heart:(c,x,y,r,e,c1,c2,c3,t)=>{pxRing(c,x,y,r*(.3+e*.7),c2,1-e,P32*3);for(let i=0;i<8;i++){const an=i/8*TAU+t*2.4;hh(c,x+cos(an)*r*.6,y+sin(an)*r*.6-e*26,12,i%2?c1:c2,1-e)}},
  note:(c,x,y,r,e,c1,c2,c3,t)=>{for(let i=0;i<4;i++)pxRing(c,x,y,r*(.25+i*.2+e*.2),i%2?c1:c2,1-e,P32*2);c.fillStyle=c1;c.font='bold 20px monospace';c.textAlign='center';for(let i=0;i<6;i++){const an=i/6*TAU-t*2.2;c.fillText(i%2?'♪':'♫',snap(x+cos(an)*r*.6),snap(y+sin(an)*r*.6-e*22))}},
  blob:(c,x,y,r,e,c1,c2,c3,t)=>{pxRing(c,x,y,r*(.35+e*.65),c3,1-e,P32*5);pxRing(c,x,y,r*(.35+e*.65),c2,1-e,P32*3);pxRing(c,x,y,r*(.2+e*.5),c1,1-e,P32*2)},
  wisp:(c,x,y,r,e,c1,c2,c3,t)=>{for(let i=0;i<8;i++){const an=i/8*TAU+t*3.2;pxCircle(c,x+cos(an)*r*.58,y+sin(an)*r*.58,11,i%2?c1:c2,c3)}pxRing(c,x,y,r*(.3+e*.7),c1,1-e,P32*2)},
  dart:(c,x,y,r,e,c1,c2,c3,t,nv,v)=>{for(let i=0;i<14;i++){const an=i/14*TAU+v;pxLine(c,x+cos(an)*r*.25,y+sin(an)*r*.25,x+cos(an)*r,y+sin(an)*r,c3,P32*3);pxLine(c,x+cos(an)*r*.3,y+sin(an)*r*.3,x+cos(an)*r*.95,y+sin(an)*r*.95,i%2?c1:c2,P32*2)}}
};

function beam(c,v){
  const f=v.fx,[m,c1,c2,c3]=mo(f.key),al=Math.max(0,v.life/v.maxLife),t=tm(),a=v.ang,L=v.r,nx=-sin(a),ny=cos(a);
  c.save();c.globalAlpha=al;
  const w=28*al+8;
  pxLine(c,v.x,v.y,v.x+cos(a)*L,v.y+sin(a)*L,c3,w+P32*4);
  pxLine(c,v.x,v.y,v.x+cos(a)*L,v.y+sin(a)*L,c2,w);
  pxLine(c,v.x,v.y,v.x+cos(a)*L,v.y+sin(a)*L,c1,w*0.58);
  pxLine(c,v.x,v.y,v.x+cos(a)*L,v.y+sin(a)*L,'#ffffff',P32*2);
  pxCircle(c,v.x,v.y,w*0.85,c1,c3);
  for(let i=1;i<=7;i++){const u=i/8,bx=v.x+cos(a)*L*u,by=v.y+sin(a)*L*u,wv=sin(t*24+i*2)*11;pxRing(c,bx+nx*wv,by+ny*wv,w*(0.7+0.2*sin(t*18+i)),c1,al*0.88,P32*2)}
  c.restore();return true;
}

function slash(c,v){
  const f=v.fx,[m,c1,c2,c3]=mo(f.key),al=Math.max(0,v.life/v.maxLife),e=1-al;
  if(v.kind==='beam')return beam(c,v);
  c.save();c.globalAlpha=al;
  if(v.kind==='ring'){
    const r=v.r*(.3+e*.88);
    pxRing(c,v.x,v.y,r,c3,al,P32*5);pxRing(c,v.x,v.y,r*.92,c2,al,P32*3);pxRing(c,v.x,v.y,r*.78,c1,al,P32*2);
  }else if(v.kind==='claw'||v.kind==='arc'){
    const n=v.kind==='claw'?3:1,s=Math.min(1,e*3);
    for(let i=0;i<n;i++){
      const o=(i-(n-1)/2)*.32;
      cres(c,v.x,v.y,v.r*(.86+Math.abs(o)*.2),v.ang+o-.98,v.ang+o-.98+1.96*s,P32*6,i%2?c2:c1,c3);
      cres(c,v.x,v.y,v.r*(.89+Math.abs(o)*.2),v.ang+o-.82,v.ang+o-.82+1.64*s,P32*2,'#fff');
    }
    if(m==='bolt')jag(c,v.x,v.y,v.x+cos(v.ang)*v.r,v.y+sin(v.ang)*v.r,6,18,P32*2,c1,0);
  }else{
    const L=v.r*(.5+e*.68);
    for(let i=0;i<7;i++){const an=v.ang+(i-3)*.25;pxLine(c,v.x+cos(an)*L*.3,v.y+sin(an)*L*.3,v.x+cos(an)*L,v.y+sin(an)*L,i%2?c1:c2,P32*3);pxLine(c,v.x+cos(an)*L*.4,v.y+sin(an)*L*.4,v.x+cos(an)*L*.9,v.y+sin(an)*L*.9,'#fff',P32)}
  }
  c.restore();return true;
}

// ---------- Authentic Blox Fruits 32-Bit Transformation Models ----------
const FM={dragon_east:['bolt','#e0f2fe','#38bdf8'],dragon_west:['flame','#fde68a','#dc2626'],dragon_hybrid:['flame','#fde68a','#f97316'],phoenix:['flame','#e0f2fe','#2563eb'],kitsune:['flame','#e0f2fe','#38bdf8'],venom:['gas','#f5d0fe','#7e22ce'],yeti:['ice','#f0f9ff','#38bdf8'],mammoth:['rock','#fde68a','#92400e'],trex:['rock','#d9f99d','#3f6212'],tiger:['dart','#fed7aa','#ea580c'],gas:['gas','#a5f3fc','#0891b2'],buddha:['star','#fef9c3','#eab308']};
const SPR={},Q=2,q=v=>Math.round(v/Q)*Q,O='#0a080e';
function spr(k,rows,pal){if(SPR[k])return SPR[k];const cv=document.createElement('canvas');cv.width=rows[0].length;cv.height=rows.length;const g=cv.getContext('2d');rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const p=pal[r[x]];if(p){g.fillStyle=p;g.fillRect(x,y,1,1)}}});return SPR[k]=cv}
function ds(c,s,x,y,sc){c.imageSmoothingEnabled=false;c.drawImage(s,Math.round(x-s.width*sc/2),Math.round(y-s.height*sc/2),s.width*sc,s.height*sc)}
function pr(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(q(x),q(y),w||Q,h||Q)}
function pl(c,x1,y1,x2,y2,col,z){z=z||Q;const n=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))/z));for(let i=0;i<=n;i++)pr(c,x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,z,z,col)}
function wing(c,sx,sy,fp,s,m,b,k){const P=[[-30,-52],[-60,-34],[-48,-4]].map((p,i)=>[sx+p[0]*s,sy+p[1]*s+fp*(1-i*.3)]);for(let i=0;i<=12;i++){const u=i/12,j=u<.5?0:1,w=(u-j*.5)*2,A=P[j],B=P[j+1];pl(c,sx,sy,A[0]+(B[0]-A[0])*w,A[1]+(B[1]-A[1])*w,i%2?m:b,Q*2)}pl(c,P[0][0],P[0][1],P[1][0],P[1][1],k,Q*2);pl(c,P[1][0],P[1][1],P[2][0],P[2][1],k,Q*2);P.forEach(p=>pl(c,sx,sy,p[0],p[1],k,Q*2));P.forEach(p=>pr(c,p[0],p[1],Q*2,Q*2,'#fff'))}
function tail(c,x,y,n,len,sw,t,cols,flame){for(let j=0;j<=len;j++){const u=j/len,px2=x-u*len*5.0,py2=y+Math.sin(t*5+u*3+n)*sw*u-u*u*n*7;pr(c,px2-Q,py2-Q,Q*4,Q*4,O);pr(c,px2,py2,Q*2,Q*2,cols[j%2]);if(flame&&j===len)for(let k=0;k<3;k++)pr(c,px2-k*Q,py2-Math.floor(t*14+k)%3*Q-Q,Q*2,Q*2,k?cols[2]:'#fff')}}

const SD={
  dhybrid:[
    ['....yy..........yy....','....ohho......ohho....','....ohaoooooooaaho....','.....oaaaaaaaaaao.....','....oaaeeaaaaeeaaao...','....oaGGGGGGGGGGaao...','...ooaayyyyyyyyaaoo...','..ohaaayyyyyyyyaaaho..','..ohaaaaGGGGGGaaaaho..','...ooaaaaaaaaaaaaoo...','....oaaaaaooaaaaao....','....oaaao....oaaao....','....oooo......oooo....'],
    {o:O,h:'#fca5a5',a:'#dc2626',G:'#7f1d1d',y:'#fde047',e:'#fef08a'}
  ],
  tiger:[
    ['.........oo..oo.......','........ohaooaho......','....ooooaaaaaaaaao....','..ooaaaaoooaaeeaaoo...','.ohakaaaakaaaaaaawoo..','oakaaaaakaawwaaaaowoo.','oakaaakaaaawwaaaaaoo..','.ohaaaaaaaaaaaaaoo....','..oaooo.oaooo.oao.....','..owwo..owwo..owwo....'],
    {o:O,h:'#fed7aa',a:'#f97316',k:'#111827',w:'#fff7ed',e:'#fde047'}
  ],
  trex:[
    ['........oooooooooo....','.......ohaaaaaaaaaoo..','......ohaaaeaaaaaaaao.','......oaaaaaaaaaaaooo.','.s.s..oaaaaaowowowoo..','.ooooohaaaaaowwwwoo...','ohaaaooaaaaaaaaooo....','.oaaaaaaaaaaaabbo.....','..oobaaaaaaaaabbo..o..','...oobaaaaaaabbo..oo..','....ooaoo..ooaooo.....','....oooo...ooooo......'],
    {o:O,h:'#bef264',a:'#65a30d',b:'#3f6212',s:'#84cc16',w:'#ffffff',e:'#fde047'}
  ],
  mammoth:[
    ['.....oooooooooo.......','...oobbbbbbbbbboo.....','..obbbbaaaaaaaabbo....','.obbbbaaaaaaaaeaaao...','.obbbbaaaGGGGaaaaao...','.obbbbaaaaaaaaaaaaow..','.obbbbaaaaaaaaaaoooww.','..obbbbaaaaaaaaaoooww.','..obbdoo.obbdoo.oaow..','..oooo...oooo...oooo..'],
    {o:O,b:'#78350f',a:'#b45309',G:'#dc2626',d:'#451a03',w:'#fffbeb',e:'#fde047'}
  ],
  yeti:[
    ['...yy..oooooooo..yy...','...ohhowwwwwwwwohho...','....ohowwbeeebwwoho...','.....oowwwwwwwwwoo....','.....oowccccccwwoo....','..oooowwwwwwwwwwwooo..','.owwowwwccccccwwowwo.','.owwowwwwwwwwwwwowwo.','.obbboowwwwwwwwoobbbo.','..ooo.owwwwwwwwo.ooo..','......owwwoowwwo......','......oooo..oooo......'],
    {o:O,y:'#7dd3fc',h:'#bae6fd',w:'#f8fafc',b:'#60a5fa',c:'#38bdf8',e:'#0284c7'}
  ],
  wyvern:[
    ['..........yy..yy......','.........ohayyaho.....','.....oooooaaaaaaaao...','...ooaaaaaaaeaaaaaao..','..oabbaaaaaaaaaaaaao..','.oabbbaaaaaaffffaaao..','oabbbaaaafffffffaaooo.','.oabbaaaffffaaaaaoo...','..oobaaaaaaaaaaoo.....','....ooaoo..ooaoo......','....oooo...oooo.......'],
    {o:O,h:'#fca5a5',a:'#dc2626',b:'#450a0a',y:'#fde047',e:'#fef08a',f:'#fb923c'}
  ],
  deast:[
    ['.yyy.......yy.........','..yyy.oooooyy.........','...oooaaaaaooo........','..ohaaaaeaaaaao.......','.oabaaaaaaaaaaao......','.oabbaaowowowoo.......','..oobbaaaaoooo........','....ooaaaoo...........','.....ooooo............'],
    {o:O,h:'#6ee7b7',a:'#10b981',b:'#047857',y:'#fde047',e:'#fef08a',w:'#ffffff'}
  ],
  bird:[
    ['........oooo..........','.......ohwbho.........','......obbewyyy........','.....obwwwwbo.........','....obwwwwwwbo........','...obwwwwwwwwbo.......','..obbwwwwwwwbo........','obbaaabbbbooo.........','.ooo..ooo.............'],
    {o:O,h:'#f0f9ff',w:'#bae6fd',b:'#38bdf8',a:'#0284c7',e:'#0c4a6e',y:'#fde047'}
  ],
  fox:[
    ['..........oo..oo......','.........ohwoohwo.....','.....ooooowwwwwwo.....','...ooowwwwwwbwewwwo...','..owwwwwwwwwwwwbkbbo..','..owwwwwwwwwbbwwoo....','..obwwwwwwwwwwwoo.....','...obwwwwwwwwbbo......','...owwo.owwo.owwo.....','...oooo.oooo.oooo.....'],
    {o:O,h:'#e0f2fe',w:'#f8fafc',b:'#38bdf8',e:'#0284c7',k:'#0f172a'}
  ],
  gasknight:[
    ['...oo..........oo.....','...ocooooooooooco.....','....occcwwwwccco......','....ocwweeeewcco......','....occcccccccco......','..ooocccGGGGcccooo....','.occcccGGGGGGccccco...','.occccGGGGGGGGcccco...','..oooccccccccccooo....','....occccoocccco......','....oooo....oooo......'],
    {o:O,c:'#22d3ee',G:'#0891b2',w:'#ecfeff',e:'#ffffff'}
  ]
};
const SP=k=>spr(k,SD[k][0],SD[k][1]);

const TF={
  // Blox Fruits Accurate Buddha: Giant glowing golden version of YOUR character with rotating golden rings around it!
  buddha:(c,t,fl,b)=>{
    // Ground golden hitbox ring
    pxEllipseRing(c,0,36,88,28,'#ca8a04',.75,Q*2);
    pxEllipseRing(c,0,36,78,24,'#fde047',.85,Q);
    // Outer rotating segmented golden ring behind character
    for(let i=0;i<16;i++){
      const an=i/16*TAU+t*1.1,rx=cos(an)*74,ry=sin(an)*74-10;
      pr(c,rx-Q*2,ry-Q*2,Q*5,Q*5,i%2?'#fde047':'#f59e0b');
    }
    pxRing(c,0,-10,64,'#fef08a',.85,Q*2);
    // Draw the player's actual avatar scaled up & glowing golden
    drawPixelCharacter(0,-8,Object.assign(avatarOpts(),{
      scale:2.3, skin:'#fde047', shirt:'#facc15', pants:'#ca8a04', hair:'#fef08a',
      hit:player.hitFlash>0, bob:player.walkBob
    }));
    // Inner tilted orbiting golden halo ring in front
    for(let i=0;i<12;i++){
      const an=i/12*TAU-t*1.8,rx=cos(an)*58,ry=sin(an)*18-16;
      if(sin(an)>=0)pr(c,rx-Q,ry-Q,Q*3,Q*3,'#fffbeb');
    }
  },
  dragon_hybrid:(c,t,fl,b)=>{
    const fp=Math.round(Math.sin(t*10)*9);
    wing(c,-4,-8,fp,.9,'#dc2626','#991b1b','#450a0a');
    tail(c,-20,6+b,1,7,5,t*2,['#dc2626','#7f1d1d','#fde047'],1);
    ds(c,SP('dhybrid'),2,-4+b,3.7);
  },
  tiger:(c,t,fl,b)=>{
    ds(c,SP('tiger'),0,-6+b,4.0);
    tail(c,-28,-14+b,2,8,5,t*2.2,['#f97316','#111827'],0);
    pr(c,30,10+b,Q*2,Q*2,'#fde047');pr(c,36,10+b,Q*2,Q*2,'#fde047');
  },
  trex:(c,t,fl,b)=>{
    ds(c,SP('trex'),0,-6+b,4.1);
    tail(c,-30,4+b,1,7,4,t*1.5,['#65a30d','#3f6212'],0);
    if(Math.floor(t*3)%4===0){pr(c,40,-6,Q*2,Q*2,'#fff');pr(c,46,-12,Q*2,Q*2,'#fde047')}
  },
  mammoth:(c,t,fl,b)=>{
    ds(c,SP('mammoth'),0,-4+b,4.2);
    if(Math.floor(t*4)%2){pr(c,-30,30,Q*3,Q*2,'#a8a29e');pr(c,30,30,Q*3,Q*2,'#a8a29e')}
  },
  yeti:(c,t,fl,b)=>{
    ds(c,SP('yeti'),0,-6+b,4.1);
    for(let i=0;i<8;i++){const o=t*2.4+i*.785;pr(c,Math.cos(o)*50,Math.sin(o)*36-6,Q*2,Q*2,i%2?'#e0f2fe':'#38bdf8')}
  },
  dragon_east:(c,t,fl,b)=>{
    const sp=fl?9:5;
    for(let s=20;s>=0;s--){
      const x=-s*10+24,y=Math.sin(t*sp+s*.5)*12*(.3+s/20),z=q(26-s*.75);
      pr(c,x-z/2-Q,y-z/2-Q,z+2*Q,z+2*Q,O);
      pr(c,x-z/2,y-z/2,z,z,s%2?'#10b981':'#059669');
      pr(c,x-z/2,y+z/2-Q*2,z,Q*2,'#fde68a');
      pr(c,x-Q,y-z/2-Q*2,Q*2,Q*2,'#fde047');
      if(s===4||s===12){pr(c,x-Q*2,y+z/2,Q*3,Q*4,O);pr(c,x-Q,y+z/2+Q*2,Q*3,Q*2,'#fef08a')}
    }
    ds(c,SP('deast'),28,Math.sin(t*sp)*2-2,4.0);
    pr(c,50,6+Math.sin(t*4)*3,Q*4,Q,'#fde047');pr(c,50,-6-Math.sin(t*4)*3,Q*4,Q,'#fde047');
  },
  dragon_west:(c,t,fl,b)=>{
    const fp=Math.round(Math.sin(t*(fl?12:7))*(fl?18:12));
    wing(c,-6,-10,fp*.85,1.0,'#991b1b','#7f1d1d','#450a0a');
    wing(c,-6,-10,fp,1.42,'#dc2626','#991b1b','#450a0a');
    tail(c,-28,6,2,9,5,t*2,['#dc2626','#450a0a'],0);
    ds(c,SP('wyvern'),4,-4+b,4.1);
    pr(c,50,6,Q*2,Q*2,'#fb923c');pr(c,56,9,Q*2,Q*2,'#fde047');
  },
  phoenix:(c,t,fl,b)=>{
    const fp=Math.round(Math.sin(t*(fl?13:8))*16),fc=['#bae6fd','#38bdf8'];
    wing(c,-2,-10,fp*.8,1.0,fc[1],'#1d4ed8','#e0f2fe');
    wing(c,-2,-10,fp,1.4,Math.floor(t*14)%2?fc[0]:'#60a5fa',fc[1],'#e0f2fe');
    [0,1,2].forEach(i=>tail(c,-20,10+i*5,i*2-2,9,6,t*3+i,[fc[i%2],'#60a5fa','#e0f2fe'],1));
    ds(c,SP('bird'),4,-4+b,3.9);
  },
  kitsune:(c,t,fl,b)=>{
    for(let i=0;i<9;i++)tail(c,-18,-2+b,(i-4)*1.4,9,6+i%3,t*2+i,['#f8fafc','#bae6fd','#38bdf8'],1);
    ds(c,SP('fox'),4,-4+b,4.0);
    for(let i=0;i<5;i++){const o=t*2.2+i*1.25;pr(c,Math.cos(o)*44,Math.sin(o)*24-18,Q*2,Q*2,Math.floor(t*10+i)%2?'#38bdf8':'#e0f2fe')}
  },
  venom:(c,t,fl,b)=>{
    pr(c,-28,-10+b,Q*28,Q*14,O);pr(c,-25,-7+b,Q*25,Q*11,'#7e22ce');pr(c,-25,-7+b,Q*25,Q*3,'#a855f7');
    pxRing(c,0,18,38,'#a3e635',.7,Q*2);
    for(let k=0;k<3;k++){
      const bx=(k-1)*16;let hx=0,hy=0;
      for(let j=0;j<=7;j++){const u=j/7;hx=bx+(k-1)*16*u+Math.sin(t*3+k*2+u*2)*10*u;hy=-10-u*40;pr(c,hx-Q,hy,Q*4,Q*3,j%2?'#a855f7':'#7e22ce')}
      pr(c,hx-Q*3,hy-Q*4,Q*7,Q*6,O);pr(c,hx-Q*3+2,hy-Q*4+2,Q*6,Q*4,'#9333ea');
      pr(c,hx-Q*2,hy-Q*3,Q*2,Q*2,'#bef264');pr(c,hx+Q,hy-Q*3,Q*2,Q*2,'#bef264');pr(c,hx,hy,Q*2,Q*2,'#fff');
    }
  },
  gas:(c,t,fl,b)=>{
    for(let i=0;i<10;i++){const o=t*2.5+i*.628,r=36+Math.sin(t*4+i)*4,z=Q*4;pr(c,Math.cos(o)*r-z/2,Math.sin(o)*r*.75-z/2+b,z,z,i%2?'#22d3ee':'#a5f3fc')}
    ds(c,SP('gasknight'),0,-6+b,3.9);
    pl(c,18,4+b,48,-20+b,'#0891b2',Q*3);pl(c,20,2+b,46,-18+b,'#a5f3fc',Q*2);
  }
};
const REP={rocket:1,cloud:1,funnel:1,donut:1,light:1};
const FLY={Rocket:['rocket'],Spin:['prop'],Smoke:['cloud','#f1f5f9','#9ca3af'],Flame:['fire'],Falcon:['wings','#fef3c7','#a16207'],Ice:['skate'],Sand:['cloud','#fde68a','#a16207'],Light:['light'],Ghost:['cloud','#e0e7ff','#818cf8',1],Magma:['boulder','#fde047','#c2410c'],Barrier:['boulder','#bbf7d0','#16a34a'],Love:['wings','#fbcfe8','#db2777'],Spider:['wings','#e5e7eb','#374151'],Sound:['wings','#fecdd3','#e11d48'],Blizzard:['funnel','#f0f9ff','#7dd3fc'],Gravity:['boulder','#c4b5fd','#4c1d95'],Dough:['donut'],Shadow:['cloud','#6d28d9','#1e0b3a',1],Gas:['cloud','#a5f3fc','#0891b2',1],Spirit:['wings','#fbcfe8','#7c3aed'],Dragon:['wings','#ef4444','#7f1d1d'],Venom:['wings','#c084fc','#581c87'],Phoenix:['wings','#bae6fd','#2563eb'],Mammoth:['boulder','#d6a461','#78350f']};
const fkind=()=>player.flight?(FLY[state.equippedFruit]||['wings','#e2e8f0','#475569']):null;
const FLD={
  rocket:(c,t)=>{const fl=Math.floor(t*20)%2;pr(c,-39,-15,Q*30,Q*15,O);pr(c,-36,-12,Q*28,Q*12,'#e2e8f0');pr(c,-36,0,Q*28,Q*4,'#94a3b8');pr(c,21,-9,Q*4,Q*8,O);pr(c,21,-6,Q*4,Q*5,'#ef4444');pr(c,-6,-9,Q*7,Q*6,'#0ea5e9');for(let i=0;i<4;i++)pr(c,-45-i*9,-6+(i%2)*3,Q*(5-i),Q*(4-i%2),fl?(i%2?'#fde047':'#f97316'):(i%2?'#f97316':'#fde047'))},
  cloud:(c,t,k)=>{for(let i=0;i<9;i++){const o=t*(2+i*.3)+i*1.7,r=8+(i%3)*8,z=Q*(8+i%3*3);pr(c,Math.cos(o)*r-z/2-Q,Math.sin(o)*r*.7-z/2-Q,z+2*Q,z+2*Q,O)}for(let i=0;i<9;i++){const o=t*(2+i*.3)+i*1.7,r=8+(i%3)*8,z=Q*(8+i%3*3);pr(c,Math.cos(o)*r-z/2,Math.sin(o)*r*.7-z/2,z,z,i%2?k[1]:k[2])}},
  funnel:(c,t,k)=>{for(let i=0;i<8;i++){const w=Q*(4+i*3),x=Math.sin(t*12+i)*5-w/2,y=24-i*9;pr(c,x-Q,y-Q,w+2*Q,Q*5,O);pr(c,x,y,w,Q*3,i%2?k[1]:k[2])}},
  donut:(c,t)=>{for(let a=0;a<24;a++){const an=a/24*TAU+t*6,x=Math.cos(an)*22,y=Math.sin(an)*22;pr(c,x-Q*3,y-Q*3,Q*6,Q*6,O)}for(let a=0;a<24;a++){const an=a/24*TAU+t*6,x=Math.cos(an)*22,y=Math.sin(an)*22;pr(c,x-Q*2,y-Q*2,Q*4,Q*4,Math.sin(an)<0?'#f472b6':'#d97706')}},
  light:(c,t)=>{const z=Math.floor(t*16)%2?Q*9:Q*8;pr(c,-z-Q,-z-Q,z*2+2*Q,z*2+2*Q,'#f59e0b');pr(c,-z,-z,z*2,z*2,'#fde047');pr(c,-z*.6,-z*.6,z*1.2,z*1.2,'#fff')}
};
const FLB={
  wings:(c,t,k)=>{const fp=Math.round(Math.sin(t*12)*14);wing(c,4,-12,fp*.8,.75,k[2],k[2],'#111827');wing(c,-4,-8,fp,1,k[1],k[2],'#111827')},
  fire:(c,t)=>{const fp=Math.round(Math.sin(t*14)*14),f=Math.floor(t*14)%2;wing(c,-4,-8,fp,1.1,f?'#fde047':'#fb923c','#ea580c','#7c2d12')},
  boulder:(c,t,k)=>{pr(c,-24,24,Q*24,Q*8,O);pr(c,-20,27,Q*20,Q*5,k[2]);pr(c,-12,27,Q*5,Q*2,k[1])}
};
const FLF={
  prop:(c,t)=>{const w=Math.abs(Math.cos(t*30))*40+6;pr(c,-1.5,-51,Q*2,Q*5,'#475569');pr(c,-w/2,-54,w,Q*2,'#e2e8f0')},
  skate:(c,t)=>{pr(c,-18,30,Q*14,Q*2,'#e0f2fe');pr(c,-18,33,Q*14,Q*2,'#38bdf8')}
};
function loc(c,yy,fn){const a=Math.atan2(player.dirY,player.dirX);c.save();c.translate(snap(player.x),snap(yy));c.scale(cos(a)<0?-1:1,1);c.imageSmoothingEnabled=false;fn(c,tm(),a);c.restore()}
function form(c,yy){const tf=TF[player.transformForm],k=fkind();if(!tf&&!(k&&REP[k[0]]))return false;loc(c,yy,(c,t)=>{const fl=player.flight?1:0,b=q(Math.sin(t*(fl?12:7))*3);if(tf)tf(c,t,fl,b);else{pr(c,-27,36,54,Q*2,'rgba(0,0,0,.35)');FLD[k[0]](c,t,k,b)}});return true}
function formBack(c,yy){if(TF[player.transformForm])return;const k=fkind();if(k&&FLB[k[0]])loc(c,yy,(c,t)=>FLB[k[0]](c,t,k))}
function formFront(c,yy,sc){const k=fkind();if(!TF[player.transformForm]&&k&&FLF[k[0]])loc(c,yy,(c,t)=>FLF[k[0]](c,t,k))}

function ground(c){for(const p of fx){if(p.k!=='dec')continue;const u=1-p.t/p.life;c.save();c.globalAlpha=u*.78;
  if(p.dk==='scorch'){pxCircle(c,p.x,p.y,p.s*.72,'rgba(12,8,6,0.75)');if(u>.6)pxCircle(c,p.x,p.y,p.s*.42,p.c)}
  else if(p.dk==='frost'){for(let i=0;i<6;i++){const an=i*1.047;pxLine(c,p.x,p.y,p.x+cos(an)*p.s,p.y+sin(an)*p.s,p.c,P32*2)}}
  else if(p.dk==='rune'){pxRing(c,p.x,p.y,p.s,p.c,u*.8,P32*2);pxRing(c,p.x,p.y,p.s*.65,p.c,u*.6,P32)}
  c.restore()}}
function air(c){for(const p of fx){if(p.k==='dec')continue;const u=Math.max(0,1-p.t/p.life);c.save();
  if(p.k==='after'){c.globalAlpha=u*.55;px(c,p.x-8,p.y-18,16,32,p.c);px(c,p.x-8,p.y-28,16,10,p.c)}
  else if(p.k==='flash'){c.globalAlpha=u*.32;c.fillStyle=p.c;c.fillRect(p.x-1800,p.y-1100,3600,2200)}
  else if(p.k==='wave'){const r=p.s*(1-u)**.6;pxRing(c,p.x,p.y,r,p.c,u,P32*(2+Math.floor(u*2)));pxRing(c,p.x,p.y,r*.86,'#fff',u*.65,P32)}
  else if(p.k==='pillar'){const w=snap(p.s*(u<.5?u*2:1)*.5+4);c.globalAlpha=u;px(c,p.x-w,p.y-640,w*2,640,p.c);px(c,p.x-w*.35,p.y-640,w*.7,640,'#fff')}
  else if(p.k==='sl'){c.globalAlpha=u;pxLine(c,p.x-cos(p.rot)*26,p.y-sin(p.rot)*26,p.x+cos(p.rot)*26,p.y+sin(p.rot)*26,p.c,P32*2)}
  else{const s=Math.max(P32,snap(p.s+p.grow*p.t));c.globalAlpha=u;
    if(p.sh==='s')pxLine(c,p.x,p.y,p.x-p.vx*.04,p.y-p.vy*.04,p.c,s);
    else if(p.sh==='h')hh(c,p.x,p.y,s,p.c,u);
    else if(p.sh==='n'){c.fillStyle=p.c;c.font='bold '+s*1.5+'px monospace';c.textAlign='center';c.fillText('♪',snap(p.x),snap(p.y))}
    else px(c,p.x-s/2,p.y-s/2,s,s,p.c)}
  c.restore()}}

function proj(c,p){
  const f=p.fx,[m,c1,c2,c3]=mo(f.key),a=Math.atan2(p.vy,p.vx),t=tm();
  c.save();c.imageSmoothingEnabled=false;
  const tl=Math.hypot(p.vx,p.vy)*.07;
  pxLine(c,p.x,p.y,p.x-cos(a)*tl,p.y-sin(a)*tl,c3,p.r*1.3);
  pxLine(c,p.x,p.y,p.x-cos(a)*tl*.78,p.y-sin(a)*tl*.78,c2,p.r*.85);
  pxLine(c,p.x,p.y,p.x-cos(a)*tl*.45,p.y-sin(a)*tl*.45,c1,p.r*.42);
  H[m](c,p.x,p.y,p.r,a,c1,c2,c3,t+p.x*.01);
  c.restore();return true;
}

function fxCustom(c,a,e,pct,c1,c2,c3,t){
  const fs=a.fxStyle;if(!fs)return;
  if(fs==='palm_judgment'){
    const dy=snap((1-Math.min(1,e*2.5))*-240);c.globalAlpha=pct;
    pxCircle(c,a.x,a.y+dy,a.r*.34,'#fde047','#a16207');
    for(let i=-2;i<=2;i++)px(c,a.x+i*a.r*.13-a.r*.05,a.y+dy-a.r*.42+Math.abs(i)*8,a.r*.1,a.r*.35,'#fef08a');
    pxRing(c,a.x,a.y,a.r*(.3+e*.7),'#fde047',pct,P32*3);
  }else if(fs==='meteor_rain'||fs==='dragon_orb_rain'){
    const fall=Math.max(0,1-e*2.4),mx=a.x-fall*160,my=a.y-fall*320;
    if(fall>0){pxLine(c,mx,my,mx+55,my-110,c2,P32*6);pxCircle(c,mx,my,15,c1,c3)}
    else{pxRing(c,a.x,a.y,a.r*e,c1,pct,P32*4);pxCircle(c,a.x,a.y,a.r*.45,c2,c3)}
  }else if(fs==='orbital_beams'){
    const w=snap(a.r*.28*pct+6);c.globalAlpha=pct;
    px(c,a.x-w,a.y-520,w*2,520,c2);px(c,a.x-w*.45,a.y-520,w*.9,520,c1);px(c,a.x-P32*2,a.y-520,P32*4,520,'#fff');
    pxRing(c,a.x,a.y,a.r*(.2+e*.8),c1,pct,P32*3);
  }else if(fs==='tornado'){
    for(let i=0;i<6;i++){const yy=a.y-i*24,rr=a.r*(.28+i*.11),ox=cos(t*14+i*1.1)*10;pxRing(c,a.x+ox,yy,rr,i%2?c1:c2,pct,P32*2)}
  }else if(fs==='tsunami'){
    for(let s=-1;s<=1;s+=2){cres(c,a.x+s*a.r*e*.6,a.y,a.r*.55,s>0?-1.1:Math.PI-1.1,s>0?1.1:Math.PI+1.1,P32*5,'#38bdf8','#e0f2fe')}
    pxRing(c,a.x,a.y,a.r*(.25+e*.75),'#e0f2fe',pct,P32*3);
  }else if(fs==='lightning_storm'){
    for(let i=0;i<5;i++){const ox=a.x+cos(i*1.7+t)*a.r*.45,oy=a.y+sin(i*1.7+t)*a.r*.45;jag(c,ox+(R()-.5)*36,oy-280,ox,oy,7,24,P32*3,c2,P32);pxCircle(c,ox,oy,12,c1,c3)}
  }else if(fs==='black_hole'){
    pxCircle(c,a.x,a.y,a.r*.3,'#05020d',c1);
    for(let i=0;i<8;i++){const an=i*.785-t*5,rr=a.r*(1-e*.7);pxLine(c,a.x+cos(an)*rr,a.y+sin(an)*rr,a.x+cos(an+.35)*rr*.4,a.y+sin(an+.35)*rr*.4,c2,P32*2)}
  }else if(fs==='hydra_fangs'){
    pxCircle(c,a.x,a.y,a.r*.65,'#581c87','#a3e635');
    for(let i=-1;i<=1;i++){const fx2=a.x+i*a.r*.36,fy2=a.y-e*18;px(c,fx2-6,fy2-22,12,24,'#bef264');px(c,fx2-2,fy2+2,4,8,'#fff')}
  }else if(fs==='frost_pillars'){
    for(let i=0;i<6;i++){const an=i/6*TAU,px2=a.x+cos(an)*a.r*.65,py2=a.y+sin(an)*a.r*.65,hh2=a.r*.45*Math.min(1,e*3);px(c,px2-8,py2-hh2,16,hh2,i%2?c1:c2)}
  }else if(fs==='quake_cracks'){
    for(let i=0;i<8;i++){const an=i*Math.PI/4;jag(c,a.x,a.y,a.x+cos(an)*a.r,a.y+sin(an)*a.r,5,14,P32*2,'#e0f2fe',P32)}
    pxRing(c,a.x,a.y,a.r*(.2+e*.8),'#fff',pct,P32*3);
  }
}

function aoe(c,a){
  const f=a.fx,[m,c1,c2,c3]=mo(f.key),pct=Math.max(0,a.life/a.maxLife),e=1-pct,t=tm(),nv=f.type==='nova';
  if(!a.fi){a.fi=1;init(a,m,c1,c2,nv)}
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=pct;
  A[m](c,a.x,a.y,a.r,e,c1,c2,c3,t,nv,hs(f.name));
  fxCustom(c,a,e,pct,c1,c2,c3,t);
  pxRing(c,a.x,a.y,a.r*(.25+e*.75),c1,pct,P32*4);
  pxRing(c,a.x,a.y,a.r*(nv?.35+e*.65:1),c2,pct*.7,P32*2);
  c.restore();return true;
}

function init(a,m,c1,c2,nv){
  const dk={flame:'scorch',rock:'scorch',bolt:'scorch',ice:'frost',void:'rune',star:'rune'}[m];
  if(dk)fx.push({k:'dec',dk,x:a.x,y:a.y,s:a.r*.78,life:2.2,t:0,c:c2});
  em(m,a.x,a.y,c1,c2,Math.min(34,14+a.r/8)|0,a.r/110);
  fx.push({k:'wave',x:a.x,y:a.y,s:a.r*1.08,life:.42,t:0,c:c2});
}

function cast(info,sk,changed){
  const [m,c1,c2]=mo(info.key),a=Math.atan2(player.dirY,player.dirX),hx=player.x+cos(a)*20,hy=player.y+sin(a)*20;
  P({x:hx,y:hy,sh:'sq',s:10,life:.18,grow:-24,c:c1});em(m,hx,hy,c1,c2,10,.8,a);
  if(sk.awakened){
    player.screenShake=Math.max(player.screenShake||0,sk.key==='V'||sk.type==='nova'?10:5);
    fx.push({k:'wave',x:player.x,y:player.y,s:95,life:.42,t:0,c:'#fde047'});
    fx.push({k:'wave',x:hx,y:hy,s:135,life:.52,t:0,c:c1});
    fx.push({k:'flash',x:hx,y:hy,life:.22,t:0,c:c1});
    em(m,hx,hy,'#fde047',c1,22,1.65,a);
    if(sk.key==='V'||sk.type==='nova'||sk.type==='aoe'){
      fx.push({k:'pillar',x:hx,y:hy,s:54,life:.6,t:0,c:'#fef08a'});
      fx.push({k:'dec',dk:'rune',x:player.x,y:player.y+12,s:88,life:1.1,t:0,c:c1});
    }
  }
  if(sk.type==='transform'&&changed){
    const f=player.transformForm||(player.buddhaForm?'buddha':null),fm=FM[f]||[m,c1,c2];
    player.screenShake=Math.max(player.screenShake||0,14);
    fx.push({k:'flash',x:player.x,y:player.y,life:.35,t:0,c:fm[2]});
    for(let i=0;i<3;i++)fx.push({k:'wave',x:player.x,y:player.y+8,s:120+i*65,life:.5+i*.12,t:-i*.1,c:i?fm[1]:fm[2]});
    fx.push({k:'pillar',x:player.x,y:player.y,s:65,life:.75,t:0,c:fm[1]});
    fx.push({k:'dec',dk:'rune',x:player.x,y:player.y+14,s:105,life:2.4,t:0,c:fm[2]});
    em(fm[0],player.x,player.y,fm[1],fm[2],48,2.9);
  }
  if(sk.type==='dash'||sk.type==='portal_dash'||sk.type==='control_x'){dT=.32;dM=[m,c1,c2]}
  if(sk.type==='flight'){fx.push({k:'wave',x:player.x,y:player.y,s:80,life:.35,t:0,c:c2});em(m,player.x,player.y,c1,c2,16,1.3)}
}
function set(o){CUR=o}
function hit(e,tk,src){
  if(!e||e._vf>performance.now()-90)return;e._vf=performance.now();
  const [m,c1,c2]=mo(tk||'Combat');em(m,e.x,e.y,c1,c2,8,1.05);
  fx.push({k:'wave',x:e.x,y:e.y,s:26+e.size*.45,life:.22,t:0,c:c1});
  if(src==='sword'||src==='melee'){const r=R()*TAU;fx.push({k:'sl',x:e.x,y:e.y,rot:r,life:.22,t:0,c:c1});fx.push({k:'sl',x:e.x,y:e.y,rot:r+1.6,life:.22,t:0,c:c2})}
}
function update(dt){
  for(let i=fx.length-1;i>=0;i--){const p=fx[i];p.t+=dt;if(p.t>=p.life){fx.splice(i,1);continue}if(p.k!=='p')continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;if(p.d){const q2=Math.max(0,1-p.d*dt);p.vx*=q2;p.vy*=q2}p.rot+=p.vr*dt}
  if(!state||!player)return;eT+=dt;
  if(eT>.028){eT=0;for(const p of projectiles){if(!p.fx||p.owner!=='player')continue;const [m,c1,c2]=mo(p.fx.key);em(m,p.x,p.y,c1,c2,1,.65,Math.atan2(p.vy,p.vx))}}
  if(dT>0){dT-=dt;aT+=dt;if(aT>.032&&dM){aT=0;fx.push({k:'after',x:player.x,y:player.y,life:.26,t:0,c:dM[2]});em(dM[0],player.x,player.y,dM[1],dM[2],2,.95,Math.atan2(player.dirY,player.dirX))}}
  if(player.flight&&Math.random()<dt*42){const [m,c1,c2]=mo(state.equippedFruit);em(m,player.x-player.dirX*10,player.y+14,c1,c2,2,.85,Math.atan2(player.dirY,player.dirX))}
  const f=player.buddhaForm?'buddha':player.transformForm;if(f&&FM[f]&&R()<dt*28){const [m,c1,c2]=FM[f],a=R()*TAU;em(m,player.x+cos(a)*28,player.y+sin(a)*24,c1,c2,1,.6)}
}
function remoteCast(x,y,dirX,dirY,key,type,basic,awakened){
  const [m,c1,c2]=mo(key||'Combat'),a=Math.atan2(dirY||0,dirX||1),hx=x+cos(a)*22,hy=y+sin(a)*22;
  if(basic){fx.push({k:'sl',x:hx,y:hy,rot:a,life:.2,t:0,c:c1});em(m,hx,hy,c1,c2,5,.75,a);return;}
  P({x:hx,y:hy,sh:'sq',s:11,life:.22,grow:-22,c:c1});em(m,hx,hy,c1,c2,awakened?24:14,awakened?1.5:1.15,a);
  fx.push({k:'wave',x:hx,y:hy,s:awakened?110:56,life:awakened?.48:.34,t:0,c:awakened?'#fde047':c2});
  if(awakened){fx.push({k:'pillar',x:hx,y:hy,s:46,life:.45,t:0,c:c1});fx.push({k:'wave',x,y,s:80,life:.38,t:0,c:c1});}
  if(type==='aoe'||type==='slam'||type==='quake'||type==='transform'){
    fx.push({k:'wave',x,y,s:110,life:.48,t:0,c:c1});fx.push({k:'pillar',x,y,s:44,life:.45,t:0,c:c2});em(m,x,y,c1,c2,22,1.7);
  }else if(type==='dash'||type==='portal_dash'||type==='control_x'){
    fx.push({k:'after',x,y,life:.28,t:0,c:c2});em(m,x,y,c1,c2,12,1.3,a);
  }else{
    fx.push({k:'sl',x:hx,y:hy,rot:a,life:.26,t:0,c:c1});
    for(let i=0;i<4;i++){const sp=240+i*55;P({x:hx,y:hy,vx:cos(a)*sp,vy:sin(a)*sp,s:6,life:.34,c:i%2?c1:c2,sh:'sq'})}
  }
}
function init2(){[projectiles,aoeZones,slashVFX].forEach(a=>{const o=a.push;a.push=function(){for(const x of arguments)if(CUR&&x&&!x.fx)x.fx=CUR;return o.apply(a,arguments)}})}
return{set,cast,remoteCast,hit,update,init:init2,proj,aoe,slash,form,formBack,formFront,ground,air,pxRing,pxCircle,pxLine}})();
VFX.init();
let _afTimer = 0;
function updateAutoFarm(dt) {
  if (!window._autoFarm || !state || !player) return;
  if (state.level >= MAX_LEVEL) {
    window._autoFarm = false;
    UIManager.toast(`Reached Max Level (${MAX_LEVEL})!`);
    return;
  }
  _afTimer += dt;
  if (_afTimer < 0.14) return;
  _afTimer = 0;
  if (!state.activeQuest) {
    const bestQ = [...QUESTS].reverse().find(q => state.level >= q.lv);
    if (bestQ) state.activeQuest = { id: bestQ.id, kills: 0 };
  }
  const q = state.activeQuest ? QUESTS.find(x => x.id === state.activeQuest.id) : null;
  const targets = enemies.filter(e => e.hp > 0 && e.respawn <= 0 && (!q || e.typeKey === q.target));
  const pool = targets.length ? targets : enemies.filter(e => e.hp > 0 && e.respawn <= 0);
  for (const e of pool.slice(0, 6)) {
    e.x = player.x + 55;
    e.y = player.y;
    e.vx = 0;
    e.vy = 0;
    damageEnemy(e, 999999, state.activeMode || 'melee', 0);
  }
}
/* ===================== VFX, COLLISIONS & COMBAT ===================== */
function spawnParticle(x, y, vx, vy, color, size = 4, life = 0.45) {
  if (state && !state.settings.particles && particles.length > 40) return;
  particles.push({ x, y, vx, vy, color, size, life, maxLife: life });
}

function spawnFloatingText(x, y, text, color = '#fff', size = 13) {
  floatingTexts.push({ x, y, text, color, size, life: 0.9, vy: -42 });
}

function resolveEntityCollisions(ent, radius) {
  // Solid Houses (AABB)
  for (const b of buildings) {
    const cx = Math.max(b.x, Math.min(ent.x, b.x + b.w));
    const cy = Math.max(b.y, Math.min(ent.y, b.y + b.h));
    const dx = ent.x - cx, dy = ent.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < radius) {
      if (dist > 0.001) {
        ent.x += (dx / dist) * (radius - dist);
        ent.y += (dy / dist) * (radius - dist);
      } else {
        ent.y -= radius;
      }
    }
  }
  // Solid Destructibles (Trees, Rocks, Crates)
  for (const d of destructibles) {
    if (d.respawn > 0) continue;
    const dx = ent.x - d.x, dy = ent.y - d.y;
    const dist = Math.hypot(dx, dy);
    const minDist = radius + d.r;
    if (dist < minDist && dist > 0.001) {
      ent.x += (dx / dist) * (minDist - dist);
      ent.y += (dy / dist) * (minDist - dist);
    }
  }
}

function damageDestructible(d, rawDmg) {
  if (d.respawn > 0) return;
  const dmg = Math.max(1, Math.floor(rawDmg));
  d.hp -= dmg;
  d.hitFlash = 0.12;
  const pCol = d.kind === 'tree' ? '#22c55e' : (d.kind === 'crate' ? '#d97706' : '#94a3b8');
  for (let i = 0; i < 6; i++) {
    spawnParticle(d.x, d.y, (Math.random()-0.5)*140, (Math.random()-0.5)*140, pCol, 4, 0.35);
  }
  AudioManager.play('hit');
  if (d.hp <= 0) {
    d.hp = 0;
    d.respawn = 40;
    const beliGain = d.kind === 'crate' ? 240 : 120;
    addXpAndBeli(15, beliGain);
    spawnFloatingText(d.x, d.y - 20, `+$${beliGain}`, '#4ade80', 12);
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      spawnParticle(d.x, d.y, Math.cos(a)*130, Math.sin(a)*130, pCol, 5, 0.45);
    }
    if (state.tutorialPhase && state.tutorialStep === 1) advanceTutorial(1);
  }
}

function damageEnemy(e, rawDmg, sourceType = 'melee', knock = 130, toolKey = null) {
  if (e.hp <= 0 || e.respawn > 0) return;
  if (!e || e.respawn > 0) return;
  if (e.typeKey === 'DonSwan' && !state.swanUnlocked) {
    if (!e._sealToastAt || performance.now() - e._sealToastAt > 2000) {
      e._sealToastAt = performance.now();
      UIManager.toast("Sealed! Talk to Trevor at Swan Mansion and give him a $1M+ fruit first!");
    }
    return;
  }
  if (e.typeKey === 'SaberExpert' && (!state.saberPuzzle || state.saberPuzzle.step < 5)) {
    if (!e._sealToastAt || performance.now() - e._sealToastAt > 2000) {
      e._sealToastAt = performance.now();
      UIManager.toast('Sealed! Complete the Saber Relic quest (Torch → Desert Cup → Ice Cave → Sick Man → Rich Man → Mob Leader) first!');
    }
    return;
  }
  const isCrit = Math.random() < 0.14;
  const parryMult = 1;
  let blkMult = 1;
  const isGbMove = knock >= 175 || sourceType === 'fruit';
  if (e.blkTime > 0) {
    if (isGbMove) {
      e.blkTime = 0; e.stunTimer = 1.1; blkMult = 1.25;
      spawnFloatingText(e.x, e.y - 36, 'GUARD BREAK!', '#fde047', 14);
      slashVFX.push({ x: e.x, y: e.y, ang: 0, r: e.size + 26, color: '#ef4444', life: 0.2, maxLife: 0.2, kind: 'ring' });
    } else {
      blkMult = 0.38;
      spawnFloatingText(e.x, e.y - 32, 'BLOCKED', '#38bdf8', 11);
    }
  }
  const dmg = Math.max(1, Math.floor(rawDmg * parryMult * blkMult * (isCrit ? 1.5 : 1) * (0.94 + Math.random() * 0.12)));
  if (!e.statuses) e.statuses = {};
  const tk = toolKey || state.equippedFruit;
  if (['Flame','Magma','Dragon','Phoenix','DarkStep'].includes(tk)) e.statuses.burn = 3.0;
  else if (['Ice','Blizzard','Yeti'].includes(tk)) e.statuses.freeze = 2.6;
  else if (['Rumble','Electric','Quake','Dark'].includes(tk)) { if (Math.random() < 0.45) e.statuses.shock = 0.85; }
  else if (['Venom','Gas'].includes(tk)) e.statuses.poison = 3.5;
  e.hp = Math.max(0, e.hp - dmg);
  e.hitFlash = 0.14;
  if (e.isBoss && !e._syncingRemote && window.OnlineManager && OnlineManager.emitBossHit) {
    OnlineManager.emitBossHit(e);
  }
  player.hitStreak = (player.hitStreak || 0) + 1;
  player.comboDmg = (player.comboDmg || 0) + dmg;
  player.comboTimer = 2.1;
  e.aggro = true;
  e.lastHitSource = sourceType;
  e.lastHitToolKey = toolKey || (sourceType === 'fruit' ? state.equippedFruit : sourceType === 'sword' ? state.equippedSword : state.equippedStyle);
  if (e.spd > 0) {
    const ang = Math.atan2(e.y - player.y, e.x - player.x);
    e.vx += Math.cos(ang) * knock * (e.isBoss ? 0.25 : 1);
    e.vy += Math.sin(ang) * knock * (e.isBoss ? 0.25 : 1);
  }

  AudioManager.play('hit');
  if (isCrit) player.screenShake = Math.max(player.screenShake, 4);
  spawnFloatingText(e.x + (Math.random()-0.5)*16, e.y - e.size, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#fde047' : '#fff', isCrit ? 17 : 13);

  for (let i = 0; i < 7; i++) {
    spawnParticle(e.x, e.y, (Math.random()-0.5)*180, (Math.random()-0.5)*180, isCrit ? '#fde047' : '#ffffff', 3.5, 0.25);
  }

  if (state.haki.enhActive && (sourceType === 'melee' || sourceType === 'sword')) {
    state.haki.enhXp += 4;
    if (state.haki.enhXp >= 100 * state.haki.enhLv && state.haki.enhLv < 5) {
      state.haki.enhXp = 0; state.haki.enhLv++;
      UIManager.toast(`Enhancement Haki reached Stage ${state.haki.enhLv}!`);
    }
  }

  if (!e.aggro && e.spd > 0) {
    e.aggro = true;
    spawnFloatingText(e.x, e.y - 32, '!', '#fde047', 15);
  }
  if (e.spd > 0 && !e.isBoss) {
    enemies.forEach(ally => {
      if (ally !== e && ally.respawn === 0 && !ally.aggro && ally.spd > 0 && ally.islandId === e.islandId && Math.hypot(ally.x - e.x, ally.y - e.y) < 220) {
        ally.aggro = true;
        spawnFloatingText(ally.x, ally.y - 30, '!', '#fde047', 13);
      }
    });
  }
  if (e.hp <= 0) {
    e.hp = 0;
    if (e.isBoss) {
      e.respawn = 150;
    } else if (state.currentSea === 2 || (e.lv || 1) > 700) {
      const t2 = Math.max(0, Math.min(1, ((e.lv || 700) - 700) / 800));
      e.respawn = Math.round((13 + t2 * 7) * 10) / 10;
    } else {
      const t1 = Math.max(0, Math.min(1, ((e.lv || 1) - 1) / 699));
      e.respawn = Math.round((8 + t1 * 5) * 10) / 10;
    }
    e.telegraph = null;
    e.windup = null;
    addXpAndBeli(e.xp, e.beli);
    const bGain = e.isBoss ? Math.floor(8000 + e.lv * 180) : Math.floor(150 + e.lv * 12);
    state.bounty = (state.bounty || 0) + bGain;
    const mastXp = Math.max(15, Math.floor(e.xp * 0.85));
    awardMasteryXp(e.lastHitSource || 'melee', e.lastHitToolKey, mastXp);
    spawnFloatingText(e.x, e.y - 28, `+$${e.beli}`, '#4ade80', 13);
    if (state.tutorialPhase && state.tutorialStep === 2 && e.typeKey === 'Dummy') advanceTutorial(2);

    if (!e.isBoss && ENEMY_TYPES[e.typeKey]?.mat && Math.random() < 0.28) {
      const mat = ENEMY_TYPES[e.typeKey].mat;
      state.materials[mat] = (state.materials[mat] || 0) + 1;
    }
    if (state.currentSea === 2) {
      state.s2KillsForV3 = (state.s2KillsForV3 || 0) + 1;
      if (window.isNightTime) state.ghoulNightKills = (state.ghoulNightKills || 0) + 1;
      if (state.flowerQuestActive && state.flowers && !state.flowers.yellow && !e.isBoss && Math.random() < 0.28) {
        state.flowers.yellow = true;
        UIManager.toast('🌼 Found the Yellow Flower!');
      }
    }
    if (!e.isBoss && e.summonedOnly) {
      const idx = enemies.indexOf(e);
      if (idx !== -1) enemies.splice(idx, 1);
      if (e.isRaidMob && window.fruitRaid && window.fruitRaid.active) {
        const rem = enemies.some(m => m.isRaidMob && m.respawn === 0 && m.hp > 0);
        if (!rem) advanceFruitRaidIsland();
      }
    }

    if (e.isBoss) {
      player.screenShake = 10;
      state.bossesDefeated[e.typeKey] = (state.bossesDefeated[e.typeKey] || 0) + 1;
      AudioManager.play('quest');
      const bDef = BOSS_TYPES[e.typeKey];
      if (e.isRushBoss) {
        const idx = enemies.indexOf(e);
        if (idx !== -1) enemies.splice(idx, 1);
      }
      bDef.drops.forEach(dr => {
        if (Math.random() <= dr.chance) {
          if (dr.type === 'sword' && !state.ownedSwords.includes(dr.id)) {
            state.ownedSwords.push(dr.id); UIManager.toast(`BOSS DROP: ${SWORDS[dr.id].name}!`);
          } else if (dr.type === 'gun' && !(state.ownedGuns || []).includes(dr.id)) {
            state.ownedGuns = state.ownedGuns || []; state.gunMastery = state.gunMastery || {};
            state.ownedGuns.push(dr.id); state.gunMastery[dr.id] = { lv: 1, xp: 0 }; UIManager.toast(`BOSS DROP: ${GUNS[dr.id].name}!`);
          } else if (dr.type === 'acc' && !state.ownedAccessories.includes(dr.id)) {
            state.ownedAccessories.push(dr.id); UIManager.toast(`BOSS DROP: ${ACCESSORIES[dr.id].name}!`);
          } else if (dr.type === 'mat') {
            state.materials[dr.id] = (state.materials[dr.id] || 0) + 2;
          } else if (dr.type === 'key') {
            state.keys = state.keys || {}; state.keys[dr.id] = true;
            UIManager.toast(`KEY DROP: ${dr.id}!`);
          } else if (dr.type === 'frag') {
            state.fragments = (state.fragments || 0) + (dr.amt || 500);
            UIManager.toast(`+${(dr.amt || 500).toLocaleString()} Fragments!`);
          }
        }
      });
      if (e.typeKey === 'IceAdmiralS1' && state.sea2QuestStep < 2) {
        state.sea2QuestStep = 2;
        UIManager.toast('Ice Admiral defeated! Return to Experienced Captain in Middle Town!');
      }
      if (e.isRaidBoss) {
        state.fragments = (state.fragments || 0) + 1000;
        state.raidsCleared = (state.raidsCleared || 0) + 1;
        const idx = enemies.indexOf(e);
        if (idx !== -1) enemies.splice(idx, 1);
        for (let i = enemies.length - 1; i >= 0; i--) { if (enemies[i].isRaidMob) enemies.splice(i, 1); }
        const rx = window.fruitRaid?.returnX, ry = window.fruitRaid?.returnY, rNpc = window.fruitRaid?.npcId;
        if (window.fruitRaid) window.fruitRaid.active = false;
        UIManager.toast('🔥 5-ISLAND RAID CLEARED! +1,000 Fragments! Returning to Awakening Lab...');
        setTimeout(() => {
          if (rx && ry) { player.x = rx; player.y = ry; }
          if (rNpc) { const n = npcs.find(x => x.id === rNpc); if (n) openNPCDialog(n); }
        }, 1200);
      }
      if (e.typeKey === 'FactoryCore') {
        const fKeys = Object.keys(FRUITS);
        const fk = fKeys[Math.floor(Math.random() * fKeys.length)];
        state.physicalFruits.push({ id: `pf_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, fruitKey: fk });
        UIManager.toast(`🏭 FACTORY BREACHED! Obtained ${FRUITS[fk].icon} ${FRUITS[fk].name}!`);
      }
      if (e.summonedOnly) {
        const idx = enemies.indexOf(e);
        if (idx !== -1) enemies.splice(idx, 1);
      }
    }
    if (e.islandId === 'cursed_ship') {
      const ect = e.isBoss ? 50 : 10;
      state.ectoplasm = (state.ectoplasm || 0) + ect;
      if (e.isBoss) UIManager.toast(`+${ect} Ectoplasm!`);
    }

    if (e.isRushBoss && bossRush.active) {
      bossRush.kills++;
      bossRush.idx++;
      const dStats = getDerivedStats();
      state.hp = Math.min(dStats.maxHp, state.hp + dStats.maxHp * 0.35);
      state.energy = Math.min(dStats.maxEn, state.energy + dStats.maxEn * 0.5);
      if (bossRush.idx < bossRush.queue.length) {
        UIManager.toast(`Wave ${bossRush.idx}/${bossRush.queue.length} cleared! Next boss incoming...`);
        setTimeout(() => { if (bossRush.active && state && state.hp > 0) spawnBossRushWave(); }, 1500);
      } else {
        UIManager.toast('🏆 Final Wave Cleared! Returning to Fountain City...');
        setTimeout(() => { if (bossRush.active && state && state.hp > 0) exitBossRush(true); }, 1600);
      }
    }
    if (state.activeQuest) {
      const q = QUESTS.find(qq => qq.id === state.activeQuest.id);
      if (q && q.target === e.typeKey) {
        state.activeQuest.kills++;
        if (state.activeQuest.kills >= q.req) {
          addXpAndBeli(q.xp, Math.floor(q.beli * 3.5));
          if (!state.completedQuests.includes(q.id)) state.completedQuests.push(q.id);
          AudioManager.play('quest');
          if (state.autoRepeatQuest) {
            state.activeQuest = { id: q.id, kills: 0 };
            UIManager.toast(`Quest Complete & Auto-Repeated: ${q.name}! +${q.xp} XP`);
          } else {
            state.activeQuest = null;
            UIManager.toast(`Quest Complete: ${q.name}! +${q.xp} XP, +$${q.beli}`);
          }
          checkFirstSeaCompletion();
          SaveManager.save();
        }
      }
    }
  }
}

function selectActiveMode(mode) {
  if (mode === 'fruit' && !state.equippedFruit) { UIManager.toast('No Blox Fruit equipped!'); return; }
  if (mode === 'sword' && !state.equippedSword) { UIManager.toast('No Sword equipped!'); return; }
  if (mode !== 'fruit' && player.flight) {
    player.flight = null;
    UIManager.toast('Flight ended.');
  }
  state.activeMode = mode;
  AudioManager.play('click');
}

function getFruitSkills(key) {
  const f = FRUITS[key];
  if (!f) return [];
  let base = f.skills || [];
  if (key === 'Dragon') {
    if (player.transformForm === 'dragon_east') base = f.transformedEast;
    else if (player.transformForm === 'dragon_west') base = f.transformedWest;
    else if (player.transformForm === 'dragon_hybrid') base = f.hybridSkills;
  } else if (player.transformForm && f.transformedSkills) {
    base = f.transformedSkills;
  }
  const awkList = (typeof state !== 'undefined' && state && state.awakenedMoves && state.awakenedMoves[key]) || [];
  const awkMap = (typeof AWAKENED_MOVES !== 'undefined' && AWAKENED_MOVES[key]) || null;
  if (!awkList.length || !awkMap) return base;
  return base.map(sk => {
    if (!awkList.includes(sk.key) || !awkMap[sk.key]) return sk;
    return Object.assign({}, sk, awkMap[sk.key], { awakened: true });
  });
}

function getActiveToolInfo() {
  if (state.activeMode === 'fruit' && state.equippedFruit) {
    const k = state.equippedFruit, def = FRUITS[k], m = state.fruitMastery[k] || { lv: 1, xp: 0 };
    return { mode:'fruit', src:'fruit', key:k, def, skills: getFruitSkills(k), m, power: getDerivedStats().fruitPower };
  }
  if (player.portalEscape > 0) {
    player.portalEscape = 0;
    UIManager.toast('Exited Parallel Dimension.');
  }
  if ((player.transformForm && player.transformForm !== 'buddha' && player.transformForm !== 'dragon_hybrid') && state.activeMode !== 'fruit') {
    state.activeMode = 'fruit';
  }
  if (state.activeMode === 'sword' && state.equippedSword) {
    const k = state.equippedSword, def = SWORDS[k], m = state.swordMastery[k] || { lv: 1, xp: 0 };
    return { mode:'sword', src:'sword', key:k, def, skills: def.skills || [], m, power: getDerivedStats().swordDmg };
  }
  const k = state.equippedStyle || 'Combat', def = STYLES[k], m = state.styleMastery[k] || { lv: 1, xp: 0 };
  return { mode:'style', src:'melee', key:k, def, skills: def.skills || [], m, power: getDerivedStats().meleeDmg };
}

function performBasicAttack() {
  if (player.flight) return;
  if (player.atkCd > 0 || state.inBoat || player.dashTimer > 0) return;
  player.comboStep = ((player.comboStep || 0) + 1) % 4;
  const d = getDerivedStats();
  const reachMult = player.buddhaForm ? 1.7 : 1;
  const aimAng = Math.atan2(player.dirY, player.dirX);

  if (state.activeMode === 'sword' && state.equippedSword) {
    const sw = SWORDS[state.equippedSword];
    player.combo = (player.combo + 1) % 4;
    const isFinisher = player.combo === 3;
    player.atkCd = isFinisher ? sw.speed * 1.15 : sw.speed * 0.86;
    player.swingTimer = 0.18;
    AudioManager.play('sword');
    const reach = sw.range * reachMult * (isFinisher ? 1.18 : 1);
    slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: reach, color: state.haki.enhActive ? (typeof getActiveHakiHex==='function'?getActiveHakiHex():'#a855f7') : sw.color, life: 0.18, maxLife: 0.18, kind: isFinisher ? 'ring' : 'arc' });

    let hitAny = false;
    enemies.forEach(e => {
      if (e.respawn > 0) return;
      const dist = Math.hypot(e.x - player.x, e.y - player.y);
      if (dist <= reach + e.size) {
        const ang = Math.atan2(e.y - player.y, e.x - player.x);
        let diff = Math.abs(ang - aimAng);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= 1.35 || dist < 38 || isFinisher) {
          damageEnemy(e, d.swordDmg * (isFinisher ? 1.42 : 1), 'sword', isFinisher ? 220 : 105, state.equippedSword);
          hitAny = true;
        }
      }
    });
    if (hitAny && isFinisher) { player.hitStop = 0.038; player.screenShake = Math.max(player.screenShake, 4.5); }
    destructibles.forEach(ds => {
      if (ds.respawn === 0 && Math.hypot(ds.x - player.x, ds.y - player.y) <= reach + ds.r) damageDestructible(ds, d.swordDmg);
    });
  } else if (state.activeMode === 'fruit' && state.equippedFruit) {
    const f = FRUITS[state.equippedFruit];
    if (state.equippedFruit === 'Portal') {
      player.atkCd = 0.6;
      player.vx += player.dirX * 420; player.vy += player.dirY * 420;
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: 50, color: f.color, life: 0.2, maxLife: 0.2, kind: 'ring' });
      AudioManager.play('click');
      return;
    }
    if (state.equippedFruit === 'Spirit') {
      player.atkCd = 0.28;
      player.swingTimer = 0.16;
      player._spiritAlt = !player._spiritAlt;
      const isFire = player._spiritAlt;
      const spAng = player.animTime * 2.4 + (isFire ? 0 : Math.PI);
      const sx = player.x + Math.cos(spAng) * 34;
      const sy = (player.y - player.z) - 18 + Math.sin(spAng) * 14;
      const aimX = player.x + Math.cos(aimAng) * 320, aimY = player.y + Math.sin(aimAng) * 320;
      const sAng = Math.atan2(aimY - sy, aimX - sx);
      projectiles.push({
        x: sx, y: sy,
        vx: Math.cos(sAng) * 620, vy: Math.sin(sAng) * 620,
        r: 11, color: isFire ? '#f97316' : '#38bdf8', dmg: d.fruitPower * 0.95,
        life: 0.9, owner: 'player', src: 'fruit', toolKey: 'Spirit',
        status: isFire ? 'burn' : 'shock'
      });
      AudioManager.play('fruit');
      return;
    }
    if (state.equippedFruit === 'Falcon') {
      player.atkCd = 0.26;
      player.swingTimer = 0.16;
      [-0.14, 0, 0.14].forEach(off => {
        const a = aimAng + off;
        projectiles.push({
          x: player.x + Math.cos(a) * 18, y: player.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 660, vy: Math.sin(a) * 660,
          r: 8, color: '#f59e0b', dmg: d.fruitPower * 0.36,
          life: 0.75, owner: 'player', src: 'fruit', toolKey: 'Falcon'
        });
      });
      AudioManager.play('fruit');
      return;
    }
    if (state.equippedFruit === 'Dragon' && (player.transformForm === 'dragon_east' || player.transformForm === 'dragon_west')) {
      player.atkCd = 0.22;
      player.fury = Math.min(100, player.fury + 3);
      AudioManager.play('fruit');
      const bCol = player.transformForm === 'dragon_east' ? '#f97316' : '#ef4444';
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: 190, color: bCol, life: 0.22, maxLife: 0.22, kind: 'beam' });
      for (let i = 1; i <= 5; i++) {
        const bx = player.x + Math.cos(aimAng) * i * 36, by = player.y + Math.sin(aimAng) * i * 36;
        spawnParticle(bx, by, (Math.random()-0.5)*70, (Math.random()-0.5)*70, '#fde047', 7, 0.3);
        enemies.forEach(e => {
          if (e.respawn === 0 && Math.hypot(e.x - bx, e.y - by) <= e.size + 42) damageEnemy(e, d.fruitPower * 0.65, 'fruit', 70, 'Dragon');
        });
      }
      return;
    }
    const isAwkDark = state.equippedFruit === 'Dark' && (state.awakenedMoves?.Dark?.length || 0) > 0;
    const isAwkFlame = state.equippedFruit === 'Flame' && (state.awakenedMoves?.Flame?.length || 0) > 0;
    if (isAwkDark) {
      player.combo = (player.combo + 1) % 3;
      const fin = player.combo === 2;
      player.atkCd = fin ? 0.32 : 0.23;
      player.swingTimer = 0.2;
      AudioManager.play('sword');
      const reach = fin ? 128 : 108;
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: reach, color: fin ? '#a855f7' : '#581c87', life: 0.24, maxLife: 0.24, kind: fin ? 'ring' : 'arc' });
      for (let i = 0; i < (fin ? 10 : 6); i++) {
        const a = aimAng + (Math.random() - 0.5) * 1.4;
        spawnParticle(player.x + Math.cos(a) * reach * 0.55, player.y + Math.sin(a) * reach * 0.55, Math.cos(a)*95, Math.sin(a)*95, fin ? '#c084fc' : '#6b21a8', 5.5, 0.32);
      }
      if (fin) {
        projectiles.push({
          x: player.x + Math.cos(aimAng)*24, y: player.y + Math.sin(aimAng)*24,
          vx: Math.cos(aimAng)*540, vy: Math.sin(aimAng)*540,
          r: 18, color: '#9333ea', dmg: d.fruitPower * 1.18, life: 0.45, owner: 'player', src: 'fruit', toolKey: 'Dark'
        });
      }
      enemies.forEach(e => {
        if (e.respawn > 0) return;
        const dist = Math.hypot(e.x - player.x, e.y - player.y);
        if (dist <= reach + e.size) {
          const ang = Math.atan2(e.y - player.y, e.x - player.x);
          let diff = Math.abs(ang - aimAng); if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff <= 1.45 || dist < 42 || fin) damageEnemy(e, d.fruitPower * (fin ? 1.25 : 1.05), 'fruit', fin ? 175 : 95, 'Dark');
        }
      });
      destructibles.forEach(ds => {
        if (ds.respawn === 0 && Math.hypot(ds.x - player.x, ds.y - player.y) <= reach + ds.r) damageDestructible(ds, d.fruitPower * 1.1);
      });
      return;
    }
    if (isAwkFlame) {
      player.combo = (player.combo + 1) % 3;
      const fin = player.combo === 2;
      player.atkCd = fin ? 0.30 : 0.22;
      player.swingTimer = 0.19;
      AudioManager.play('fruit');
      const reach = fin ? 118 : 100;
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: reach, color: fin ? '#fde047' : '#f97316', life: 0.22, maxLife: 0.22, kind: fin ? 'ring' : 'arc' });
      for (let i = 0; i < (fin ? 10 : 6); i++) {
        const a = aimAng + (Math.random() - 0.5) * 1.2;
        spawnParticle(player.x + Math.cos(a) * reach * 0.5, player.y + Math.sin(a) * reach * 0.5, Math.cos(a)*105, Math.sin(a)*105, i % 2 === 0 ? '#f97316' : '#fde047', 5.5, 0.3);
      }
      if (fin) {
        projectiles.push({
          x: player.x + Math.cos(aimAng)*22, y: player.y + Math.sin(aimAng)*22,
          vx: Math.cos(aimAng)*620, vy: Math.sin(aimAng)*620,
          r: 15, color: '#f97316', dmg: d.fruitPower * 1.15, life: 0.55, owner: 'player', src: 'fruit', toolKey: 'Flame'
        });
      }
      enemies.forEach(e => {
        if (e.respawn > 0) return;
        const dist = Math.hypot(e.x - player.x, e.y - player.y);
        if (dist <= reach + e.size) {
          const ang = Math.atan2(e.y - player.y, e.x - player.x);
          let diff = Math.abs(ang - aimAng); if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff <= 1.38 || dist < 40 || fin) damageEnemy(e, d.fruitPower * (fin ? 1.2 : 1.02), 'fruit', fin ? 160 : 95, 'Flame');
        }
      });
      destructibles.forEach(ds => {
        if (ds.respawn === 0 && Math.hypot(ds.x - player.x, ds.y - player.y) <= reach + ds.r) damageDestructible(ds, d.fruitPower * 1.08);
      });
      return;
    }
    const canM1 = f.m1 && (state.equippedFruit !== 'Buddha' || player.buddhaForm);
    if (!canM1) {
      player.atkCd = 0.35;
      UIManager.toast(state.equippedFruit === 'Buddha' ? 'Transform [Z] to use Buddha M1, or switch to Style [1]!' : `${f.name} has no M1! Use Z/X/C/V/F or Style [1] / Sword [3].`);
      return;
    }
    player.atkCd = 0.28;
    player.swingTimer = 0.18;
    AudioManager.play('fruit');
    const reach = (state.equippedFruit === 'Buddha' ? 120 : (player.transformForm ? 115 : 85)) * (player.buddhaForm ? 1.35 : 1);
    slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: reach, color: f.color, life: 0.22, maxLife: 0.22, kind: f.cat === 'Beast' ? 'claw' : 'arc' });
    for (let i = 0; i < 6; i++) {
      const a = aimAng + (Math.random() - 0.5) * 1.1;
      spawnParticle(player.x + Math.cos(a) * reach * 0.6, player.y + Math.sin(a) * reach * 0.6, Math.cos(a)*80, Math.sin(a)*80, f.color, 5, 0.28);
    }
    enemies.forEach(e => {
      if (e.respawn > 0) return;
      const dist = Math.hypot(e.x - player.x, e.y - player.y);
      if (dist <= reach + e.size) {
        const ang = Math.atan2(e.y - player.y, e.x - player.x);
        let diff = Math.abs(ang - aimAng);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff <= 1.35 || dist < 40) damageEnemy(e, d.fruitPower * 0.95, 'fruit', 110, state.equippedFruit);
      }
    });
    destructibles.forEach(ds => {
      if (ds.respawn === 0 && Math.hypot(ds.x - player.x, ds.y - player.y) <= reach + ds.r) damageDestructible(ds, d.fruitPower * 0.95);
    });
  } else {
    const st = STYLES[state.equippedStyle];
    player.combo = (player.combo + 1) % 4;
    const isFinisher = player.combo === 3;
    player.atkCd = isFinisher ? st.speed * 1.15 : st.speed * 0.85;
    player.swingTimer = 0.16;
    AudioManager.play('punch');
    const reach = (isFinisher ? 72 : 60) * reachMult;
    const punchCol = state.haki.enhActive ? (typeof getActiveHakiHex==='function'?getActiveHakiHex():'#c084fc') : st.color;
    slashVFX.push({ x: player.x + Math.cos(aimAng)*26, y: player.y + Math.sin(aimAng)*26, ang: aimAng, r: reach * 0.72, color: punchCol, life: 0.16, maxLife: 0.16, kind: isFinisher ? 'ring' : 'jab' });

    let hitAny = false;
    enemies.forEach(e => {
      if (e.respawn > 0) return;
      const dist = Math.hypot(e.x - player.x, e.y - player.y);
      if (dist <= reach + e.size) {
        damageEnemy(e, d.meleeDmg * (isFinisher ? 1.45 : 1), 'melee', isFinisher ? 225 : 95, state.equippedStyle);
        hitAny = true;
      }
    });
    if (hitAny && isFinisher) { player.hitStop = 0.038; player.screenShake = Math.max(player.screenShake, 4.5); }
    destructibles.forEach(ds => {
      if (ds.respawn === 0 && Math.hypot(ds.x - player.x, ds.y - player.y) <= reach + ds.r) damageDestructible(ds, d.meleeDmg);
    });
  }
}

function useActiveSkill(idx) {
  if (state.inBoat || player.dashTimer > 0) return;
  const info = getActiveToolInfo();
  const _kn = ['Z', 'X', 'C', 'V', 'F']; const sk = (info.skills || []).find(s => s.key === _kn[idx]) || null;
  if (!sk) return;
  const keyNames = ['Z', 'X', 'C', 'V', 'F'];
  if (info.m.lv < sk.req) {
    UIManager.toast(`${info.def.name} [${sk.key || keyNames[idx]}] requires Mastery ${sk.req}!`);
    return;
  }
  const cdKey = 'sk' + idx;
  const cdMap = player.toolCds[state.activeMode || 'style'] || player.toolCds.style;
  if (cdMap[cdKey] > 0) return;

  // Toggle off active continuous flight if pressing F again
  if (sk.type === 'flight' && player.flight && player.flight.skillName === sk.name) {
    player.flight = null;
    cdMap[cdKey] = 1.5;
    UIManager.toast(`${sk.name} ended.`);
    return;
  }
  if (player.flight) {
    UIManager.toast('Cannot use moves while flying! Press F or switch weapon to land.');
    return;
  }

  if (state.energy < sk.en) { UIManager.toast('Not enough Energy!'); return; }
  if (player.portalEscape > 0 && sk.type !== 'portal_escape') {
    player.portalEscape = 0;
  }

  state.energy -= sk.en;
  cdMap[cdKey] = sk.cd;
  AudioManager.play(info.src === 'fruit' ? 'fruit' : (info.src === 'sword' ? 'sword' : 'punch'));
  const isAwk = state.activeMode === 'fruit' && state.equippedFruit && state.awakenedMoves && state.awakenedMoves[state.equippedFruit]?.includes(sk.key);
  const baseDmg = info.power * sk.dmg * (isAwk ? 1.35 : 1);
  const col = info.def.color || '#38bdf8';
  const aimAng = Math.atan2(player.dirY, player.dirX);
  const d = getDerivedStats();

  // ---- TRANSFORMATIONS ----
  if (sk.type === 'transform') {
    if (info.key === 'Buddha') {
      player.buddhaForm = !player.buddhaForm;
      player.transformForm = player.buddhaForm ? 'buddha' : null;
      player.buddhaTimer = player.buddhaForm ? 60 : 0;
      player.screenShake = 8;
      UIManager.toast(player.buddhaForm ? 'Buddha Transformation Activated!' : 'Returned to normal form.');
      slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 140, color: '#facc15', life: 0.4, maxLife: 0.4, kind: 'ring' });
    } else if (info.key === 'Dragon') {
      if (player.transformForm === 'dragon_east' || player.transformForm === 'dragon_west' || player.transformForm === 'dragon_hybrid') {
        player.transformForm = null;
        player.flight = null;
        UIManager.toast('Returned to Human Form.');
      } else if (player.fury >= 95) {
        player.transformForm = state.dragonVariant === 'east' ? 'dragon_east' : 'dragon_west';
        player.fury = Math.max(40, player.fury - 20);
        player.screenShake = 12;
        UIManager.toast(state.dragonVariant === 'east' ? '🐉 EASTERN DRAGON TRANSFORM!' : '🐲 WESTERN DRAGON TRANSFORM!');
        slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 190, color: state.dragonVariant === 'east' ? '#38bdf8' : '#ef4444', life: 0.5, maxLife: 0.5, kind: 'ring' });
      } else if (player.fury >= 50) {
        player.transformForm = 'dragon_hybrid';
        player.fury = Math.max(20, player.fury - 15);
        player.screenShake = 8;
        UIManager.toast('🐉 Dragon Hybrid Form Activated!');
        slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 130, color: '#f97316', life: 0.4, maxLife: 0.4, kind: 'ring' });
      } else {
        UIManager.toast('Need 50% Fury for Hybrid or 100% Fury for Full Dragon!');
        cdMap[cdKey] = 0.5;
        return;
      }
    } else {
      const tType = info.def.transformType || info.key.toLowerCase();
      if (player.transformForm === tType) {
        player.transformForm = null;
        player.flight = null;
        UIManager.toast(`Reverted ${info.def.name} Transformation.`);
      } else {
        player.transformForm = tType;
        player.screenShake = 10;
        UIManager.toast(`${info.def.icon} ${info.def.name} Transformation Activated!`);
        slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 150, color: col, life: 0.45, maxLife: 0.45, kind: 'ring' });
        for (let i = 0; i < 20; i++) {
          const a = (Math.PI * 2 * i) / 20;
          spawnParticle(player.x, player.y, Math.cos(a)*200, Math.sin(a)*200, col, 6, 0.5);
        }
      }
    }
    return;
  }

  // ---- CONTINUOUS FLIGHT [F] ----
  if (sk.type === 'flight') {
    player.flight = {
      skillName: sk.name, speed: sk.speed || 460, color: col,
      dmg: baseDmg, trailDmg: !!sk.trailDmg, dropBombs: !!sk.dropBombs,
      healSec: sk.healSec || 0, tickCd: 0
    };
    UIManager.toast(`✈️ ${sk.name} Activated! (Press [F] again to stop)`);
    slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 75, color: col, life: 0.25, maxLife: 0.25, kind: 'ring' });
    return;
  }

  // ---- PORTAL SPECIAL MOVES ----
  if (sk.type === 'portal_dash') {
    player.vx += Math.cos(aimAng) * 650; player.vy += Math.sin(aimAng) * 650;
    player.invuln = 0.4;
    slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: 95, color: '#06b6d4', life: 0.3, maxLife: 0.3, kind: 'ring' });
    aoeZones.push({ x: player.x + Math.cos(aimAng)*95, y: player.y + Math.sin(aimAng)*95, r: 95, color: '#06b6d4', dmg: baseDmg, life: 0.4, maxLife: 0.4, hitSet: new Set(), src: 'fruit', toolKey: 'Portal' });
    return;
  }
  if (sk.type === 'portal_escape') {
    player.portalEscape = 4.5;
    player.invuln = 4.5;
    UIManager.toast('🌀 Entered Parallel Escape Dimension!');
    aoeZones.push({ x: player.x, y: player.y, r: 90, color: '#38bdf8', dmg: baseDmg, life: 0.35, maxLife: 0.35, hitSet: new Set(), src: 'fruit', toolKey: 'Portal' });
    return;
  }
  if (sk.type === 'portal_warp') {
    openWorldWarpModal();
    return;
  }
  if (sk.type === 'portal_rift') {
    if (player.portalRift && player.portalRift.active) {
      exitPortalRift();
      return;
    }
    const trapped = [];
    enemies.forEach(e => {
      if (e.respawn === 0 && Math.hypot(e.x - player.x, e.y - player.y) <= 380) {
        trapped.push(e);
        damageEnemy(e, baseDmg * 0.5, 'fruit', 0, 'Portal');
      }
    });
    player.portalRift = { active: true, x: player.x, y: player.y, r: 520, trapped, age: 0, tickCd: 0 };
    player.screenShake = 10;
    UIManager.toast('🌌 Dimensional Rift Opened! Walk into center portal or press [V] to exit.');
    return;
  }
  if (sk.type === 'portal_quantum') {
    const ox = player.x, oy = player.y;
    const tx = Math.max(50, Math.min(WORLD_W - 50, player.x + Math.cos(aimAng) * 320));
    const ty = Math.max(50, Math.min(WORLD_H - 50, player.y + Math.sin(aimAng) * 320));
    player.quantumPortals = { a: { x: ox, y: oy }, b: { x: tx, y: ty }, life: 12, dmg: baseDmg };
    player.x = tx; player.y = ty;
    player.portalTpCd = 0.6;
    resolveEntityCollisions(player, 18);
    slashVFX.push({ x: ox, y: oy, ang: 0, r: 65, color: '#06b6d4', life: 0.35, maxLife: 0.35, kind: 'ring' });
    slashVFX.push({ x: tx, y: ty, ang: 0, r: 65, color: '#22d3ee', life: 0.35, maxLife: 0.35, kind: 'ring' });
    UIManager.toast('🌀 Quantum Leap Portals Linked (12s)!');
    return;
  }

  // ---- CONTROL SPECIAL MOVES ----
  if (sk.type === 'control_room') {
    if (player.controlRoom && Math.hypot(player.x - player.controlRoom.x, player.y - player.controlRoom.y) <= player.controlRoom.r) {
      player.controlMode = player.controlMode === 'dagger' ? 'fist' : 'dagger';
      UIManager.toast(`🔵 Control Mode: ${player.controlMode === 'dagger' ? 'Dagger Mode' : 'Fist Mode'}`);
    } else {
      player.controlRoom = { x: player.x, y: player.y, r: 440, purpleTimer: 0 };
      player.screenShake = 6;
      UIManager.toast('🔵 ROOM Expanded! Tap [Z] inside to switch Dagger/Fist Mode.');
      slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 440, color: '#22d3ee', life: 0.45, maxLife: 0.45, kind: 'ring' });
      enemies.forEach(e => {
        if (e.respawn === 0 && Math.hypot(e.x - player.x, e.y - player.y) <= 150) damageEnemy(e, baseDmg, 'fruit', 60, 'Control');
      });
    }
    return;
  }
  if (sk.type === 'control_x') {
    const inRoom = player.controlRoom && Math.hypot(player.x - player.controlRoom.x, player.y - player.controlRoom.y) <= player.controlRoom.r;
    if (inRoom && player.controlMode === 'fist') {
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: 240, color: '#38bdf8', life: 0.35, maxLife: 0.35, kind: 'beam' });
      const tx = player.x + Math.cos(aimAng)*210, ty = player.y + Math.sin(aimAng)*210;
      aoeZones.push({ x: tx, y: ty, r: 120, color: '#0ea5e9', dmg: baseDmg * 1.25, life: 0.5, maxLife: 0.5, hitSet: new Set(), src: 'fruit', toolKey: 'Control' });
    } else {
      player.vx += Math.cos(aimAng) * 620; player.vy += Math.sin(aimAng) * 620;
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: 110, color: '#22d3ee', life: 0.25, maxLife: 0.25, kind: 'claw' });
      aoeZones.push({ x: player.x + Math.cos(aimAng)*100, y: player.y + Math.sin(aimAng)*100, r: 105, color: '#22d3ee', dmg: baseDmg * (inRoom ? 1.25 : 1), life: 0.4, maxLife: 0.4, hitSet: new Set(), src: 'fruit', toolKey: 'Control' });
    }
    return;
  }
  if (sk.type === 'control_c') {
    const inRoom = player.controlRoom && Math.hypot(player.x - player.controlRoom.x, player.y - player.controlRoom.y) <= player.controlRoom.r;
    if (inRoom && player.controlMode === 'fist') {
      const tx = player.x + Math.cos(aimAng)*200, ty = player.y + Math.sin(aimAng)*200;
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI * 2 * i) / 4;
        aoeZones.push({ x: tx + Math.cos(a)*45, y: ty + Math.sin(a)*45, r: 85, color: '#38bdf8', dmg: baseDmg * 0.45, life: 0.5, maxLife: 0.5, hitSet: new Set(), src: 'fruit', toolKey: 'Control' });
      }
    } else {
      for (let i = -1; i <= 1; i++) {
        projectiles.push({
          x: player.x, y: player.y,
          vx: Math.cos(aimAng + i*0.18)*600, vy: Math.sin(aimAng + i*0.18)*600,
          r: 14, color: '#22d3ee', dmg: baseDmg * (inRoom ? 0.55 : 0.45), life: 0.9, owner: 'player', src: 'fruit', toolKey: 'Control'
        });
      }
    }
    return;
  }
  if (sk.type === 'control_v') {
    if (!player.controlRoom || Math.hypot(player.x - player.controlRoom.x, player.y - player.controlRoom.y) > player.controlRoom.r) {
      UIManager.toast('Total Concentration requires being inside your Control Room [Z]!');
      cdMap[cdKey] = 0.5;
      state.energy += sk.en;
      return;
    }
    const rm = player.controlRoom;
    rm.purpleTimer = 1.4;
    player.screenShake = 12;
    player.invuln = 1.2;
    document.getElementById('dimOverlay').className = 'gamma';
    setTimeout(() => { if (!player.portalEscape && (!player.portalRift || !player.portalRift.active)) document.getElementById('dimOverlay').className = ''; }, 900);
    slashVFX.push({ x: rm.x, y: rm.y, ang: 0.78, r: rm.r, color: '#a855f7', life: 0.65, maxLife: 0.65, kind: 'beam' });
    slashVFX.push({ x: rm.x, y: rm.y, ang: -0.78, r: rm.r, color: '#c084fc', life: 0.65, maxLife: 0.65, kind: 'beam' });
    aoeZones.push({ x: rm.x, y: rm.y, r: rm.r, color: '#a855f7', dmg: baseDmg, life: 0.7, maxLife: 0.7, hitSet: new Set(), src: 'fruit', toolKey: 'Control' });
    setTimeout(() => { if (player.controlRoom === rm) player.controlRoom = null; }, 1100);
    return;
  }
  if (sk.type === 'control_f') {
    const inRoom = player.controlRoom && Math.hypot(player.x - player.controlRoom.x, player.y - player.controlRoom.y) <= player.controlRoom.r;
    const dist = inRoom ? 320 : 210;
    const tx = Math.max(40, Math.min(WORLD_W - 40, player.x + Math.cos(aimAng)*dist));
    const ty = Math.max(40, Math.min(WORLD_H - 40, player.y + Math.sin(aimAng)*dist));
    player.x = tx; player.y = ty; resolveEntityCollisions(player, 18);
    slashVFX.push({ x: tx, y: ty, ang: aimAng, r: 95, color: '#22d3ee', life: 0.25, maxLife: 0.25, kind: 'claw' });
    aoeZones.push({ x: tx, y: ty, r: 90, color: '#22d3ee', dmg: baseDmg * (inRoom ? 1.5 : 1), life: 0.35, maxLife: 0.35, hitSet: new Set(), src: 'fruit', toolKey: 'Control' });
    return;
  }

  // ---- HEALING / BUFF / STANDARD MOVES ----
  if (sk.healPct) {
    state.hp = Math.min(d.maxHp, state.hp + d.maxHp * sk.healPct);
    spawnFloatingText(player.x, player.y - 30, `+${Math.floor(d.maxHp * sk.healPct)} HP`, '#4ade80', 14);
  }
  if (sk.type === 'buff') {
    player.overheatTimer = 15;
    player.screenShake = 5;
    UIManager.toast('Overheat Activated! +22% Dark Step Damage for 15s');
    slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 90, color: col, life: 0.3, maxLife: 0.3, kind: 'ring' });
  } else if (sk.type === 'proj') {
    const _pSpd = info.src === 'gun' ? (info.def.spd || 600) : 600;
    const _pRad = info.src === 'gun' ? Math.max(8, (info.def.r || 6) * 1.8) : (player.transformForm ? 20 : 15);
    projectiles.push({
      x: player.x + Math.cos(aimAng)*22, y: player.y + Math.sin(aimAng)*22,
      vx: Math.cos(aimAng)*_pSpd, vy: Math.sin(aimAng)*_pSpd,
      r: _pRad, color: col, dmg: baseDmg, life: info.src === 'gun' ? (info.def.life || 1.15) : 1.15, owner: 'player', src: info.src, toolKey: info.key
    });
  } else if (sk.type === 'beam') {
    player.screenShake = 6;
    const beamLen = (info.key === 'Dragon' && player.transformForm) ? 420 : 300;
    const bCol = (info.key === 'Dragon' && player.transformForm === 'dragon_east') ? '#a855f7' : col;
    slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: beamLen, color: bCol, life: 0.32, maxLife: 0.32, kind: 'beam' });
    for (let i = 1; i <= 9; i++) {
      const bx = player.x + Math.cos(aimAng) * i * (beamLen / 9);
      const by = player.y + Math.sin(aimAng) * i * (beamLen / 9);
      spawnParticle(bx, by, (Math.random()-0.5)*50, (Math.random()-0.5)*50, bCol, 9, 0.38);
      enemies.forEach(e => {
        if (e.respawn === 0 && Math.hypot(e.x - bx, e.y - by) <= e.size + 38) damageEnemy(e, baseDmg * 0.55, info.src, 90, info.key);
      });
    }
  } else if (sk.type === 'barrage') {
    if (sk.fxStyle === 'claw_flurry') {
      player.screenShake = 7;
      for (let i = 0; i < 4; i++) {
        const a = aimAng + (i - 1.5) * 0.24;
        slashVFX.push({ x: player.x, y: player.y, ang: a, r: player.transformForm ? 165 : 120, color: col, life: 0.26 + i*0.04, maxLife: 0.35, kind: 'claw' });
      }
      const tx = player.x + Math.cos(aimAng) * 95, ty = player.y + Math.sin(aimAng) * 95;
      aoeZones.push({ x: tx, y: ty, r: player.transformForm ? 145 : 105, color: col, dmg: baseDmg * 0.85, life: 0.45, maxLife: 0.45, hitSet: new Set(), src: info.src, toolKey: info.key });
    } else {
      const count = player.transformForm ? 8 : 6;
      const _bSpd = info.src === 'gun' ? (info.def.spd || 600) : 600;
      const _bRad = info.src === 'gun' ? Math.max(6, (info.def.r || 5) * 1.4) : (player.transformForm ? 15 : 11);
      for (let i = 0; i < count; i++) {
        const spread = (i - (count-1)/2) * 0.13;
        projectiles.push({
          x: player.x, y: player.y,
          vx: Math.cos(aimAng + spread)*_bSpd, vy: Math.sin(aimAng + spread)*_bSpd,
          r: _bRad, color: col, dmg: baseDmg * (player.transformForm ? 0.46 : 0.42), life: info.src === 'gun' ? (info.def.life || 0.9) : 0.9, owner: 'player', src: info.src, toolKey: info.key
        });
      }
    }
  } else if (sk.type === 'dash') {
    player.vx += Math.cos(aimAng) * (player.transformForm ? 740 : 640);
    player.vy += Math.sin(aimAng) * (player.transformForm ? 740 : 640);
    player.invuln = 0.38;
    const dx = player.x + Math.cos(aimAng)*95, dy = player.y + Math.sin(aimAng)*95;
    if (sk.fxStyle === 'claw_flurry') {
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: player.transformForm ? 155 : 115, color: col, life: 0.28, maxLife: 0.28, kind: 'claw' });
    }
    aoeZones.push({ x: dx, y: dy, r: player.transformForm ? 130 : 90, color: col, dmg: baseDmg, life: 0.4, maxLife: 0.4, hitSet: new Set(), src: info.src, toolKey: info.key, fxStyle: sk.fxStyle });
    if (sk.fxStyle === 'meteor_rain') {
      for (let i = 0; i < 3; i++) {
        const a = (Math.PI * 2 * i) / 3;
        aoeZones.push({ x: dx + Math.cos(a)*75, y: dy + Math.sin(a)*75, r: 75, color: col, dmg: baseDmg * 0.45, life: 0.55, maxLife: 0.55, hitSet: new Set(), src: info.src, toolKey: info.key, fxStyle: 'meteor_rain' });
      }
    }
  } else if (sk.type === 'aoe') {
    player.screenShake = 8;
    const tx = player.x + Math.cos(aimAng) * 185;
    const ty = player.y + Math.sin(aimAng) * 185;
    if (sk.fxStyle === 'meteor_rain' || sk.fxStyle === 'orbital_beams' || sk.fxStyle === 'dragon_orb_rain') {
      const cnt = sk.fxStyle === 'dragon_orb_rain' ? 4 : 5;
      for (let i = 0; i < cnt; i++) {
        const a = (Math.PI * 2 * i) / cnt;
        const ox = tx + (i === 0 ? 0 : Math.cos(a) * 85), oy = ty + (i === 0 ? 0 : Math.sin(a) * 85);
        aoeZones.push({ x: ox, y: oy, r: player.transformForm ? 115 : 85, color: col, dmg: baseDmg * 0.48, life: 0.65 + i*0.06, maxLife: 0.7, hitSet: new Set(), src: info.src, toolKey: info.key, fxStyle: sk.fxStyle });
      }
    } else {
      aoeZones.push({ x: tx, y: ty, r: player.transformForm ? 155 : 115, color: col, dmg: baseDmg, life: 0.6, maxLife: 0.6, hitSet: new Set(), src: info.src, toolKey: info.key, fxStyle: sk.fxStyle });
    }
  } else if (sk.type === 'nova') {
    player.screenShake = 11;
    const nCol = (info.key === 'Dragon' && player.transformForm === 'dragon_east') ? '#a855f7' : col;
    if (sk.fxStyle === 'tsunami' || sk.fxStyle === 'lightning_storm') {
      for (let i = 0; i < 4; i++) {
        const a = aimAng + (i * Math.PI) / 2;
        aoeZones.push({ x: player.x + Math.cos(a)*110, y: player.y + Math.sin(a)*110, r: 120, color: nCol, dmg: baseDmg * 0.55, life: 0.6, maxLife: 0.6, hitSet: new Set(), src: info.src, toolKey: info.key, fxStyle: sk.fxStyle });
      }
    }
    if (sk.fxStyle === 'claw_flurry') {
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng, r: 175, color: nCol, life: 0.35, maxLife: 0.35, kind: 'claw' });
      slashVFX.push({ x: player.x, y: player.y, ang: aimAng + Math.PI, r: 175, color: nCol, life: 0.35, maxLife: 0.35, kind: 'claw' });
    }
    aoeZones.push({ x: player.x, y: player.y, r: player.transformForm ? 225 : 170, color: nCol, dmg: baseDmg, life: 0.6, maxLife: 0.6, hitSet: new Set(), src: info.src, toolKey: info.key, fxStyle: sk.fxStyle });
  }
}

window.confirmDragonVariant = (variant) => {
  const act = window._pendingDragonAction;
  window._pendingDragonAction = null;
  state.dragonVariant = variant;
  closeModal('dragonVariantModal');
  if (!act) {
    UIManager.toast(`Switched Dragon Variant to ${variant === 'east' ? 'Eastern' : 'Western'} Dragon!`);
    SaveManager.save();
    return;
  }
  if (act.type === 'buy') {
    if (state.beli < act.price) { UIManager.toast('Not enough Beli!'); return; }
    state.beli -= act.price;
    FruitManager.equipFruit('Dragon');
    UIManager.toast(`Purchased & equipped ${variant === 'east' ? 'Eastern' : 'Western'} Dragon!`);
  } else if (act.type === 'consume') {
    const idx = state.physicalFruits.findIndex(p => p.id === act.id);
    if (idx !== -1) {
      state.physicalFruits.splice(idx, 1);
      FruitManager.equipFruit('Dragon');
      UIManager.toast(`Consumed ${variant === 'east' ? 'Eastern' : 'Western'} Dragon Fruit!`);
    }
  }
  AudioManager.play('levelup');
  SaveManager.save();
};

function openWorldWarpModal() {
  const body = document.getElementById('worldWarpBody');
  body.innerHTML = `<p style="font-size:12.5px;color:var(--text-dim);margin-top:0;">Select any First Sea island to open a <b>World Warp</b> gateway and teleport instantly:</p>
    <div class="grid-3">${ISLANDS.map(isl => `
      <div class="card">
        <div class="card-title"><span>${isl.name}</span><span style="font-size:10px;color:var(--accent-gold);">Lv ${isl.lv[0]}–${isl.lv[1]}</span></div>
        <div class="card-sub">${isl.desc}</div>
        <button class="btn btn-sm" style="background:linear-gradient(135deg,#06b6d4,#0284c7);color:#fff;" onclick="warpToIsland('${isl.id}')">🌀 Warp Here</button>
      </div>`).join('')}</div>`;
  document.getElementById('worldWarpModal').classList.add('open');
}

window.warpToIsland = (id) => {
  const isl = ISLANDS.find(i => i.id === id);
  if (!isl) return;
  closeModal('worldWarpModal');
  state.tutorialPhase = false; if (!state.faction) state.faction = 'pirate';
  if (player.portalRift && player.portalRift.active) player.portalRift = null;
  slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 80, color: '#06b6d4', life: 0.4, maxLife: 0.4, kind: 'ring' });
  player.x = isl.x; player.y = isl.y + 80;
  state.x = player.x; state.y = player.y;
  resolveEntityCollisions(player, 18);
  slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 95, color: '#22d3ee', life: 0.45, maxLife: 0.45, kind: 'ring' });
  AudioManager.play('fruit');
  UIManager.toast(`🌀 World Warped to ${isl.name}!`);
  SaveManager.save();
};

function exitPortalRift() {
  if (!player.portalRift) return;
  player.portalRift = null;
  document.getElementById('dimOverlay').className = '';
  UIManager.toast('Exited Dimensional Rift.');
}


{const _usk=useActiveSkill;useActiveSkill=function(idx){let info=null,sk=null;try{info=getActiveToolInfo();sk=(info.skills||[])[idx]}catch(e){}
const _cm=player.toolCds[state.activeMode||'style']||player.toolCds.style,cd0=(_cm&&_cm['sk'+idx])||0,en0=state.energy,tf0=player.transformForm,bf0=player.buddhaForm;
VFX.set(info&&sk?{key:info.key,name:sk.name,type:sk.type,src:info.src}:null);try{_usk.apply(this,arguments)}finally{VFX.set(null)}
if(info&&sk&&(_cm['sk'+idx]||0)>cd0&&state.energy<en0){player.atkCd=Math.min(player.atkCd,0.06);const ch=tf0!==player.transformForm||bf0!==player.buddhaForm;if(sk.type==='transform'&&!ch)return;if(sk.type==='flight'&&!player.flight)return;VFX.cast(info,sk,ch);if(window.OnlineManager){OnlineManager.emitVfx(info.key,sk.type,false,!!sk.awakened);if(OnlineManager.checkPvpHit)OnlineManager.checkPvpHit(true,info.key);}}};}
{const _pba=performBasicAttack;performBasicAttack=function(){const k=(state.activeMode==='sword'&&state.equippedSword)?state.equippedSword:(state.activeMode==='fruit'&&state.equippedFruit)?state.equippedFruit:(state.equippedStyle||'Combat');VFX.set({key:k,basic:1,src:state.activeMode});try{_pba.apply(this,arguments);if(window.OnlineManager){OnlineManager.emitVfx(k,'basic',true);if(OnlineManager.checkPvpHit)OnlineManager.checkPvpHit(false,k);}}finally{VFX.set(null)}};}
{const _de=damageEnemy;damageEnemy=function(e,raw,src,knock,tk){const r=_de.apply(this,arguments);VFX.hit(e,tk,src);return r};}

/* ===================== INPUT & CONTROLS ===================== */
const keys = {};
let mouse = { x: 0, y: 0, down: false };
let joyVec = { x: 0, y: 0, active: false };

window.addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
  const k = e.key.toLowerCase();
  keys[k] = true;
  AudioManager.init();
  if (k === 'escape') {
    if (document.getElementById('npcModal').classList.contains('open')) closeModal('npcModal');
    else if (document.getElementById('mainModal').classList.contains('open')) closeModal('mainModal');
    else openMainMenu('settings');
    return;
  }
  if (document.getElementById('titleScreen').style.display !== 'none' || document.getElementById('npcModal').classList.contains('open')) return;
  if (k === 'tab') { e.preventDefault(); toggleMenuTab('character'); return; }
  if (k === 'p') { toggleMenuTab('profile'); return; }
  if (k === 'm') { toggleMenuTab('map'); return; }
  if (k === 'i') { toggleMenuTab('inventory'); return; }
  if (document.getElementById('mainModal').classList.contains('open')) return;
  else if (k === '1') selectActiveMode('style');
  else if (k === '2') selectActiveMode('fruit');
  else if (k === '3') selectActiveMode('sword');
  else if (k === '4') selectActiveMode('gun');
  else if (k === 'z') useActiveSkill(0);
  else if (k === 'x') useActiveSkill(1);
  else if (k === 'c') useActiveSkill(2);
  else if (k === 'v') useActiveSkill(3);
  else if (k === 'f') useActiveSkill(4);
  else if (k === 'h' || k === 'j') {
    if (!state.haki.enhUnlocked) { UIManager.toast('Unlock Enhancement Haki at Frozen Village!'); return; }
    state.haki.enhActive = !state.haki.enhActive;
    UIManager.toast(`Enhancement Haki: ${state.haki.enhActive ? 'ON' : 'OFF'}`);
  }
  else if (k === 'g') {
    if (!state.haki.obsUnlocked) { UIManager.toast('Unlock Observation Haki at Upper Skylands!'); return; }
    state.haki.obsActive = !state.haki.obsActive;
    UIManager.toast(`Observation Haki: ${state.haki.obsActive ? 'ON' : 'OFF'}`);
  }
  else if (k === 'q') doDash();
  else if (k === ' ') { e.preventDefault(); doJumpOrGeppo(); }
  else if (k === 'e') tryInteract();
  else if (k === 'b') toggleBoat();
  else if (k === 'r') doFlashStep();
  else if (k === 't') useRaceAbility();
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

const canvas = document.getElementById('gameCanvas');
let ctx = canvas.getContext('2d');
const mainCtx = ctx;

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top;
  const dx = mouse.x - rect.width / 2, dy = mouse.y - rect.height / 2;
  const len = Math.hypot(dx, dy) || 1;
  player.dirX = dx / len; player.dirY = dy / len;
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  AudioManager.init();
  if (e.button === 2 && state && window.OnlineManager && OnlineManager.tryClickPlayer) {
    const r = canvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (canvas.width / r.width);
    const my = (e.clientY - r.top) * (canvas.height / r.height);
    const camX = Math.max(0, Math.min(WORLD_W - canvas.width, player.x - canvas.width / 2));
    const camY = Math.max(0, Math.min(WORLD_H - canvas.height, player.y - canvas.height / 2));
    OnlineManager.tryClickPlayer(camX + mx, camY + my);
    return;
  }
  if (e.button === 0) { mouse.down = true; performBasicAttack(); }
});
window.addEventListener('mouseup', e => {
  if (e.button === 0) mouse.down = false;
  if (e.button === 2) mouse.rightDown = false;
});

function doJumpOrGeppo() {
  if (state.inBoat) return;
  if (player.z === 0) { player.vz = 260; AudioManager.play('click'); }
  else if (state.haki.geppoUnlocked && player.geppoLeft > 0 && state.energy >= 10) {
    state.energy -= 10; player.vz = 270; player.geppoLeft--;
    AudioManager.play('click');
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      spawnParticle(player.x, player.y, Math.cos(a)*70, Math.sin(a)*70, '#f8fafc', 5, 0.3);
    }
  }
}

function doDash() {
  if (player.cds.dash > 0 || state.inBoat) return;
  if (state.energy < 20) return;
  state.energy -= 20;
  player.dashTimer = 0.24;
  player.cds.dash = (player.raceBuffTimer > 0 && state.race === 'Mink') ? 0.45 : 0.72;
  let dx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
  let dy = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  const dl = Math.hypot(dx, dy);
  if (dl > 0) { dx /= dl; dy /= dl; } else { dx = player.dirX; dy = player.dirY; }
  player.vx += dx * 680; player.vy += dy * 680;
  player.invuln = Math.max(player.invuln, 0.16);
  for (let i = 0; i < 5; i++) spawnParticle(player.x - dx*i*8, player.y - dy*i*8, -dx*40, -dy*40, '#38bdf8', 6, 0.24);
  AudioManager.play('click');
}
window.doDash = doDash;

function doFlashStep() {
  if (!state.haki.flashUnlocked) { UIManager.toast('Unlock Flash Step from the Ability Teacher at Frozen Village!'); return; }
  if (player.cds.q > 0 || state.inBoat) return;
  if (state.energy < 15) return;
  state.energy -= 15;
  const cdBase = state.haki.flashUnlocked ? 3.2 : 4.5;
  player.cds.q = (player.raceBuffTimer > 0 && state.race === 'Mink') ? cdBase * 0.55 : cdBase;
  const dist = state.haki.flashUnlocked ? 210 : 130;
  for (let i = 0; i < 6; i++) {
    spawnParticle(player.x + player.dirX * dist * (i/6), player.y + player.dirY * dist * (i/6), 0, 0, RACES[state.race].color, 10, 0.35);
  }
  player.x = Math.max(40, Math.min(WORLD_W - 40, player.x + player.dirX * dist));
  player.y = Math.max(40, Math.min(WORLD_H - 40, player.y + player.dirY * dist));
  resolveEntityCollisions(player, 18);
  player.invuln = 0.25;
  AudioManager.play('click');
}

function useRaceAbility() {
  const race = RACES[state.race];
  if (state.level < race.unlockLv) { UIManager.toast(`Race Ability unlocks at Lv ${race.unlockLv}!`); return; }
  if (player.cds.r > 0) return;
  player.cds.r = race.cd; player.raceBuffTimer = 7;
  if (state.race === 'Angel') {
    const d = getDerivedStats();
    state.hp = Math.min(d.maxHp, state.hp + d.maxHp * 0.25);
    state.energy = Math.min(d.maxEn, state.energy + d.maxEn * 0.25);
  }
  UIManager.toast(`${race.abilityName} Activated!`); AudioManager.play('levelup');
}

function toggleBoat() {
  if (state.tutorialPhase) { UIManager.toast('Complete Tutorial or board the Ferry [E] first!'); return; }
  if (!state.ownedBoats || state.ownedBoats.length === 0 || !state.equippedBoat) { UIManager.toast('Buy or claim a Boat from any Boat Dealer first!'); return; }
  const _bObj = BOATS.find(b => b.id === state.equippedBoat) || BOATS[0];
  state.inBoat = !state.inBoat;
  if (state.inBoat) {
    player.boatMaxHp = _bObj.hp;
    if (!player.boatHp || player.boatHp <= 0) player.boatHp = _bObj.hp;
  }
  UIManager.toast(state.inBoat ? `Boarded ${_bObj.name} (Hull ${Math.ceil(player.boatHp)}/${player.boatMaxHp})!` : 'Disembarked boat.');
  AudioManager.play('click');
}

function getNearestInteractable() {
  let best = null, bestDist = 85;
  npcs.forEach(n => {
    const d = Math.hypot(n.x - player.x, n.y - player.y);
    if (d < bestDist) { best = { type:'npc', obj:n }; bestDist = d; }
  });
  chests.forEach(c => {
    if (c.cooldown > 0) return;
    const d = Math.hypot(c.x - player.x, c.y - player.y);
    if (d < bestDist) { best = { type:'chest', obj:c }; bestDist = d; }
  });
  secretZones.forEach(sz => {
    if (Math.hypot(sz.enterX - player.x, sz.enterY - player.y) < bestDist) { best = { type:'enter_zone', obj:sz }; bestDist = Math.hypot(sz.enterX - player.x, sz.enterY - player.y); }
    if (Math.hypot(sz.inX - player.x, (sz.inY + 130) - player.y) < bestDist) { best = { type:'exit_zone', obj:sz }; bestDist = Math.hypot(sz.inX - player.x, (sz.inY + 130) - player.y); }
  });
  puzzleNodes.forEach(pn => {
    const d = Math.hypot(pn.x - player.x, pn.y - player.y);
    if (d < bestDist) { best = { type:'puzzle', obj:pn }; bestDist = d; }
  });
  worldFruits.forEach(wf => {
    const d = Math.hypot(wf.x - player.x, wf.y - player.y);
    if (d < bestDist) { best = { type:'fruit', obj:wf }; bestDist = d; }
  });
  if (bossRush.active) {
    const ex = BOSS_ARENA.x, ey = BOSS_ARENA.y + BOSS_ARENA.r - 95;
    const d = Math.hypot(ex - player.x, ey - player.y);
    if (d < bestDist) { best = { type: 'boss_rush_exit', obj: { label: 'Fountain City' } }; bestDist = d; }
  }
  worldProps.forEach(p => {
    if (p.cooldown > 0) return;
    const d = Math.hypot(p.x - player.x, p.y - player.y);
    if (d < bestDist) { best = { type:'prop', obj:p }; bestDist = d; }
  });
  return best;
}

function tryInteract() {
  const target = getNearestInteractable();
  if (!target) return;
  if (target.type === 'chest') {
    const c = target.obj; c.cooldown = 60;
    addXpAndBeli(Math.floor(c.beli * 0.5), c.beli);
    AudioManager.play('chest');
    spawnFloatingText(c.x, c.y - 20, `+$${c.beli} Beli!`, '#fde047', 15);
    if (state.currentSea === 2) state.s2ChestsCollected = (state.s2ChestsCollected || 0) + 1;
    if (state.currentSea === 2 && !(state.keys && state.keys.fistOfDarkness) && Math.random() < 0.08) {
      state.keys = state.keys || {}; state.keys.fistOfDarkness = true;
      UIManager.toast('🌑 RARE CHEST DROP: Fist of Darkness!');
    }
    SaveManager.save();
  } else if (target.type === 'enter_zone') {
    const sz = target.obj;
    if (!state.saberPuzzle) state.saberPuzzle = { buttons:[false,false,false,false,false], step:0 };
    if (sz.id === 'saber_chamber' && !state.saberPuzzle.buttons.every(Boolean)) {
      const cnt = state.saberPuzzle.buttons.filter(Boolean).length;
      UIManager.toast(`Locked! Press all 5 Jungle Stone Buttons first (${cnt}/5).`);
      return;
    }
    player.x = sz.inX; player.y = sz.inY + 80;
    AudioManager.play('click'); UIManager.toast(`Entered ${sz.label}`);
  } else if (target.type === 'boss_rush_exit') {
    exitBossRush(false);
  } else if (target.type === 'exit_zone') {
    const sz = target.obj;
    player.x = sz.enterX; player.y = sz.enterY + 55;
    AudioManager.play('click'); UIManager.toast(`Exited ${sz.label}`);
  } else if (target.type === 'puzzle') {
    const pn = target.obj;
    if (!state.saberPuzzle) state.saberPuzzle = { buttons:[false,false,false,false,false], step:0 };
    const sp = state.saberPuzzle;
    if (pn.kind === 'saber_btn') {
      if (!sp.buttons[pn.idx]) {
        sp.buttons[pn.idx] = true;
        const cnt = sp.buttons.filter(Boolean).length;
        AudioManager.play('quest');
        UIManager.toast(cnt === 5 ? 'All 5 Jungle Buttons lit! Saber Temple Chamber unlocked!' : `Jungle Button ${cnt}/5 activated!`);
        SaveManager.save();
      } else UIManager.toast('Button already lit.');
    } else if (pn.kind === 'saber_torch') {
      if (sp.step < 1) { sp.step = 1; AudioManager.play('quest'); UIManager.toast('Obtained Sacred Torch! Go to the Burned House in Desert.'); SaveManager.save(); }
      else UIManager.toast('You already have the Torch.');
    } else if (pn.kind === 'saber_cup') {
      if (sp.step === 1) { sp.step = 2; AudioManager.play('quest'); UIManager.toast('Lit the Burned House & found Empty Cup! Fill it inside Frozen Village Ice Cave.'); SaveManager.save(); }
      else if (sp.step < 1) UIManager.toast('Too dark! Bring the Sacred Torch from the Jungle Saber Chamber.');
      else UIManager.toast('Already collected the Cup.');
    } else if (pn.kind === 'saber_icicle') {
      if (sp.step === 2) { sp.step = 3; AudioManager.play('quest'); UIManager.toast('Filled Cup with Ice Water! Give it to the Sick Man in Frozen Village.'); SaveManager.save(); }
      else if (sp.step < 2) UIManager.toast('A dripping icicle... you need an Empty Cup from Desert first.');
      else UIManager.toast('Cup is already filled.');
    }
  } else if (target.type === 'fruit') {
    const wf = target.obj;
    const fDef = FRUITS[wf.fruitKey];
    FruitManager.addPhysicalFruit(wf.fruitKey);
    const idx = worldFruits.indexOf(wf);
    if (idx !== -1) worldFruits.splice(idx, 1);
    AudioManager.play('levelup');
    spawnFloatingText(wf.x, wf.y - 24, `Picked up ${fDef.name}!`, fDef.color, 15);
    UIManager.toast(`Picked up Physical ${fDef.name} (${fDef.rarity})! Open Inventory [I] to eat or store.`);
    SaveManager.save();
  } else if (target.type === 'npc') {
    if (target.obj.role === 'set_spawn') {
      state.spawnIsland = target.obj.islandId;
      AudioManager.play('quest');
      spawnFloatingText(target.obj.x, target.obj.y - 28, 'Home Point Set!', '#4ade80', 14);
      UIManager.toast(`Spawnpoint set to ${target.obj.data.islName}!`);
      SaveManager.save();
    } else openNPCDialog(target.obj);
  } else if (target.type === 'prop') {
    const p = target.obj;
    p.cooldown = 45;
    if (p.kind === 'campfire') {
      const d = getDerivedStats();
      state.hp = Math.min(d.maxHp, state.hp + d.maxHp * 0.45);
      state.energy = Math.min(d.maxEn, state.energy + d.maxEn * 0.45);
      spawnFloatingText(p.x, p.y - 24, '+45% HP & Energy!', '#4ade80', 14);
      UIManager.toast('Rested by the campfire.');
    } else if (p.kind === 'bounty_board') {
      addXpAndBeli(0, p.beli);
      const _rLbl = state.faction === 'marine' ? 'Honor' : 'Bounty';
      spawnFloatingText(p.x, p.y - 24, `+$${p.beli.toLocaleString()} ${_rLbl}!`, '#fde047', 14);
      UIManager.toast(`Claimed island ${_rLbl.toLowerCase()} tip (+$${p.beli.toLocaleString()})!`);
    } else if (p.kind === 'lore_stone') {
      addXpAndBeli(Math.floor(p.beli * 0.8), p.beli);
      spawnFloatingText(p.x, p.y - 24, 'Poneglyph Deciphered!', '#38bdf8', 14);
      UIManager.toast(`${p.islName}: ${p.islDesc}`);
    } else {
      addXpAndBeli(120, p.beli);
      spawnFloatingText(p.x, p.y - 24, `+$${p.beli.toLocaleString()} Stash!`, '#fde047', 14);
    }
    AudioManager.play('chest');
    SaveManager.save();
  }
}

/* ===================== TUTORIAL PHASE SYSTEM ===================== */
const TUTORIAL_STEPS = [
  { title: 'Tutorial Phase (1/4): Movement', desc: 'Use <b>WASD</b> (or joystick) to explore the Training Grounds.', hint: 'Walk around' },
  { title: 'Tutorial Phase (2/4): Break Obstacles', desc: 'Trees & crates are solid! Attack a <b>Tree or Crate</b> with <b>Left Click</b> to break it.', hint: 'Destroy 1 tree or crate' },
  { title: 'Tutorial Phase (3/4): Combat & Stats', desc: 'Defeat the <b>Training Dummy</b>, then press <b>[Tab]</b> to allocate a Stat Point.', hint: 'Defeat Dummy & spend 1 point' },
  { title: 'Tutorial Phase (4/4): Enter First Sea', desc: 'Walk to the <b>First Sea Ferry</b> at the dock and press <b>[E]</b> to sail to Island 1!', hint: 'Board Ferry [E]' }
];

function advanceTutorial(stepCompleted) {
  if (!state || !state.tutorialPhase || state.tutorialStep < 0) return;
  if (state.tutorialStep === stepCompleted) {
    state.tutorialStep++;
    AudioManager.play('click');
    SaveManager.save();
  }
}

function spawnBossRushWave() {
  if (!bossRush.active || bossRush.idx >= bossRush.queue.length) return;
  const bKey = bossRush.queue[bossRush.idx];
  const b = BOSS_TYPES[bKey];
  if (!b) return;
  for (let i = enemies.length - 1; i >= 0; i--) { if (enemies[i].isRushBoss) enemies.splice(i, 1); }
  const bx = BOSS_ARENA.x, by = BOSS_ARENA.y - 240;
  enemies.push({
    id: `rush_${bKey}_${bossRush.idx}`, isBoss: true, isRushBoss: true, typeKey: bKey, islandId: 'boss_arena',
    name: b.name, lv: b.lv, maxHp: b.hp, hp: b.hp, dmg: Math.floor(b.dmg * 1.45),
    xp: b.xp, beli: Math.floor(b.beli * 3.5), color: b.color, spd: 132, size: b.size,
    homeX: bx, homeY: by, x: bx, y: by, vx: 0, vy: 0,
    atkCd: 0, specCd: 2.5, telegraph: null, respawn: 0, aggro: true, hitFlash: 0, announced: true
  });
  slashVFX.push({ x: bx, y: by, ang: 0, r: 120, color: b.color, life: 0.45, maxLife: 0.45, kind: 'ring' });
  UIManager.toast(`⚔️ Wave ${bossRush.idx + 1}/${bossRush.queue.length}: ${b.name} (Lv ${b.lv})!`);
}

window.startBossRush = (mode = 'all') => {
  if ((state.bossesDefeated['Cyborg'] || 0) <= 0) { UIManager.toast('Defeat Cyborg first!'); return; }
  closeModal('npcModal');
  closeModal('mainModal');
  bossRush.returnX = player.x;
  bossRush.returnY = player.y;
  bossRush.active = true;
  bossRush.mode = mode;
  bossRush.queue = mode === 'elite'
    ? ['MagmaAdmiral', 'FishmanLord', 'Wysper', 'ThunderGod', 'Cyborg']
    : ['GorillaKing', 'Bobby', 'Saw', 'Yeti', 'MobLeader', 'ViceAdmiral', 'SaberExpert', 'Warden', 'ChiefWarden', 'Swan', 'MagmaAdmiral', 'FishmanLord', 'Wysper', 'ThunderGod', 'Cyborg'];
  bossRush.idx = 0;
  bossRush.kills = 0;
  bossRush.startTime = performance.now();
  state.inBoat = false;
  player.flight = null;
  player.x = BOSS_ARENA.x;
  player.y = BOSS_ARENA.y + 320;
  player.vx = 0; player.vy = 0;
  AudioManager.play('quest');
  spawnBossRushWave();
};

window.exitBossRush = (completed = false) => {
  for (let i = enemies.length - 1; i >= 0; i--) { if (enemies[i].isRushBoss) enemies.splice(i, 1); }
  if (!bossRush.active) return;
  const mode = bossRush.mode;
  const elapsed = ((performance.now() - bossRush.startTime) / 1000).toFixed(1);
  bossRush.active = false;
  const fIsl = ISLANDS.find(i => i.id === (mode === 'sea2' ? 'kingdom_of_rose' : 'fountain')) || ISLANDS[0];
  player.x = bossRush.returnX || fIsl.x;
  player.y = bossRush.returnY || (fIsl.y + 80);
  player.vx = 0; player.vy = 0;
  if (completed) {
    const bonus = mode === 'sea2' ? 750000 : (mode === 'elite' ? 250000 : 500000);
    addXpAndBeli(0, bonus);
    if (mode === 'sea2') state.fragments = (state.fragments || 0) + 1500;
    AudioManager.play('levelup');
    UIManager.toast(`🏆 BOSS RUSH CLEARED in ${elapsed}s! Bonus: +$${bonus.toLocaleString()} Beli${mode==='sea2'?' & +1,500 Fragments':''}!`);
  } else {
    AudioManager.play('click');
    UIManager.toast(mode === 'sea2' ? 'Returned to Kingdom of Rose.' : 'Returned to Fountain City.');
  }
  SaveManager.save();
};

window.departTutorial = (islandId, faction) => {
  const isl = ISLANDS.find(i => i.id === islandId) || ISLANDS[0];
  state.tutorialPhase = false;
  state.tutorialStep = 4;
  state.spawnIsland = isl.id;
  state.faction = faction || (islandId === 'starter_marine' ? 'marine' : 'pirate');
  const _starterGun = state.faction === 'marine' ? 'MarineRifle' : 'Blunderbuss';
  if (!state.ownedGuns) state.ownedGuns = [];
  if (!state.gunMastery) state.gunMastery = {};
  if (!state.ownedGuns.includes(_starterGun)) state.ownedGuns.push(_starterGun);
  if (!state.gunMastery[_starterGun]) state.gunMastery[_starterGun] = { lv: 1, xp: 0 };
  if (!state.equippedGun) state.equippedGun = _starterGun;
  if (!state.discoveredIslands.includes(isl.id)) state.discoveredIslands.push(isl.id);
  player.x = isl.x; player.y = isl.y + 80;
  state.x = player.x; state.y = player.y;
  addXpAndBeli(100, 350);
  closeModal('npcModal');
  AudioManager.play('quest');
  UIManager.toast(`Welcome to ${isl.name}! Your First Sea adventure begins!`);
  SaveManager.save();
};

window.skipTutorialToIsland1 = () => {
  if (!state) return;
  openNPCDialog({ id: 'skip_ferry', role: 'tutorial_depart', name: 'Choose Your Faction', data: {}, x: player.x, y: player.y });
};

/* ===================== NPC DIALOGS ===================== */
const SWORD_UPGRADE_COSTS = [
  null,
  { beli: 2500,  mat: 'Leather',     qty: 3 },
  { beli: 7500,  mat: 'Scrap Metal', qty: 5 },
  { beli: 18000, mat: 'Magma Ore',   qty: 4 },
  { beli: 40000, mat: 'Yeti Fur',    qty: 4 },
  { beli: 85000, mat: 'Angel Wing',  qty: 5 }
];
window.upgradeSword = (sk, npcId) => {
  if (!state.swordUpgrades) state.swordUpgrades = {};
  const cur = state.swordUpgrades[sk] || 0;
  if (cur >= 5) return UIManager.toast('Sword is already at max +5!');
  const cost = SWORD_UPGRADE_COSTS[cur + 1];
  const haveMat = (state.materials && state.materials[cost.mat]) || 0;
  if (state.beli < cost.beli) return UIManager.toast(`Need $${cost.beli.toLocaleString()} Beli!`);
  if (haveMat < cost.qty) return UIManager.toast(`Need ${cost.qty}x ${cost.mat} (have ${haveMat})!`);
  state.beli -= cost.beli;
  state.materials[cost.mat] -= cost.qty;
  state.swordUpgrades[sk] = cur + 1;
  AudioManager.play('quest');
  UIManager.toast(`Upgraded ${SWORDS[sk].name} to +${cur + 1}! (+${(cur + 1) * 8}% DMG)`);
  SaveManager.save();
  const npc = npcs.find(n => n.id === npcId);
  if (npc) openNPCDialog(npc);
};
function openNPCDialog(npc) {
  const title = document.getElementById('npcModalTitle');
  const body = document.getElementById('npcModalBody');
  title.textContent = npc.name;
  let html = '';

  if (npc.role === 'blacksmith') {
    if (!state.swordUpgrades) state.swordUpgrades = {};
    html += `<p class="card-sub" style="margin-top:0;">Temper your swords with Beli and Sea 1 materials. Each tier grants <b>+8% Sword DMG</b> (up to <b>+5 / +40%</b>).</p>`;
    if (!state.ownedSwords.length) {
      html += `<div class="card"><div class="card-sub">You don't own any swords yet. Visit a Sword Dealer first!</div></div>`;
    } else {
      html += `<div class="grid-2">` + state.ownedSwords.map(sk => {
        const sw = SWORDS[sk];
        const lv = state.swordUpgrades[sk] || 0;
        if (lv >= 5) {
          return `<div class="card"><div class="card-title"><span>🔨 ${sw.name} <b style="color:#fbbf24;">+5</b></span><span style="color:#4ade80;font-size:11px;">MAX</span></div>
            <div class="card-sub">Bonus: <b>+40% Sword DMG</b></div></div>`;
        }
        const cost = SWORD_UPGRADE_COSTS[lv + 1];
        const haveMat = (state.materials && state.materials[cost.mat]) || 0;
        const can = state.beli >= cost.beli && haveMat >= cost.qty;
        return `<div class="card"><div class="card-title"><span>🔨 ${sw.name} ${lv>0?`<b style="color:#fbbf24;">+${lv}</b>`:''}</span><span style="font-size:11px;color:#94a3b8;">Next: +${lv+1} (+${(lv+1)*8}%)</span></div>
          <div class="card-sub">Cost: <b>$${cost.beli.toLocaleString()}</b> · <b>${cost.qty}x ${cost.mat}</b> (You have ${haveMat})</div>
          <button class="btn btn-sm ${can?'':'btn-sec'}" onclick="upgradeSword('${sk}','${npc.id}')" ${can?'':'disabled'}>Upgrade to +${lv+1}</button></div>`;
      }).join('') + `</div>`;
    }
  } else if (npc.role === 'tutorial_guide') {
    html = `<div class="card"><div class="card-title">Welcome to the Training Grounds!</div>
      <div class="card-sub">Before entering the First Sea, learn the essentials:<br>• Houses &amp; trees block your path — break trees/crates for Beli!<br>• All stats start at 1 and grow ONLY from allocated Stat Points [Tab] and abilities like Haki.<br>• When ready, speak to the <b>First Sea Ferry</b> at the dock to sail to Island 1!</div></div>`;
  } else if (npc.role === 'tutorial_depart') {
    html = `<div class="card"><div class="card-title">Set Sail for Island 1!</div>
      <div class="card-sub">Choose your <b>faction</b>. It sets your starting island, an exclusive gun and a perk:<br>🏴‍☠️ <b>Pirates</b>: +10% Beli from all sources · Blunderbuss<br>⚓ <b>Marines</b>: +10% XP from all sources · Marine Rifle<br>Everyone starts with the Combat style only.</div>
      <div class="grid-2" style="margin-top:8px;">
        <button class="btn" onclick="departTutorial('starter_pirate','pirate')">🏴‍☠️ Join the Pirates</button>
        <button class="btn btn-sec" onclick="departTutorial('starter_marine','marine')">⚓ Join the Marines</button>
      </div></div>`;
  } else if (npc.role === 'quest') {
    const islQuests = QUESTS.filter(q => q.island === npc.islandId);
    html += `<p style="color:var(--text-dim);font-size:13px;margin-top:0;">Choose a quest for this island. Only one quest can be active at a time.</p><div class="grid-2">`;
    islQuests.forEach(q => {
      const isAct = state.activeQuest?.id === q.id;
      const done = state.completedQuests.includes(q.id);
      html += `<div class="card">
        <div class="card-title"><span>${q.name}</span><span style="color:${state.level < q.lv ? '#f87171' : 'var(--accent-gold)'};font-size:11px;">Lv ${q.lv}+</span></div>
        <div class="card-sub">${q.desc}<br>Reward: <b>${q.xp.toLocaleString()} XP</b> · <b style="color:#4ade80;">$${q.beli.toLocaleString()}</b> ${done?'· ✓ Completed':''}</div>
        <button class="btn btn-sm" ${state.level < q.lv ? 'disabled' : ''} onclick="acceptQuest('${q.id}')">${state.level < q.lv ? `Requires Lv ${q.lv}` : (isAct ? 'Active' : 'Accept Quest')}</button>
      </div>`;
    });
    html += `</div>`;
  } else if (npc.role === 'gacha') {
    const price = GachaManager.getPrice();
    const rem = Math.max(0, Math.ceil((state.gachaNextTime - Date.now())/1000));
    html += `<div class="card">
      <div class="card-title"><span>Blox Fruit Gacha</span><span style="color:#f43f5e;">Min Lv 15</span></div>
      <div class="card-sub">Roll for a random <b>Physical Blox Fruit</b> stored in your inventory (Common 45% · Uncommon 30% · Rare 17% · Legendary 7% · Mythical 1%).</div>
      <div style="margin:8px 0;font-size:14px;">Price: <b style="color:#4ade80;">$${price.toLocaleString()}</b> ${rem>0?`· Cooldown: <b>${rem}s</b>`:''}</div>
      <button class="btn" onclick="GachaManager.roll(); closeModal('npcModal');" ${state.level<15||rem>0?'disabled':''}>Roll Random Fruit</button>
    </div>`;
  } else if (npc.role === 'fruit_dealer') {
    const stock = DealerManager.getCurrentStock();
    const ms = DealerManager.getCountdownMs();
    const mins = Math.floor(ms/60000), secs = Math.floor((ms%60000)/1000);
    html += `<p style="font-size:12px;color:var(--text-dim);margin-top:0;">Global rotating stock. Next rotation in <b style="color:var(--accent-gold);">${mins}m ${secs}s</b>. Purchasing <b>immediately replaces</b> your equipped fruit!</p><div class="grid-3">`;
    Object.entries(FRUITS).forEach(([k, f]) => {
      const inSt = stock.has(k);
      html += `<div class="card" style="opacity:${inSt?1:0.5}">
        <div class="card-title"><span>${f.icon} ${f.name}</span><span style="color:${RARITY_COLORS[f.rarity]};font-size:10px;">${f.rarity}</span></div>
        <div class="card-sub">$${f.price.toLocaleString()} · ${inSt?'<b style="color:#4ade80">In Stock</b>':'Out of Stock'}</div>
        <button class="btn btn-sm" onclick="DealerManager.buyFruit('${k}'); openNPCDialog(npcs.find(n=>n.id==='${npc.id}'));" ${!inSt||state.beli<f.price?'disabled':''}>Buy & Equip</button>
      </div>`;
    });
    html += `</div>`;
  } else if (npc.role === 'sword') {
    html += `<div class="grid-2">`;
    npc.data.swords.forEach(sk => {
      const sw = SWORDS[sk]; const owned = state.ownedSwords.includes(sk);
      html += `<div class="card">
        <div class="card-title"><span>⚔️ ${sw.name}</span><span style="color:${RARITY_COLORS[sw.rarity]};font-size:11px;">${sw.rarity}</span></div>
        <div class="card-sub">${sw.desc}<br>Base DMG: <b>${sw.dmg}</b> · Range: <b>${sw.range}</b> · Price: <b style="color:#4ade80;">$${sw.price.toLocaleString()}</b></div>
        <button class="btn btn-sm" onclick="buySword('${sk}', '${npc.id}')" ${owned||state.beli<sw.price?'disabled':''}>${owned?'Owned':'Purchase'}</button>
      </div>`;
    });
    html += `</div>`;
  } else if (npc.role === 'gun') {
    html += `<div class="grid-2">`;
    npc.data.guns.forEach(gk => {
      const g = GUNS[gk]; const owned = (state.ownedGuns||[]).includes(gk);
      const locked = g.faction && state.faction !== g.faction;
      html += `<div class="card"><div class="card-title"><span>🔫 ${g.name}</span><span style="color:${RARITY_COLORS[g.rarity]};font-size:11px;">${g.rarity}</span></div>
        <div class="card-sub">${g.desc}<br>Base DMG: <b>${g.dmg}</b> · Fire rate: <b>${(1/g.rate).toFixed(1)}/s</b> · Price: <b style="color:#4ade80;">$${g.price.toLocaleString()}</b>${g.faction?`<br><b style="color:#fbbf24;">${g.faction==='pirate'?'Pirates':'Marines'} only</b>`:''}</div>
        <button class="btn btn-sm" onclick="buyGun('${gk}', '${npc.id}')" ${owned||locked||state.beli<g.price?'disabled':''}>${owned?'Owned':locked?'Wrong faction':'Purchase'}</button></div>`;
    });
    if (npc.data.fragGun && GUNS[npc.data.fragGun]) {
      const fk = npc.data.fragGun, fg = GUNS[fk], fc = npc.data.fragCost || 1500;
      const owned = (state.ownedGuns||[]).includes(fk);
      html += `<div class="card"><div class="card-title"><span>🏹 ${fg.name}</span><span style="color:${RARITY_COLORS[fg.rarity]};font-size:11px;">${fg.rarity}</span></div>
        <div class="card-sub">${fg.desc}<br>Base DMG: <b>${fg.dmg}</b> · Cost: <b style="color:#c084fc;">${fc.toLocaleString()} Fragments</b></div>
        <button class="btn btn-sm" onclick="buyFragGun('${fk}',${fc},'${npc.id}')" ${owned||(state.fragments||0)<fc?'disabled':''}>${owned?'Owned':`Buy (${fc} Frags)`}</button></div>`;
    }
    html += `</div>`;
  } else if (npc.role === 'style') {
    const sk = npc.data.style; const st = STYLES[sk]; const owned = state.ownedStyles.includes(sk);
    html += `<div class="card">
      <div class="card-title"><span>🥋 ${st.name}</span><span style="color:#4ade80;">No Lv Req</span></div>
      <div class="card-sub">${st.desc}<br>Base DMG: <b>${st.dmg}</b> · Price: <b style="color:#4ade80;">$${st.price.toLocaleString()}</b></div>
      <button class="btn" onclick="buyStyle('${sk}', '${npc.id}')" ${owned||state.beli<st.price?'disabled':''}>${owned?'Already Learned (Equip in Gear)':'Learn Fighting Style'}</button>
    </div>`;
  } else if (npc.role === 'ability') {
    html += `<div class="grid-3">
      <div class="card"><div class="card-title">Geppo (Air Jump)</div><div class="card-sub">Jump up to 4 times mid-air. Cost: $10,000</div><button class="btn btn-sm" onclick="buyAbility('geppo',10000,'${npc.id}')" ${state.haki.geppoUnlocked||state.beli<10000?'disabled':''}>${state.haki.geppoUnlocked?'Unlocked':'Learn $10,000'}</button></div>
      <div class="card"><div class="card-title">Enhancement Haki</div><div class="card-sub">Coat arms/legs in dark Haki [H/J]. Boosts melee & sword DMG. Cost: $25,000</div><button class="btn btn-sm" onclick="buyAbility('enh',25000,'${npc.id}')" ${state.haki.enhUnlocked||state.beli<25000?'disabled':''}>${state.haki.enhUnlocked?'Unlocked':'Learn $25,000'}</button></div>
      <div class="card"><div class="card-title">Flash Step</div><div class="card-sub">Enhanced long-range teleport [R]. Cost: $100,000</div><button class="btn btn-sm" onclick="buyAbility('flash',100000,'${npc.id}')" ${state.haki.flashUnlocked||state.beli<100000?'disabled':''}>${state.haki.flashUnlocked?'Unlocked':'Learn $100,000'}</button></div>
    </div>`;
  } else if (npc.role === 'obs_haki') {
    html += `<div class="card">
      <div class="card-title">Observation Haki (Instinct)</div>
      <div class="card-sub">Requires Level 300. Reveals enemy intent and lets you auto-dodge incoming attacks [G]. Cost: <b style="color:#4ade80;">$750,000</b></div>
      <button class="btn" onclick="buyAbility('obs',750000,'${npc.id}')" ${state.haki.obsUnlocked||state.level<300||state.beli<750000?'disabled':''}>${state.haki.obsUnlocked?'Unlocked':'Learn Instinct'}</button>
    </div>`;
  } else if (npc.role === 'boat') {
    html += `<div class="grid-2">`;
    BOATS.forEach(b => {
      const owned = state.ownedBoats.includes(b.id); const eq = state.equippedBoat === b.id;
      html += `<div class="card">
        <div class="card-title"><span>⛵ ${b.name}</span><span>${b.price===0?'Free':'$'+b.price.toLocaleString()}</span></div>
        <div class="card-sub">Speed: <b>${b.speed}</b> · Hull: <b>${b.hp}</b></div>
        ${owned ? `<button class="btn btn-sm ${eq?'btn-sec':''}" onclick="equipBoat('${b.id}','${npc.id}')">${eq?'Equipped':'Equip Boat'}</button>` : `<button class="btn btn-sm" onclick="buyBoat('${b.id}','${npc.id}')" ${state.beli<b.price?'disabled':''}>Buy Boat</button>`}
      </div>`;
    });
    html += `</div>`;
  } else if (npc.role === 'accessory') {
    html += `<div class="grid-2">`;
    npc.data.accs.forEach(ak => {
      const a = ACCESSORIES[ak]; const owned = state.ownedAccessories.includes(ak);
      let reqOk = true, reqTxt = '';
      if (a.reqLv && state.level < a.reqLv) { reqOk = false; reqTxt = `Requires Lv ${a.reqLv}`; }
      if (a.reqStat && (state.stats[a.reqStat] || 1) < a.reqVal) { reqOk = false; reqTxt = `Requires ${a.reqVal} ${a.reqStat.toUpperCase()} stat`; }
      if (a.reqBounty && (state.bounty || 0) < a.reqBounty) { reqOk = false; reqTxt = `Requires ${a.reqBounty.toLocaleString()} Bounty`; }
      const priceTxt = a.price > 0 ? `$${a.price.toLocaleString()}` : 'Special Reward';
      html += `<div class="card"><div class="card-title"><span>${a.name}</span><span>${priceTxt}</span></div>
        <div class="card-sub">${a.desc}${reqTxt ? `<br><b style="color:#f87171;">${reqTxt}</b>` : ''}</div>
        <button class="btn btn-sm" onclick="buyAccessory('${ak}','${npc.id}')" ${owned||!reqOk||state.beli<a.price?'disabled':''}>${owned?'Owned':(a.price>0?'Buy':'Claim')}</button></div>`;
    });
    html += `</div>`;
  } else if (npc.role === 'stat_reset') {
    html += `<div class="card"><div class="card-title">Stat Reset</div><div class="card-sub">Refund all allocated stat points back to your pool so you can rebuild. Cost: <b style="color:#4ade80;">$25,000</b></div>
      <button class="btn" onclick="resetStats()" ${state.beli<25000?'disabled':''}>Reset Stats ($25,000)</button></div>`;
  } else if (npc.role === 'saber_sick') {
    const sp = state.saberPuzzle || (state.saberPuzzle = { buttons:[false,false,false,false,false], step:0 });
    if (sp.step === 3) {
      sp.step = 4; AudioManager.play('quest'); SaveManager.save();
      html += `<div class="card"><div class="card-title">Sick Man</div><div class="card-sub">Thank you for the ice water! My son, the <b>Rich Man</b> in Pirate Village, will reward you!</div></div>`;
    } else if (sp.step >= 4) {
      html += `<div class="card"><div class="card-title">Sick Man</div><div class="card-sub">Feeling much better! Speak to the <b>Rich Man</b> in Pirate Village.</div></div>`;
    } else {
      html += `<div class="card"><div class="card-title">Sick Man</div><div class="card-sub">So thirsty... if only someone had a Cup filled from the Frozen Cave icicle...</div></div>`;
    }
  } else if (npc.role === 'saber_rich') {
    const sp = state.saberPuzzle || (state.saberPuzzle = { buttons:[false,false,false,false,false], step:0 });
    const killedMobLeader = (state.bossesDefeated['MobLeader'] || 0) > 0;
    if (sp.step === 4 && !killedMobLeader) {
      html += `<div class="card"><div class="card-title">Rich Man</div><div class="card-sub">Thanks for helping my father! Defeat the <b>Mob Leader (Lv 120)</b> on remote, dark <b>Mob Island</b> (far southeast, by boat) to prove yourself and claim the Relic!</div></div>`;
    } else if (sp.step >= 4 && killedMobLeader) {
      sp.step = 5; AudioManager.play('levelup'); SaveManager.save();
      html += `<div class="card"><div class="card-title">Rich Man</div><div class="card-sub">You defeated the Mob Leader! Take this <b>Relic</b> back to the <b>Saber Temple Chamber</b> in Jungle to challenge <b>Saber Expert (Lv 200)</b>!</div></div>`;
    } else {
      html += `<div class="card"><div class="card-title">Rich Man</div><div class="card-sub">Help my sick father in Frozen Village first, then come talk to me.</div></div>`;
    }
  } else if (npc.role === 'boss_rush') {
    const unlocked = (state.bossesDefeated['Cyborg'] || 0) > 0;
    html += `<div class="card">
      <div class="card-title"><span>⚔️ First Sea Boss Rush Arena</span><span style="color:${unlocked?'#4ade80':'#f87171'};font-size:11px;">${unlocked?'UNLOCKED':'LOCKED'}</span></div>
      <div class="card-sub">Teleport to a dedicated off-ocean Colosseum Arena and fight First Sea bosses back-to-back! You keep all normal XP, Beli, Bounty/Honor, and Boss Drops, plus a completion bonus.</div>
      ${!unlocked ? `<div class="card-sub" style="color:#fca5a5;">Defeat <b>Cyborg</b> in Fountain City at least once to unlock Boss Rush.</div>` : `
      <div class="grid-2" style="margin-top:8px;">
        <button class="btn" onclick="startBossRush('all')">🔥 Full Gauntlet (15 Bosses · +$500k Bonus)</button>
        <button class="btn btn-sec" onclick="startBossRush('elite')">⚡ Elite Rush (Lv 350–675 · +$250k Bonus)</button>
      </div>`}
    </div>`;
  } else if (npc.role === 'special_saber') {
    const hasSaber = state.ownedSwords.includes('Saber');
    html += `<div class="card"><div class="card-title">Ancient Saber Shrine</div>
      <div class="card-sub">Requires Level 200 and defeating The Gorilla King at least once to claim the legendary <b>Saber</b>.</div>
      <button class="btn" onclick="claimSaber()" ${hasSaber||state.level<200||!(state.bossesDefeated['GorillaKing']>0)?'disabled':''}>${hasSaber?'Already Claimed':'Claim Saber'}</button></div>`;
  } else if (npc.role === 'sea_travel') {
    if (state.currentSea === 2) {
      html += `<div class="card"><div class="card-title">⚓ Experienced Captain (Second Sea)</div>
        <div class="card-sub">Ready to sail back to Middle Town in the First Sea? Your Second Sea progress and portal stay unlocked.</div>
        <button class="btn" onclick="travelToSea(1); closeModal('npcModal');">⛵ Return to First Sea</button></div>`;
    } else if (state.sea2Unlocked) {
      html += `<div class="card"><div class="card-title">🌊 Second Sea Portal Unlocked!</div>
        <div class="card-sub">You proved yourself against the Ice Admiral. Set sail for <b>Kingdom of Rose</b> in the Second Sea (Lv 700–1500)!</div>
        <button class="btn" onclick="travelToSea(2); closeModal('npcModal');">🌊 Sail to Second Sea →</button></div>`;
    } else if (state.level < 700) {
      html += `<div class="card"><div class="card-title">🌊 Experienced Captain</div>
        <div class="card-sub">Beyond this sea lies the <b>Second Sea</b> (Lv 700–1500). Reach <b>Level 700</b> first to begin the Second Sea Trial! (Current: Lv ${state.level})</div></div>`;
    } else if ((state.sea2QuestStep || 0) === 0) {
      html += `<div class="card"><div class="card-title">🌊 Second Sea Trial</div>
        <div class="card-sub">Before I take you to the Second Sea, prove your strength! Travel to <b>Frozen Village</b> and defeat the <b>Ice Admiral (Trial) [Lv 700]</b>.</div>
        <button class="btn" onclick="startSea2Trial('${npc.id}')">Accept Second Sea Trial</button></div>`;
    } else if (state.sea2QuestStep === 1 && !(state.bossesDefeated['IceAdmiralS1'] > 0)) {
      html += `<div class="card"><div class="card-title">🌊 Second Sea Trial (In Progress)</div>
        <div class="card-sub">Defeat the <b>Ice Admiral (Trial) [Lv 700]</b> at <b>Frozen Village</b>, then return to me!</div></div>`;
    } else {
      state.sea2QuestStep = 2; state.sea2Unlocked = true; SaveManager.save();
      html += `<div class="card"><div class="card-title">🌊 Trial Complete!</div>
        <div class="card-sub">Impressive! You defeated the Ice Admiral. The <b>Second Sea</b> is now open to you!</div>
        <button class="btn" onclick="travelToSea(2); closeModal('npcModal');">🌊 Sail to Second Sea →</button></div>`;
    }
  } else if (npc.role === 'style_s2') {
    const sk = npc.data.style, st = STYLES[sk];
    const owned = state.ownedStyles.includes(sk), eq = state.equippedStyle === sk;
    const beliCost = npc.data.beliCost || 0, fragCost = npc.data.fragCost || 0;
    const reqKey = npc.data.reqKey;
    const hasKey = !reqKey || (state.keys && state.keys[reqKey]);
    let mastOk = true, mastNote = '';
    if (sk === 'Superhuman') {
      const reqs = ['DarkStep','Electric','WaterKungFu','DragonBreath'];
      mastOk = reqs.every(r => (state.styleMastery[r]?.lv || 0) >= 300);
      mastNote = 'Requires 300 Mastery in Dark Step, Electric, Water Kung Fu & Dragon Breath.';
    } else if (sk === 'DeathStep') {
      mastOk = (state.styleMastery['DarkStep']?.lv || 0) >= 400;
      mastNote = 'Requires 400 Mastery in Dark Step + Library Key.';
    } else if (sk === 'SharkmanKarate') {
      mastOk = (state.styleMastery['WaterKungFu']?.lv || 0) >= 400;
      mastNote = 'Requires 400 Mastery in Water Kung Fu + Water Key.';
    } else if (sk === 'DragonTalon') {
      mastOk = (state.styleMastery['DragonBreath']?.lv || 0) >= 400;
      mastNote = 'Requires 400 Mastery in Dragon Breath + Fire Essence.';
    }
    const can = !owned && mastOk && hasKey && state.beli >= beliCost && (state.fragments || 0) >= fragCost;
    html += `<div class="card"><div class="card-title"><span>${st.name}</span><span style="color:#fde047;">${fragCost?fragCost.toLocaleString()+' Frags':''} ${beliCost?'$'+beliCost.toLocaleString():''}</span></div>
      <div class="card-sub">${st.desc}${mastNote?'<br><b>'+mastNote+'</b>':''}${reqKey?`<br>Key (${reqKey}): <b style="color:${hasKey?'#4ade80':'#f87171'};">${hasKey?'Owned':'Missing'}</b>`:''}</div>
      ${owned ? `<button class="btn btn-sm" onclick="state.equippedStyle='${sk}'; state.activeMode='style'; SaveManager.save(); openNPCDialog(npcs.find(n=>n.id==='${npc.id}'));" ${eq?'disabled':''}>${eq?'Equipped':'Equip'}</button>`
        : `<button class="btn btn-sm" onclick="buyStyleS2('${sk}',${beliCost},${fragCost},'${npc.id}')" ${can?'':'disabled'}>Learn ${st.name}</button>`}
    </div>`;
  } else if (npc.role === 'legendary_sword') {
    html += `<p class="card-sub" style="margin-top:0;">Legendary Second Sea blades. Collect all three at 300 Mastery to forge <b>True Triple Katana</b>.</p><div class="grid-2">` +
      ['Shisui','Saddi','Wando'].map(sk => {
        const sw = SWORDS[sk], owned = state.ownedSwords.includes(sk);
        return `<div class="card"><div class="card-title"><span>${sw.name}</span><span style="color:#4ade80;">$${sw.price.toLocaleString()}</span></div>
          <div class="card-sub">${sw.desc}</div>
          <button class="btn btn-sm" onclick="buySword('${sk}','${npc.id}')" ${owned||state.beli<sw.price?'disabled':''}>${owned?'Owned':'Buy'}</button></div>`;
      }).join('') + `</div>`;
  } else if (npc.role === 'ttk_npc') {
    const owned = state.ownedSwords.includes('TrueTripleKatana');
    const hasAll = ['Shisui','Saddi','Wando'].every(k => state.ownedSwords.includes(k) && (state.swordMastery[k]?.lv || 0) >= 300);
    html += `<div class="card"><div class="card-title">True Triple Katana</div>
      <div class="card-sub">Requires <b>Shisui</b>, <b>Saddi</b>, and <b>Wando</b> all at <b>300+ Mastery</b> + <b>$2,000,000</b>.</div>
      <button class="btn" onclick="forgeTTK('${npc.id}')" ${owned||!hasAll||state.beli<2000000?'disabled':''}>${owned?'Already Forged':'Forge True Triple Katana ($2M)'}</button></div>`;
  } else if (npc.role === 'rengoku_chest') {
    const owned = state.ownedSwords.includes('Rengoku');
    const hasKey = state.keys && state.keys.hiddenKey;
    html += `<div class="card"><div class="card-title">Ice Castle Secret Chest</div>
      <div class="card-sub">A blazing katana rests inside. Requires the <b>Hidden Key</b> dropped by the Awakened Ice Admiral.</div>
      <button class="btn" onclick="claimRengoku('${npc.id}')" ${owned||!hasKey?'disabled':''}>${owned?'Already Claimed':(hasKey?'Unlock Rengoku':'Needs Hidden Key')}</button></div>`;
  } else if (npc.role === 'race_v2') {
    const tier = state.raceTier || 1;
    const fl = state.flowers || { red: false, blue: false, yellow: false };
    const allFlowers = fl.red && fl.blue && fl.yellow;
    html += `<div class="card"><div class="card-title">Alchemist (Race V2 Flower Quest)</div>
      <div class="card-sub">Evolve your <b>${state.race}</b> race to <b>V2</b>! Requires <b>Lv 850+</b>, <b>$500,000</b>, and all 3 Flowers:<br>
      🔴 Red Flower (Green Zone, Day): <b style="color:${fl.red?'#4ade80':'#f87171'};">${fl.red?'Collected':'Missing'}</b><br>
      🔵 Blue Flower (Graveyard, Night): <b style="color:${fl.blue?'#4ade80':'#f87171'};">${fl.blue?'Collected':'Missing'}</b><br>
      🟡 Yellow Flower (Sea 2 Mobs drop): <b style="color:${fl.yellow?'#4ade80':'#f87171'};">${fl.yellow?'Collected':'Missing'}</b></div>
      <div class="grid-2" style="margin-top:8px;">
        <button class="btn btn-sm btn-sec" onclick="state.flowerQuestActive=true;SaveManager.save();UIManager.toast('Flower Quest started!');openNPCDialog(npcs.find(n=>n.id==='${npc.id}'));" ${state.flowerQuestActive||tier>=2?'disabled':''}>${state.flowerQuestActive?'Quest Active':'Start Flower Quest'}</button>
        <button class="btn btn-sm" onclick="upgradeRaceV2('${npc.id}')" ${tier>=2||state.level<850||state.beli<500000||!allFlowers?'disabled':''}>${tier>=2?'Already V2+':'Evolve to V2 ($500,000)'}</button>
      </div></div>`;
  } else if (npc.role === 'race_v3') {
    const tier = state.raceTier || 1;
    const killedSwan = (state.bossesDefeated['DonSwan'] || 0) > 0;
    const v3Info = getRaceV3TrialStatus();
    html += `<div class="card"><div class="card-title">Arowe (Race V3 Trial)</div>
      <div class="card-sub">Unlock your <b>${state.race} V3</b> awakening! Requires <b>Race V2</b>, <b>Lv 1000+</b>, defeating <b>Don Swan</b>, <b>$2,000,000</b>, and your Race Trial:<br>
      🎯 <b>${state.race} Trial:</b> ${v3Info.desc} — <b style="color:${v3Info.done?'#4ade80':'#fbbf24'};">${v3Info.progress}</b></div>
      <button class="btn" onclick="upgradeRaceV3('${npc.id}')" ${tier>=3||tier<2||state.level<1000||!killedSwan||!v3Info.done||state.beli<2000000?'disabled':''}>${tier>=3?'Already V3':'Evolve to V3 ($2,000,000)'}</button></div>`;
  } else if (npc.role === 'ghoul_npc') {
    const ect = state.ectoplasm || 0, hasTorch = state.keys && state.keys.hellfireTorch;
    const hasMask = state.ownedAccessories.includes('GhoulMask');
    const hasMB = state.ownedSwords.includes('MidnightBlade');
    const hasBR = (state.ownedGuns||[]).includes('BizarreRifle');
    html += `<div class="card"><div class="card-title">Experimic (Cursed Ship)</div>
      <div class="card-sub">Ectoplasm: <b style="color:#c084fc;">${ect}</b> · Hellfire Torch: <b style="color:${hasTorch?'#4ade80':'#f87171'};">${hasTorch?'Owned':'Missing'}</b></div>
      <div class="grid-2" style="margin-top:8px;">
        <button class="btn btn-sm" onclick="unlockGhoul('${npc.id}')" ${state.race==='Ghoul'||state.level<1000||ect<100||!hasTorch?'disabled':''}>${state.race==='Ghoul'?'Race: Ghoul':'Unlock Ghoul (100 Ect + Torch)'}</button>
        <button class="btn btn-sm btn-sec" onclick="buyGhoulMask('${npc.id}')" ${hasMask||ect<50?'disabled':''}>${hasMask?'Mask Owned':'Ghoul Mask (50 Ect)'}</button>
        <button class="btn btn-sm btn-sec" onclick="buyEctoplasmSword('MidnightBlade',100,'${npc.id}')" ${hasMB||ect<100?'disabled':''}>${hasMB?'Midnight Blade Owned':'Midnight Blade (100 Ect)'}</button>
        <button class="btn btn-sm btn-sec" onclick="buyEctoplasmGun('BizarreRifle',25,'${npc.id}')" ${hasBR||ect<25?'disabled':''}>${hasBR?'Bizarre Rifle Owned':'Bizarre Rifle (25 Ect)'}</button>
      </div></div>`;
  } else if (npc.role === 'trevor_swan') {
    const validFruits = (state.physicalFruits || []).filter(pf => FRUITS[pf.fruitKey] && FRUITS[pf.fruitKey].price >= 1000000);
    html += `<div class="card"><div class="card-title">Trevor (Swan Mansion)</div>
      <div class="card-sub">${state.swanUnlocked ? '<b style="color:#4ade80;">Swan Room Unlocked!</b> You may challenge Don Swan.' : 'Give Trevor a physical Blox Fruit worth <b>$1,000,000+</b> to unseal Don Swan!'}</div>
      ${state.swanUnlocked ? '' : (validFruits.length === 0 ? '<p class="card-sub" style="color:#f87171;">No $1M+ physical fruits in your inventory.</p>' : `<div class="grid-2" style="margin-top:8px;">${validFruits.map(pf => `<button class="btn btn-sm" onclick="sacrificeFruitForSwan('${pf.id}','${npc.id}')">Give ${FRUITS[pf.fruitKey].icon} ${FRUITS[pf.fruitKey].name}</button>`).join('')}</div>`)}</div>`;
  } else if (npc.role === 'factory_gate') {
    const now = Date.now();
    const cdLeft = Math.max(0, Math.ceil(((state.factoryNextAt || 0) - now) / 1000));
    html += `<div class="card"><div class="card-title">🏭 Kingdom of Rose Factory</div>
      <div class="card-sub">Breach the Factory Core! Destroying the Core rewards a <b>Random Physical Blox Fruit</b>, <b>+500 Fragments</b>, and a chance at <b>Acidum Rifle</b>.</div>
      <button class="btn" onclick="startFactoryRaid()" ${cdLeft>0?'disabled':''}>${cdLeft>0?`Factory Cooldown: ${cdLeft}s`:'🚨 Start Factory Raid'}</button></div>`;
  } else if (npc.role === 'fruit_trader') {
    const pfs = state.physicalFruits || [];
    const onlineEntries = window.remotePlayers ? Object.entries(window.remotePlayers) : [];
    html += `<div class="card"><div class="card-title">☕ Cafe Fruit Trader</div>
      <div class="card-sub">Exchange <b>2 Physical Fruits</b> for a guaranteed <b>Rare+</b> fruit, or gift a Physical Fruit to an online player in your server!</div>
      <button class="btn btn-sm" onclick="cafeExchangeFruits('${npc.id}')" ${pfs.length<2?'disabled':''}>Exchange 2 Fruits → Rare+ Fruit (${pfs.length}/2)</button></div>`;
    if (onlineEntries.length > 0) {
      html += `<div class="card" style="margin-top:8px;"><div class="card-title">2-Player Live Fruit Trading</div><div class="grid-2" style="margin-top:6px;">` +
        onlineEntries.slice(0, 4).map(([uid, rp]) => `<button class="btn btn-sm btn-sec" onclick="closeModal('npcModal');if(window.OnlineManager)OnlineManager.sendTradeInvite('${uid}');">🤝 Trade with ${rp.name||'Player'}</button>`).join('') +
        `</div></div>`;
    }
  } else if (npc.role === 'aura_shop') {
    const frags = state.fragments || 0;
    const owned = state.ownedHakiColors || ['Default'];
    const cur = state.hakiColor || 'Default';
    html += `<div class="card"><div class="card-title"><span>🎨 Barista Cousin (Aura Colors)</span><span style="color:#c084fc;">${frags.toLocaleString()} Fragments</span></div>
      <div class="card-sub">Recolor your Enhancement Haki limbs, weapons, and slash arcs!</div><div class="grid-3" style="margin-top:8px;">` +
      Object.entries(HAKI_COLORS).map(([k, hc]) => {
        const isOwned = owned.includes(k), isEq = cur === k;
        return `<div class="card" style="border-color:${hc.color};">
          <div class="card-title"><span style="color:${hc.color};">● ${hc.name}</span><span style="font-size:10px;color:${RARITY_COLORS[hc.rarity]};">${hc.rarity}</span></div>
          <div class="card-sub">${hc.cost===0?'Free':`${hc.cost.toLocaleString()} Frags`}</div>
          ${isOwned
            ? `<button class="btn btn-sm ${isEq?'btn-sec':''}" onclick="equipHakiColor('${k}','${npc.id}')" ${isEq?'disabled':''}>${isEq?'Equipped':'Equip'}</button>`
            : `<button class="btn btn-sm" onclick="buyHakiColor('${k}','${npc.id}')" ${frags<hc.cost?'disabled':''}>Buy (${hc.cost}f)</button>`}
        </div>`;
      }).join('') + `</div></div>`;
  } else if (npc.role === 'seabeast_summon') {
    const cd = Math.max(0, Math.ceil(((window._sbCdAt || 0) - Date.now()) / 1000));
    html += `<div class="card"><div class="card-title">🐉 Sea Beast Lure</div>
      <div class="card-sub">Lure a <b>Sea Beast [Lv 1000]</b> in Kingdom of Rose waters! Drops <b>+250 Fragments</b> and <b>25% Fist of Darkness</b> (also counts for Shark V3).</div>
      <button class="btn" onclick="summonSeaBeast()" ${cd>0?'disabled':''}>${cd>0?`Cooldown: ${cd}s`:'🌊 Summon Sea Beast'}</button></div>`;
  } else if (npc.role === 'flower_node') {
    const flKey = npc.data.flower;
    const isRightTime = npc.data.time === 'day' ? !window.isNightTime : !!window.isNightTime;
    const owned = state.flowers && state.flowers[flKey];
    html += `<div class="card"><div class="card-title">${npc.name}</div>
      <div class="card-sub">${!state.flowerQuestActive ? 'Talk to <b>Alchemist</b> on Green Zone first to start the Flower Quest.' : owned ? 'You already collected this flower!' : !isRightTime ? `Only blooms during <b>${npc.data.time === 'day' ? 'Daytime' : 'Nighttime'}</b>!` : 'Ready to pick!' }</div>
      <button class="btn" onclick="collectFlower('${flKey}','${npc.id}')" ${!state.flowerQuestActive||owned||!isRightTime?'disabled':''}>${owned?'Collected':'Pick Flower'}</button></div>`;
  } else if (npc.role === 'raid_lab') {
    const frags = state.fragments || 0;
    const ef = state.equippedFruit;
    const awkList = (ef && FRUITS[ef]) ? (state.awakenedMoves?.[ef] || []) : [];
    const awkCosts = { Z:500, F:2000, X:3000, C:4000, V:5000 };
    const hasBrain = state.keys && state.keys.coreBrain;
    html += `<div class="card"><div class="card-title"><span>🧪 Hot &amp; Cold Raid Lab</span><span style="color:#c084fc;">${frags.toLocaleString()} Fragments</span></div>
      <div class="card-sub">Start a <b>Fruit Raid</b> ($100,000) to earn <b>1,000 Fragments</b>, summon the <b>Order Raid Boss</b>, or unlock <b>Cyborg</b>.</div>
      <div class="grid-3" style="margin-top:8px;">
        <button class="btn btn-sm" onclick="startFruitRaid('${npc.id}')" ${state.beli<100000?'disabled':''}>🔥 Start Raid ($100k)</button>
        <button class="btn btn-sm btn-sec" onclick="summonOrderBoss('${npc.id}')" ${frags<1000?'disabled':''}>⚡ Order Raid (1,000 Frags)</button>
        <button class="btn btn-sm btn-sec" onclick="unlockCyborg('${npc.id}')" ${state.race==='Cyborg'||!hasBrain||frags<2500?'disabled':''}>${state.race==='Cyborg'?'Race: Cyborg':'🤖 Cyborg (Core + 2.5k Frags)'}</button>
      </div></div>`;
    if (ef && FRUITS[ef]) {
      const hasV2 = typeof AWAKENED_MOVES !== 'undefined' && AWAKENED_MOVES[ef];
      const advCost = (ef === 'Phoenix' ? { Z:1000, F:2000, X:3000, C:4500, V:5000 } : awkCosts);
      html += `<div class="card" style="margin-top:8px;"><div class="card-title">Awaken ${FRUITS[ef].name} ${hasV2?'(V2 Moveset + New VFX)':'(+35% Skill DMG)'}</div><div class="grid-3" style="margin-top:6px;">` +
        FRUITS[ef].skills.map(sk => {
          const done = awkList.includes(sk.key);
          const cost = advCost[sk.key] || 3000;
          const v2Name = (hasV2 && hasV2[sk.key]) ? hasV2[sk.key].name : sk.name;
          return `<button class="btn btn-sm ${done?'btn-sec':''}" onclick="awakenMove('${ef}','${sk.key}',${cost},'${npc.id}')" ${done||frags<cost?'disabled':''}>${sk.key}: ${done?v2Name+' ✓':sk.name+' → '+v2Name+' ('+cost+'f)'}</button>`;
        }).join('') + `</div></div>`;
    }
  } else if (npc.role === 'darkbeard_altar') {
    const hasFist = state.keys && state.keys.fistOfDarkness;
    const frags = state.fragments || 0;
    html += `<div class="card"><div class="card-title">🌑 Dark Arena Altar</div>
      <div class="card-sub">Summon <b>Darkbeard [Lv 1000]</b> using a <b>Fist of Darkness</b> or <b>500 Fragments</b>! Drops <b>Dark Coat</b> &amp; <b>1,500 Fragments</b>.</div>
      <button class="btn" onclick="summonDarkbeard('${npc.id}')" ${!hasFist&&frags<500?'disabled':''}>${hasFist?'Summon with Fist of Darkness':'Summon Darkbeard (500 Frags)'}</button></div>`;
  } else if (npc.role === 'boss_rush_s2') {
    const unlocked = (state.bossesDefeated['DonSwan'] || 0) > 0;
    html += `<div class="card"><div class="card-title"><span>⚔️ Second Sea Boss Rush</span><span style="color:${unlocked?'#4ade80':'#f87171'};">${unlocked?'UNLOCKED':'LOCKED'}</span></div>
      <div class="card-sub">Fight Second Sea bosses back-to-back! Defeat <b>Don Swan</b> to unlock.</div>
      <button class="btn" onclick="startSea2BossRush()" ${unlocked?'':'disabled'}>🔥 Start Second Sea Boss Rush</button></div>`;
  }

  body.innerHTML = html;
  document.getElementById('npcModal').classList.add('open');
}

window.acceptQuest = (qid) => {
  const q = QUESTS.find(x => x.id === qid); if (!q) return;
  if (state.level < q.lv) { UIManager.toast(`Requires Lv ${q.lv} to accept ${q.name}!`); return; }
  state.activeQuest = { id: q.id, kills: 0 };
  AudioManager.play('click'); UIManager.toast(`Accepted: ${q.name}`); closeModal('npcModal');
};
window.buySword = (sk, npcId) => {
  const sw = SWORDS[sk];
  if (state.beli < sw.price || state.ownedSwords.includes(sk)) return;
  state.beli -= sw.price; state.ownedSwords.push(sk); state.equippedSword = sk; state.activeMode = 'sword';
  if (!state.swordMastery[sk]) state.swordMastery[sk] = { lv: 1, xp: 0 }; AudioManager.play('chest');
  UIManager.toast(`Bought & equipped ${sw.name}!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.buyStyle = (sk, npcId) => {
  const st = STYLES[sk];
  if (state.beli < st.price || state.ownedStyles.includes(sk)) return;
  state.beli -= st.price; state.ownedStyles.push(sk); state.equippedStyle = sk; state.activeMode = 'style';
  if (!state.styleMastery[sk]) state.styleMastery[sk] = { lv: 1, xp: 0 }; AudioManager.play('levelup');
  UIManager.toast(`Learned ${st.name}!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.buyAbility = (ab, cost, npcId) => {
  if (state.beli < cost) return; state.beli -= cost;
  if (ab === 'geppo') state.haki.geppoUnlocked = true;
  if (ab === 'enh') { state.haki.enhUnlocked = true; state.haki.enhActive = true; }
  if (ab === 'flash') state.haki.flashUnlocked = true;
  if (ab === 'obs') { state.haki.obsUnlocked = true; state.haki.obsActive = true; }
  AudioManager.play('levelup'); UIManager.toast('Ability unlocked!'); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.buyBoat = (bid, npcId) => {
  const b = BOATS.find(x => x.id === bid);
  if (!b || state.beli < b.price) return;
  state.beli -= b.price; state.ownedBoats.push(bid); state.equippedBoat = bid; player.boatHp = b.hp; player.boatMaxHp = b.hp;
  AudioManager.play('chest'); SaveManager.save(); openNPCDialog(npcs.find(n => n.id === npcId));
};
window.equipBoat = (bid, npcId) => { const b = BOATS.find(x => x.id === bid); state.equippedBoat = bid; if (b) { player.boatHp = b.hp; player.boatMaxHp = b.hp; } SaveManager.save(); openNPCDialog(npcs.find(n => n.id === npcId)); };
window.buyAccessory = (ak, npcId) => {
  const a = ACCESSORIES[ak]; if (state.beli < a.price) return;
  state.beli -= a.price; state.ownedAccessories.push(ak); state.equippedAccessory = ak;
  AudioManager.play('chest'); SaveManager.save(); openNPCDialog(npcs.find(n => n.id === npcId));
};
window.resetStats = () => {
  if (state.beli < 25000) return; state.beli -= 25000;
  const spent = (state.stats.melee - 1) + (state.stats.defense - 1) + (state.stats.sword - 1) + (state.stats.fruit - 1) + ((state.stats.gun || 1) - 1);
  state.stats = { melee: 1, defense: 1, sword: 1, fruit: 1, gun: 1 }; state.statPoints += spent;
  AudioManager.play('levelup'); UIManager.toast(`Stats reset! ${spent} points refunded.`);
  SaveManager.save(); closeModal('npcModal');
};
window.claimSaber = () => {
  if (state.ownedSwords.includes('Saber')) return;
  state.ownedSwords.push('Saber'); state.equippedSword = 'Saber'; state.activeMode = 'sword';
  if (!state.swordMastery['Saber']) state.swordMastery['Saber'] = { lv: 1, xp: 0 }; AudioManager.play('levelup');
  UIManager.toast('Obtained Legendary Sword: Saber!'); SaveManager.save(); closeModal('npcModal');
};


window.startSea2Trial = (npcId) => {
  state.sea2QuestStep = 1;
  SaveManager.save();
  UIManager.toast('Trial Accepted! Defeat Ice Admiral (Trial) at Frozen Village!');
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.buyStyleS2 = (sk, beliCost, fragCost, npcId) => {
  if (state.beli < beliCost || (state.fragments || 0) < fragCost || state.ownedStyles.includes(sk)) return;
  state.beli -= beliCost;
  state.fragments = (state.fragments || 0) - fragCost;
  state.ownedStyles.push(sk); state.equippedStyle = sk; state.activeMode = 'style';
  if (!state.styleMastery[sk]) state.styleMastery[sk] = { lv: 1, xp: 0 };
  AudioManager.play('levelup'); UIManager.toast(`Learned ${STYLES[sk].name}!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.forgeTTK = (npcId) => {
  if (state.beli < 2000000 || state.ownedSwords.includes('TrueTripleKatana')) return;
  state.beli -= 2000000;
  state.ownedSwords.push('TrueTripleKatana'); state.equippedSword = 'TrueTripleKatana'; state.activeMode = 'sword';
  state.swordMastery['TrueTripleKatana'] = { lv: 1, xp: 0 };
  AudioManager.play('levelup'); UIManager.toast('Mythical Sword Forged: True Triple Katana!'); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.claimRengoku = (npcId) => {
  if (!state.keys?.hiddenKey || state.ownedSwords.includes('Rengoku')) return;
  state.keys.hiddenKey = false;
  state.ownedSwords.push('Rengoku'); state.equippedSword = 'Rengoku'; state.activeMode = 'sword';
  state.swordMastery['Rengoku'] = { lv: 1, xp: 0 };
  AudioManager.play('levelup'); UIManager.toast('Unlocked Legendary Sword: Rengoku!'); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.getRaceV3TrialStatus = () => {
  const r = state.race;
  if (r === 'Human') {
    const d = (state.bossesDefeated['Diamond']||0)>0, j = (state.bossesDefeated['Jeremy']||0)>0, f = (state.bossesDefeated['Fajita']||0)>0;
    const cnt = (d?1:0)+(j?1:0)+(f?1:0);
    return { desc: 'Defeat Diamond, Jeremy & Fajita', progress: `${cnt}/3 Bosses`, done: cnt === 3 };
  }
  if (r === 'Rabbit') {
    const c = state.s2ChestsCollected || 0;
    return { desc: 'Collect 15 Chests in Second Sea', progress: `${Math.min(15,c)}/15 Chests`, done: c >= 15 };
  }
  if (r === 'Shark') {
    const sb = state.bossesDefeated['SeaBeast'] || 0;
    return { desc: 'Defeat a Sea Beast', progress: `${Math.min(1,sb)}/1 Sea Beast`, done: sb >= 1 };
  }
  if (r === 'Angel') {
    const k = state.s2KillsForV3 || 0;
    return { desc: 'Defeat 25 Second Sea Enemies', progress: `${Math.min(25,k)}/25 Kills`, done: k >= 25 };
  }
  if (r === 'Cyborg') {
    const hasPf = (state.physicalFruits || []).length > 0;
    const hasFr = (state.fragments || 0) >= 500;
    return { desc: 'Deliver 1 Physical Fruit (or 500 Frags)', progress: hasPf ? '1/1 Fruit Ready' : (hasFr ? '500 Frags Ready' : '0/1 Fruit'), done: hasPf || hasFr };
  }
  // Ghoul V3 (Night Hunt — solo-friendly replacement for PvP kills)
  const gk = state.ghoulNightKills || 0;
  return { desc: 'Night Hunt: Defeat 15 Sea 2 Enemies at Night', progress: `${Math.min(15,gk)}/15 Night Kills`, done: gk >= 15 };
};
window.upgradeRaceV2 = (npcId) => {
  const fl = state.flowers || {};
  if (state.level < 850 || state.beli < 500000 || (state.raceTier || 1) >= 2 || !fl.red || !fl.blue || !fl.yellow) return;
  state.beli -= 500000; state.raceTier = 2; state.flowerQuestActive = false;
  AudioManager.play('levelup'); UIManager.toast(`${state.race} evolved to V2!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.upgradeRaceV3 = (npcId) => {
  const v3 = getRaceV3TrialStatus();
  if (state.level < 1000 || state.beli < 2000000 || (state.raceTier || 1) >= 3 || !v3.done) return;
  if (state.race === 'Cyborg') {
    if ((state.physicalFruits || []).length > 0) state.physicalFruits.shift();
    else if ((state.fragments || 0) >= 500) state.fragments -= 500;
    else return;
  }
  state.beli -= 2000000; state.raceTier = 3;
  AudioManager.play('levelup'); UIManager.toast(`${state.race} evolved to V3!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.buyFragGun = (gk, cost, npcId) => {
  if ((state.fragments || 0) < cost || (state.ownedGuns || []).includes(gk)) return;
  state.fragments -= cost;
  state.ownedGuns = state.ownedGuns || []; state.gunMastery = state.gunMastery || {};
  state.ownedGuns.push(gk); state.gunMastery[gk] = { lv: 1, xp: 0 };
  state.equippedGun = gk; state.activeMode = 'gun';
  AudioManager.play('levelup'); UIManager.toast(`Purchased ${GUNS[gk].name}!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.buyEctoplasmSword = (sk, cost, npcId) => {
  if ((state.ectoplasm || 0) < cost || state.ownedSwords.includes(sk)) return;
  state.ectoplasm -= cost; state.ownedSwords.push(sk); state.equippedSword = sk; state.activeMode = 'sword';
  state.swordMastery[sk] = { lv: 1, xp: 0 };
  AudioManager.play('levelup'); UIManager.toast(`Unlocked ${SWORDS[sk].name}!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.buyEctoplasmGun = (gk, cost, npcId) => {
  if ((state.ectoplasm || 0) < cost || (state.ownedGuns || []).includes(gk)) return;
  state.ectoplasm -= cost; state.ownedGuns = state.ownedGuns || []; state.gunMastery = state.gunMastery || {};
  state.ownedGuns.push(gk); state.gunMastery[gk] = { lv: 1, xp: 0 };
  state.equippedGun = gk; state.activeMode = 'gun';
  AudioManager.play('levelup'); UIManager.toast(`Unlocked ${GUNS[gk].name}!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.sacrificeFruitForSwan = (pfId, npcId) => {
  const idx = (state.physicalFruits || []).findIndex(p => p.id === pfId);
  if (idx === -1) return;
  const f = FRUITS[state.physicalFruits[idx].fruitKey];
  if (!f || f.price < 1000000) return;
  state.physicalFruits.splice(idx, 1);
  state.swanUnlocked = true;
  AudioManager.play('quest'); UIManager.toast('Trevor accepted your fruit! Don Swan is now unsealed!'); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.collectFlower = (flKey, npcId) => {
  if (!state.flowerQuestActive) return;
  state.flowers = state.flowers || { red: false, blue: false, yellow: false };
  state.flowers[flKey] = true;
  AudioManager.play('chest'); UIManager.toast(`Collected ${flKey.toUpperCase()} Flower!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.startFactoryRaid = () => {
  const now = Date.now();
  if ((state.factoryNextAt || 0) > now) return;
  state.factoryNextAt = now + 300000;
  closeModal('npcModal');
  const b = BOSS_TYPES.FactoryCore;
  enemies.push({
    id: `boss_FactoryCore_${now}`, isBoss: true, summonedOnly: true, typeKey: 'FactoryCore', islandId: 'kingdom_of_rose',
    name: b.name, lv: b.lv, maxHp: b.hp, hp: b.hp, dmg: 0, xp: b.xp, beli: b.beli, color: b.color, spd: 0, size: b.size,
    homeX: player.x, homeY: player.y - 160, x: player.x, y: player.y - 160, vx: 0, vy: 0, atkCd: 0, specCd: 99, telegraph: null, respawn: 0, aggro: true, hitFlash: 0, announced: true
  });
  for (let i = 0; i < 3; i++) {
    const def = ENEMY_TYPES.FactoryStaff;
    const ang = (i / 3) * Math.PI * 2;
    enemies.push({
      id: `factory_mob_${now}_${i}`, isBoss: false, summonedOnly: true, typeKey: 'FactoryStaff', islandId: 'kingdom_of_rose',
      name: 'Factory Guard', lv: def.lv, maxHp: def.hp, hp: def.hp, dmg: def.dmg, xp: def.xp, beli: def.beli, color: def.color, spd: def.spd, size: 20,
      homeX: player.x + Math.cos(ang)*140, homeY: player.y - 160 + Math.sin(ang)*140, x: player.x + Math.cos(ang)*140, y: player.y - 160 + Math.sin(ang)*140,
      vx: 0, vy: 0, atkCd: 0, telegraph: null, respawn: 0, aggro: true, hitFlash: 0
    });
  }
  UIManager.toast('🏭 FACTORY RAID STARTED! Destroy the Factory Core for a Random Fruit!');
};
window.cafeExchangeFruits = (npcId) => {
  if ((state.physicalFruits || []).length < 2) return;
  state.physicalFruits.splice(0, 2);
  const pool = Object.keys(FRUITS).filter(k => ['Rare','Legendary','Mythical'].includes(FRUITS[k].rarity));
  const fk = pool[Math.floor(Math.random() * pool.length)];
  state.physicalFruits.push({ id: `pf_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, fruitKey: fk });
  AudioManager.play('levelup'); UIManager.toast(`Traded 2 fruits for ${FRUITS[fk].icon} ${FRUITS[fk].name}!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.giftFirstFruitTo = (uid, name, npcId) => {
  if (!(state.physicalFruits || []).length) return;
  const pf = state.physicalFruits.shift();
  if (window.OnlineManager && OnlineManager.sendChat) {
    OnlineManager.sendChat(`🎁 Gifted ${FRUITS[pf.fruitKey].name} to ${name} at the Cafe!`);
  }
  AudioManager.play('quest'); UIManager.toast(`Gifted ${FRUITS[pf.fruitKey].name} to ${name}!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.dropPhysicalFruit = (pfId) => {
  const idx = (state.physicalFruits || []).findIndex(p => p.id === pfId);
  if (idx === -1) return;
  const pf = state.physicalFruits.splice(idx, 1)[0];
  worldFruits.push({ id: `drop_${Date.now()}`, fruitKey: pf.fruitKey, x: player.x + 42, y: player.y + 10 });
  AudioManager.play('click'); UIManager.toast(`Dropped ${FRUITS[pf.fruitKey].name} on the ground!`); SaveManager.save();
};
window.summonSeaBeast = () => {
  const now = Date.now();
  if ((window._sbCdAt || 0) > now) return;
  window._sbCdAt = now + 90000;
  closeModal('npcModal');
  const b = BOSS_TYPES.SeaBeast;
  enemies.push({
    id: `boss_SeaBeast_${now}`, isBoss: true, summonedOnly: true, typeKey: 'SeaBeast', islandId: 'kingdom_of_rose',
    name: b.name, lv: b.lv, maxHp: b.hp, hp: b.hp, dmg: b.dmg, xp: b.xp, beli: b.beli, color: b.color, spd: 135, size: b.size,
    homeX: player.x + 120, homeY: player.y + 120, x: player.x + 120, y: player.y + 120,
    vx: 0, vy: 0, atkCd: 0, specCd: 2.5, telegraph: null, respawn: 0, aggro: true, hitFlash: 0, announced: true
  });
  UIManager.toast('🐉 A Sea Beast has emerged from the depths!');
};
window.unlockGhoul = (npcId) => {
  if (state.level < 1000 || (state.ectoplasm || 0) < 100 || !state.keys?.hellfireTorch) return;
  state.ectoplasm -= 100; state.keys.hellfireTorch = false; state.race = 'Ghoul'; state.raceTier = 1;
  AudioManager.play('levelup'); UIManager.toast('Transformed into Ghoul Race!'); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.buyGhoulMask = (npcId) => {
  if ((state.ectoplasm || 0) < 50 || state.ownedAccessories.includes('GhoulMask')) return;
  state.ectoplasm -= 50; state.ownedAccessories.push('GhoulMask'); state.equippedAccessory = 'GhoulMask';
  AudioManager.play('chest'); UIManager.toast('Equipped Ghoul Mask!'); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.fruitRaid = { active: false, island: 1, maxIslands: 5, returnX: 0, returnY: 0, npcId: null };
window.advanceFruitRaidIsland = () => {
  if (!window.fruitRaid || !window.fruitRaid.active) return;
  window.fruitRaid.island++;
  const islNum = window.fruitRaid.island;
  const ri = (typeof RAID_ISLANDS !== 'undefined' && RAID_ISLANDS[islNum - 1]) || { x: player.x, y: player.y, r: 560, accent: '#f97316' };
  player.x = ri.x; player.y = ri.y + 220; player.vx = 0; player.vy = 0;
  state.inBoat = false;
  slashVFX.push({ x: player.x, y: player.y, ang: 0, r: 120, color: ri.accent, life: 0.45, maxLife: 0.45, kind: 'ring' });
  if (islNum < 5) {
    const count = 2 + islNum;
    const def = ENEMY_TYPES.LabSubordinate;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      enemies.push({
        id: `raid_mob_${Date.now()}_${i}`, isBoss: false, isRaidMob: true, summonedOnly: true, typeKey: 'LabSubordinate', islandId: ri.id || 'hot_and_cold',
        name: `Raid Island ${islNum} Guard`, lv: 1100 + islNum * 40, maxHp: Math.floor(def.hp * (0.85 + islNum * 0.12)), hp: Math.floor(def.hp * (0.85 + islNum * 0.12)), dmg: def.dmg,
        xp: def.xp, beli: def.beli, color: ri.accent, spd: 162, size: 20,
        homeX: ri.x + Math.cos(ang)*170, homeY: ri.y - 60 + Math.sin(ang)*170,
        x: ri.x + Math.cos(ang)*170, y: ri.y - 60 + Math.sin(ang)*170,
        vx: 0, vy: 0, atkCd: 0, telegraph: null, respawn: 0, aggro: true, hitFlash: 0
      });
    }
    UIManager.toast(`🔥 Warped to Raid Island ${islNum}/5! Defeat ${count} Guards!`);
  } else if (islNum === 5) {
    const b = BOSS_TYPES.SmokeAdmiral;
    enemies.push({
      id: `raid_boss_${Date.now()}`, isBoss: true, isRaidBoss: true, summonedOnly: true, typeKey: 'SmokeAdmiral', islandId: ri.id || 'hot_and_cold',
      name: 'Awakened Raid Master', lv: 1250, maxHp: Math.floor(b.hp * 0.85), hp: Math.floor(b.hp * 0.85), dmg: b.dmg,
      xp: b.xp, beli: b.beli, color: '#fde047', spd: 145, size: 44,
      homeX: ri.x, homeY: ri.y - 140, x: ri.x, y: ri.y - 140,
      vx: 0, vy: 0, atkCd: 0, specCd: 2, telegraph: null, respawn: 0, aggro: true, hitFlash: 0, announced: true
    });
    UIManager.toast('🔥 Raid Island 5/5 (FINAL): Defeat the Awakened Raid Master for +1,000 Fragments!');
  }
};
window.buyHakiColor = (k, npcId) => {
  const hc = HAKI_COLORS[k]; if (!hc || (state.fragments||0) < hc.cost) return;
  state.fragments -= hc.cost;
  state.ownedHakiColors = state.ownedHakiColors || ['Default'];
  if (!state.ownedHakiColors.includes(k)) state.ownedHakiColors.push(k);
  state.hakiColor = k;
  AudioManager.play('levelup'); UIManager.toast(`Unlocked & Equipped ${hc.name} Aura!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.equipHakiColor = (k, npcId) => {
  if (!(state.ownedHakiColors || ['Default']).includes(k)) return;
  state.hakiColor = k;
  AudioManager.play('click'); UIManager.toast(`Equipped ${HAKI_COLORS[k].name} Aura!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.joinCoopRaid = (kind) => {
  if (!state || state.currentSea !== 2) { UIManager.toast('Sail to Second Sea first to join Co-Op Raids!'); return; }
  if (kind === 'fruit') {
    window.fruitRaid = { active: true, island: 0, maxIslands: 5, returnX: player.x, returnY: player.y, npcId: null };
    advanceFruitRaidIsland();
  } else if (kind === 'law') {
    const isl = ISLANDS.find(i => i.id === 'hot_and_cold');
    if (isl) { player.x = isl.x + 220; player.y = isl.y - 160; state.inBoat = false; }
    UIManager.toast('⚡ Joined Co-Op Law Raid at Hot & Cold Lab!');
  }
};
window.startFruitRaid = (npcId) => {
  if (state.beli < 100000) return;
  state.beli -= 100000;
  closeModal('npcModal');
  window.fruitRaid = { active: true, island: 0, maxIslands: 5, returnX: player.x, returnY: player.y, npcId: npcId || null };
  advanceFruitRaidIsland();
  if (window.OnlineManager && OnlineManager.emitRaidInvite) OnlineManager.emitRaidInvite('fruit');
};
window.awakenMove = (fruitKey, moveKey, cost, npcId) => {
  if ((state.fragments || 0) < cost) return;
  state.awakenedMoves = state.awakenedMoves || {};
  state.awakenedMoves[fruitKey] = state.awakenedMoves[fruitKey] || [];
  if (state.awakenedMoves[fruitKey].includes(moveKey)) return;
  state.fragments -= cost;
  state.awakenedMoves[fruitKey].push(moveKey);
  AudioManager.play('levelup'); UIManager.toast(`Awakened ${FRUITS[fruitKey].name} [${moveKey}]!`); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.summonOrderBoss = () => {
  if ((state.fragments || 0) < 1000) return;
  state.fragments -= 1000; closeModal('npcModal');
  const now = Date.now();
  for (let i = 0; i < 3; i++) {
    const def = ENEMY_TYPES.LabSubordinate;
    const ang = (i / 3) * Math.PI * 2;
    enemies.push({
      id: `law_guard_${now}_${i}`, isBoss: false, summonedOnly: true, typeKey: 'LabSubordinate', islandId: 'hot_and_cold',
      name: 'Law Lab Cyborg', lv: 1200, maxHp: def.hp, hp: def.hp, dmg: def.dmg,
      xp: def.xp, beli: def.beli, color: '#38bdf8', spd: 160, size: 20,
      homeX: player.x + Math.cos(ang)*150, homeY: player.y - 160 + Math.sin(ang)*150,
      x: player.x + Math.cos(ang)*150, y: player.y - 160 + Math.sin(ang)*150,
      vx: 0, vy: 0, atkCd: 0, telegraph: null, respawn: 0, aggro: true, hitFlash: 0
    });
  }
  const b = BOSS_TYPES.Order;
  enemies.push({
    id: `boss_Order_${now}`, isBoss: true, summonedOnly: true, typeKey: 'Order', islandId: 'hot_and_cold',
    name: b.name, lv: b.lv, maxHp: b.hp, hp: b.hp, dmg: b.dmg,
    xp: b.xp, beli: b.beli * 2, color: b.color, spd: 145, size: b.size,
    homeX: player.x, homeY: player.y - 200, x: player.x, y: player.y - 200,
    vx: 0, vy: 0, atkCd: 0, specCd: 2, telegraph: null, respawn: 0, aggro: true, hitFlash: 0, announced: true
  });
  UIManager.toast('⚡ LAW RAID STARTED! Defeat Order for Koko, Zebra Cap & Core Brain!');
  if (window.OnlineManager && OnlineManager.emitRaidInvite) OnlineManager.emitRaidInvite('law');
};
window.unlockCyborg = (npcId) => {
  if (!state.keys?.coreBrain || (state.fragments || 0) < 2500) return;
  state.keys.coreBrain = false; state.fragments -= 2500; state.race = 'Cyborg'; state.raceTier = 1;
  AudioManager.play('levelup'); UIManager.toast('Transformed into Cyborg Race!'); SaveManager.save();
  openNPCDialog(npcs.find(n => n.id === npcId));
};
window.summonDarkbeard = () => {
  if (state.keys?.fistOfDarkness) state.keys.fistOfDarkness = false;
  else if ((state.fragments || 0) >= 500) state.fragments -= 500;
  else return;
  closeModal('npcModal');
  const b = BOSS_TYPES.Darkbeard;
  enemies.push({
    id: `boss_Darkbeard_${Date.now()}`, isBoss: true, summonedOnly: true, typeKey: 'Darkbeard', islandId: 'dark_arena',
    name: b.name, lv: b.lv, maxHp: Math.floor(b.hp * 1.15), hp: Math.floor(b.hp * 1.15), dmg: Math.floor(b.dmg * 1.4),
    xp: b.xp, beli: b.beli * 3, color: b.color, spd: 142, size: b.size,
    homeX: player.x, homeY: player.y - 200, x: player.x, y: player.y - 200,
    vx: 0, vy: 0, atkCd: 0, specCd: 2, telegraph: null, respawn: 0, aggro: true, hitFlash: 0, announced: true
  });
  UIManager.toast('🌑 Darkbeard has been summoned!');
};
window.startSea2BossRush = () => {
  closeModal('npcModal');
  const queue = ['Diamond','Jeremy','Fajita','DonSwan','SmokeAdmiral','CursedCaptain','AwakenedIceAdmiral','TideKeeper'];
  if (typeof bossRush !== 'undefined') {
    bossRush.active = true; bossRush.mode = 'sea2'; bossRush.queue = queue; bossRush.idx = 0; bossRush.startTime = performance.now();
    bossRush.returnX = player.x; bossRush.returnY = player.y; bossRush.kills = 0; bossRush.total = queue.length;
    player.x = BOSS_ARENA.x; player.y = BOSS_ARENA.y + 320;
    if (typeof spawnNextRushBoss === 'function') spawnNextRushBoss();
  }
};
