/* =====================================================================
 * ЧАСТЬ 2 · СЦЕНА (Участник 2)
 * Ночной изометрический перекрёсток на canvas: дома, деревья, фонари,
 * машины с фарами, светофоры, красное зарево пробки, скорая с мигалкой.
 * Читает только состояние симуляции (s.q, s.phase, s.state, s.leaving, s.amb)
 * и ничего в логике не меняет.
 * Публичный API: window.Scene.draw(canvas, sim, dt, {playing, speed})
 *                window.Scene.setCrossName('ул. ...')
 * Зависит от: core/sim.js (Sim.mulberry32).
 * ===================================================================== */
(function(){
'use strict';
const {mulberry32}=window.Sim;
function lightColor(s,i){
  const inPhase=(s.phase===0)===(i<2);
  if(!inPhase||s.state==='allred')return '#e5484d';
  return s.state==='green'?'#2fbf71':'#f2b705';
}
const HV=[[0,1],[0,-1],[-1,0],[1,0]];
const QP=[i=>[165,125-i*15],i=>[195,235+i*15],i=>[235+i*15,165],i=>[125-i*15,195]];
let crossName='ул. Ибраимова';
window.addEventListener('cross',e=>{crossName=String(e.detail||crossName);});
/* ---------- изометрия ---------- */
const IW=520,IH=340,C45=.7071,S45=.3536;
const pr=(x,y,z)=>[260+(x-y)*C45,62+(x+y)*S45-(z||0)];
const ISO={px:0,c:null,n:''};
try{document.fonts.ready.then(()=>{ISO.px=0;});}catch(e){}
function poly(x,pts,fill){x.fillStyle=fill;x.beginPath();pts.forEach((p,i)=>{const q=pr(p[0],p[1],p[2]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);});x.closePath();x.fill();}
function box(x,x0,y0,w,h,z,top,sy,sx,z0){
  z0=z0||0;const x1=x0+w,y1=y0+h;
  poly(x,[[x0,y1,z0],[x1,y1,z0],[x1,y1,z],[x0,y1,z]],sy);
  poly(x,[[x1,y0,z0],[x1,y1,z0],[x1,y1,z],[x1,y0,z]],sx);
  poly(x,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],top);
}
function isoGround(x,k){x.setTransform(k*C45,k*S45,-k*C45,k*S45,k*260,k*62);}
function isoBg(px,py){
  if(ISO.px===px&&ISO.c&&ISO.n===crossName)return ISO.c;
  const c=document.createElement('canvas');c.width=px;c.height=py;
  const x=c.getContext('2d'),k=px/IW;
  x.setTransform(k,0,0,k,0,0);
  const sky=x.createLinearGradient(0,0,0,IH);sky.addColorStop(0,'#070a14');sky.addColorStop(1,'#0d1426');
  x.fillStyle=sky;x.fillRect(0,0,IW,IH);
  const r0=mulberry32(5);
  for(let i=0;i<80;i++){x.fillStyle='rgba(255,255,255,'+(.25+r0()*.6).toFixed(2)+')';x.fillRect(r0()*IW,r0()*120,1.2,1.2);}
  const mt=[];for(let X=-10;X<=IW+26;X+=26)mt.push([X,150-70*(.35+.65*Math.abs(Math.sin(X*.011+1)))*(.6+.4*r0())]);
  const mg=x.createLinearGradient(0,60,0,260);mg.addColorStop(0,'#27315f');mg.addColorStop(1,'#0a0e1c');
  x.fillStyle=mg;x.beginPath();x.moveTo(-10,IH);mt.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(IW+26,IH);x.closePath();x.fill();
  x.fillStyle='rgba(223,232,255,.8)';
  for(let i=1;i<mt.length-1;i++){const [X,Y]=mt[i];if(Y<112&&Y<mt[i-1][1]&&Y<mt[i+1][1]){x.beginPath();x.moveTo(X,Y);x.lineTo(X+9,Y+9);x.lineTo(X+3,Y+7);x.lineTo(X-2,Y+10);x.lineTo(X-9,Y+9);x.closePath();x.fill();}}
  isoGround(x,k);
  x.fillStyle='#0f1422';x.fillRect(0,0,360,360);
  x.fillStyle='#10261d';x.fillRect(222,222,138,138);
  x.fillStyle='#262d3f';x.fillRect(0,140,360,80);x.fillRect(140,0,80,360);
  x.fillStyle='#161b27';x.fillRect(0,150,360,60);x.fillRect(150,0,60,360);
  x.fillStyle='rgba(235,235,225,.32)';
  for(let i=0;i<6;i++){const o=152+i*10;x.fillRect(o,135,6,13);x.fillRect(o,212,6,13);x.fillRect(135,o,13,6);x.fillRect(212,o,13,6);}
  x.strokeStyle='rgba(233,213,138,.75)';x.lineWidth=1.2;x.setLineDash([7,6]);x.beginPath();
  x.moveTo(180,0);x.lineTo(180,130);x.moveTo(180,230);x.lineTo(180,360);x.moveTo(0,180);x.lineTo(130,180);x.moveTo(230,180);x.lineTo(360,180);x.stroke();x.setLineDash([]);
  x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=2;x.beginPath();
  x.moveTo(150,132);x.lineTo(180,132);x.moveTo(180,228);x.lineTo(210,228);x.moveTo(228,150);x.lineTo(228,180);x.moveTo(132,180);x.lineTo(132,210);x.stroke();
  for(const [lx,ly] of [[40,144],[100,144],[260,216],[320,216],[144,40],[216,100],[216,300],[144,320]]){
    const g=x.createRadialGradient(lx,ly,0,lx,ly,26);g.addColorStop(0,'rgba(255,200,120,.32)');g.addColorStop(1,'rgba(255,200,120,0)');
    x.fillStyle=g;x.beginPath();x.arc(lx,ly,26,0,7);x.fill();
  }
  x.fillStyle='rgba(220,228,255,.6)';x.font='600 9px Manrope,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText('проспект Чуй',66,145);x.fillText('проспект Чуй',294,215);
  x.save();x.translate(145,66);x.rotate(-Math.PI/2);x.fillText(crossName,0,0);x.restore();
  x.save();x.translate(215,294);x.rotate(-Math.PI/2);x.fillText(crossName,0,0);x.restore();
  x.setTransform(k,0,0,k,0,0);
  for(const [lx,ly] of [[40,144],[100,144],[144,40],[216,100]]){
    const a=pr(lx,ly,0),b=pr(lx,ly,22);x.strokeStyle='#3a4256';x.lineWidth=1.2;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
    const g=x.createRadialGradient(b[0],b[1],0,b[0],b[1],9);g.addColorStop(0,'rgba(255,226,176,.9)');g.addColorStop(1,'rgba(255,226,176,0)');x.fillStyle=g;x.beginPath();x.arc(b[0],b[1],9,0,7);x.fill();
  }
  const r=mulberry32(11),B=[];
  [[0,0,40,85],[222,0,22,55],[0,222,22,55]].forEach(([bx,by,lo,hi])=>{
    for(let gx=0;gx<2;gx++)for(let gy=0;gy<2;gy++) B.push({x0:bx+8+gx*66,y0:by+8+gy*66,w:56,h:56,z:lo+r()*(hi-lo),t:r()});
  });
  B.sort((a,b)=>(a.x0+a.y0)-(b.x0+b.y0));
  for(const b of B){
    const tone=b.t<.5?['#1d2640','#111829','#172036']:['#22203a','#131224','#1b1a30'];
    box(x,b.x0,b.y0,b.w,b.h,b.z,tone[0],tone[1],tone[2]);
    for(let zz=6;zz<b.z-5;zz+=7){
      for(let u=4;u<b.w-4;u+=7){
        let v=r();if(v<.34){const col=v<.08?'#ffd27a':v<.18?'rgba(255,200,110,.6)':'rgba(130,180,255,.4)';poly(x,[[b.x0+u,b.y0+b.h,zz],[b.x0+u+3.5,b.y0+b.h,zz],[b.x0+u+3.5,b.y0+b.h,zz+3.5],[b.x0+u,b.y0+b.h,zz+3.5]],col);}
        v=r();if(v<.34){const col=v<.08?'#ffd27a':v<.18?'rgba(255,200,110,.6)':'rgba(130,180,255,.4)';poly(x,[[b.x0+b.w,b.y0+u,zz],[b.x0+b.w,b.y0+u+3.5,zz],[b.x0+b.w,b.y0+u+3.5,zz+3.5],[b.x0+b.w,b.y0+u,zz+3.5]],col);}
      }
    }
  }
  const T=[];for(let i=0;i<14;i++)T.push([232+r()*118,232+r()*118]);
  T.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
  for(const [tx,ty] of T){const a=pr(tx,ty,0),b=pr(tx,ty,14);
    x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(a[0]+3,a[1]+1,7,3.5,0,0,7);x.fill();
    x.strokeStyle='#3b2a1c';x.lineWidth=1.5;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]+3);x.stroke();
    x.fillStyle='#1d4a34';x.beginPath();x.arc(b[0],b[1],6.5,0,7);x.fill();x.fillStyle='rgba(120,200,150,.18)';x.beginPath();x.arc(b[0]-2,b[1]-2,3,0,7);x.fill();}
  ISO.px=px;ISO.c=c;ISO.n=crossName;return c;
}
function hueOf(w){return Math.round(140*(1-Math.min(w/45,1)));}
function isoCar(x,c){
  const hor=c.d>=2,L=14,W=9,x0=c.x-(hor?L:W)/2,y0=c.y-(hor?W:L)/2,w=hor?L:W,h=hor?W:L;
  const p=pr(c.x,c.y,0);x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(p[0]+2,p[1]+1.5,10,5,0,0,7);x.fill();
  let top,sy,sx;
  if(c.amb){top='#f4f6fb';sy='#c9ceda';sx='#dde1ea';} else {const hh=hueOf(c.w);top='hsl('+hh+' 62% 52%)';sy='hsl('+hh+' 55% 32%)';sx='hsl('+hh+' 58% 40%)';}
  box(x,x0,y0,w,h,5,top,sy,sx);
  const [hx,hy]=HV[c.d],cw=hor?6:6.5,ch=hor?6.5:6;
  box(x,c.x-cw/2-hx*1.5,c.y-ch/2-hy*1.5,cw,ch,8.5,c.amb?'#ffffff':'#1b2333',c.amb?'#b9bfcc':'#0e131d',c.amb?'#cfd4de':'#141a27',5);
  if(c.amb){const q=pr(c.x-hx*1.5,c.y-hy*1.5,8.6);x.fillStyle='#e5484d';x.fillRect(q[0]-1,q[1]-3,2,6);x.fillRect(q[0]-3,q[1]-1,6,2);}
  const b=pr(c.x-hx*7.2,c.y-hy*7.2,3);x.fillStyle='#ff3b3b';x.beginPath();x.arc(b[0],b[1],1.3,0,7);x.fill();
}
function drawScene(cv,s,rdt,opt){
  const playing=!opt||opt.playing!==false, speed=(opt&&opt.speed)||4;
  const dpr=window.devicePixelRatio||1,w=cv.clientWidth; if(!w)return;
  const px=Math.round(w*dpr),py=Math.round(px*IH/IW); if(cv.width!==px||cv.height!==py){cv.width=px;cv.height=py;}
  const x=cv.getContext('2d'),k=px/IW;x.setTransform(1,0,0,1,0,0);x.drawImage(isoBg(px,py),0,0);
  if(!s._off)s._off=[0,0,0,0];
  for(const l of s.leaving) if(!l.seen){l.seen=true;s._off[l.d]=Math.min(1.5,s._off[l.d]+1);}
  if(playing) for(let d=0;d<4;d++) s._off[d]=Math.max(0,s._off[d]-rdt*Math.max(.9,speed/1.6));
  const cars=[];
  for(let d=0;d<4;d++){
    const q=s.q[d],n=Math.min(q.length,9),ai=(s.amb&&!s.amb.done&&s.amb.d===d)?s.amb.ahead:-1,o=s._off[d];
    for(let i=0;i<n;i++){const p=QP[d](i+o);cars.push({x:p[0],y:p[1],d,w:s.t-q[i],amb:i===ai});}
  }
  for(const l of s.leaving){const p=QP[l.d](0),[hx,hy]=HV[l.d],o=l.age*90;cars.push({x:p[0]+hx*o,y:p[1]+hy*o,d:l.d,w:l.w,amb:l.am});}
  isoGround(x,k);
  for(let d=0;d<4;d++){
    const n=s.q[d].length; if(!n)continue;
    const a=Math.min(n/10,1)*.6,L=Math.min(n,9)*15+8,[hx,hy]=HV[d],p=QP[d](0);
    const ax=p[0]+hx*8,ay=p[1]+hy*8,ex=p[0]-hx*L,ey=p[1]-hy*L;
    const g=x.createLinearGradient(ax,ay,ex,ey);g.addColorStop(0,'rgba(255,60,60,'+a+')');g.addColorStop(1,'rgba(255,60,60,0)');
    x.fillStyle=g;
    if(hx===0)x.fillRect(p[0]-13,Math.min(ay,ey),26,Math.abs(ey-ay)); else x.fillRect(Math.min(ax,ex),p[1]-13,Math.abs(ex-ax),26);
  }
  x.globalCompositeOperation='lighter';
  for(const c of cars){
    const [hx,hy]=HV[c.d],fx=c.x+hx*17,fy=c.y+hy*17;
    const g=x.createRadialGradient(fx,fy,0,fx,fy,13);g.addColorStop(0,'rgba(255,236,190,.35)');g.addColorStop(1,'rgba(255,236,190,0)');
    x.fillStyle=g;x.beginPath();x.arc(fx,fy,13,0,7);x.fill();
    if(c.amb){const col=Math.floor(performance.now()/220)%2?'47,123,255':'255,59,59';
      const g2=x.createRadialGradient(c.x,c.y,0,c.x,c.y,38);g2.addColorStop(0,'rgba('+col+',.6)');g2.addColorStop(1,'rgba('+col+',0)');
      x.fillStyle=g2;x.beginPath();x.arc(c.x,c.y,38,0,7);x.fill();}
  }
  const LP=[[143,126],[217,234],[234,143],[126,217]];
  for(let d=0;d<4;d++){const c=lightColor(s,d),[lx,ly]=LP[d],g=x.createRadialGradient(lx,ly,0,lx,ly,16);g.addColorStop(0,c+'66');g.addColorStop(1,c+'00');x.fillStyle=g;x.beginPath();x.arc(lx,ly,16,0,7);x.fill();}
  x.globalCompositeOperation='source-over';
  x.setTransform(k,0,0,k,0,0);
  const objs=cars.map(c=>({z:c.x+c.y,f:()=>isoCar(x,c)}));
  for(let d=0;d<4;d++){const [lx,ly]=LP[d];objs.push({z:lx+ly,f:()=>{
    const a=pr(lx,ly,0),b=pr(lx,ly,26),c=lightColor(s,d);
    x.strokeStyle='#4a5266';x.lineWidth=1.6;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
    x.fillStyle='#05070c';x.beginPath();x.roundRect(b[0]-5,b[1]-6,10,12,3);x.fill();
    x.globalCompositeOperation='lighter';const g=x.createRadialGradient(b[0],b[1],0,b[0],b[1],16);g.addColorStop(0,c+'cc');g.addColorStop(1,c+'00');
    x.fillStyle=g;x.beginPath();x.arc(b[0],b[1],16,0,7);x.fill();x.globalCompositeOperation='source-over';
    x.fillStyle=c;x.beginPath();x.arc(b[0],b[1],3.6,0,7);x.fill();}});}
  objs.sort((a,b)=>a.z-b.z).forEach(o=>o.f());
  x.font='500 12px "JetBrains Mono",monospace';x.textAlign='center';x.textBaseline='middle';
  const TP=[[165,6],[195,354],[354,165],[6,195]];
  for(let d=0;d<4;d++){
    const n=s.q[d].length; if(!n)continue;
    const p=pr(TP[d][0],TP[d][1],0),t=String(n),bw=x.measureText(t).width+12;
    x.fillStyle='rgba(5,7,12,.82)';x.beginPath();x.roundRect(p[0]-bw/2,p[1]-9,bw,18,9);x.fill();
    x.fillStyle=n>=9?'#ff7b7b':'#e8ebf0';x.fillText(t,p[0],p[1]);
  }
}

window.Scene={
  draw:drawScene,
  lightColor,
  setCrossName(n){crossName=String(n||crossName);}
};
})();
