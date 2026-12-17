/* =====================================================================
 * ЧАСТЬ 1 · ЯДРО СИМУЛЯЦИИ (Участник 1)
 * Модель перекрёстка, фиксированный и умный (адаптивный) алгоритмы,
 * скорая помощь, сценарии потока, часовой прогон и подбор лучшего плана.
 * Здесь нет DOM и canvas: файл работает и в браузере, и в Node.js.
 * Публичный API: window.Sim (в Node: require('./sim.js')).
 * ===================================================================== */
(function(root){
'use strict';
const HEAD=2.0, LOST=1.5, YEL=3, ALLRED=1, DT=0.5;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const SCN={
  balanced:{name:'Ровный поток',f:t=>[8,8,8,8]},
  rush:{name:'Час пик север–юг',f:t=>[16,14,3,3]},
  shift:{name:'Смена пика',f:t=>(t%1200)<600?[14,14,4,4]:[4,4,14,14]},
  night:{name:'Ночь',f:t=>[1.5,1.5,1.5,1.5]}
};
function makeSim(mode,P,vis){
  return {mode,P,vis:!!vis,t:0,phase:0,state:'green',timer:0,green:0,q:[[],[],[],[]],leaving:[],rel:[LOST,LOST,LOST,LOST],passed:0,sumWait:0,maxWait:0,maxQ:0};
}
function stepSim(s,arr){
  const P=s.P, dt=DT;
  for(let i=0;i<4;i++) if(arr[i]) s.q[i].push(s.t);
  if(s.state==='green'){
    s.green+=dt;
    let sw=false;
    const pre=s.mode!=='fixed'&&s.amb&&!s.amb.done;
    if(pre) sw=s.phase!==(s.amb.d<2?0:1);
    else if(s.mode==='fixed') sw=s.green>=(s.phase===0?(P.fixedNS??P.fixedGreen):(P.fixedEW??P.fixedGreen));
    else if(s.green>=P.minGreen){
      const a=s.phase===0?0:2, b=s.phase===0?2:0;
      const cur=s.q[a].length+s.q[a+1].length, oth=s.q[b].length+s.q[b+1].length;
      sw=oth>0&&(cur===0||s.green>=P.maxGreen);
    }
    if(sw){s.state='yellow';s.timer=0;}
  } else if(s.state==='yellow'){
    s.timer+=dt; if(s.timer>=YEL){s.state='allred';s.timer=0;}
  } else {
    s.timer+=dt;
    if(s.timer>=ALLRED){
      s.phase=1-s.phase; s.state='green'; s.green=0; s.timer=0;
      const a=s.phase===0?0:2; s.rel[a]=LOST; s.rel[a+1]=LOST;
    }
  }
  if(s.state==='green'){
    const a=s.phase===0?0:2;
    for(let i=a;i<a+2;i++){
      s.rel[i]-=dt;
      if(s.rel[i]<=0){
        if(s.q[i].length){
          const w=s.t-s.q[i].shift(); let am=false;
          if(s.amb&&!s.amb.done&&s.amb.d===i){ if(s.amb.ahead>0)s.amb.ahead--; else {am=true;s.amb.done=true;s.amb.wait=w;} }
          if(!am){s.passed++; s.sumWait+=w; if(w>s.maxWait)s.maxWait=w;}
          if(s.vis)s.leaving.push({d:i,age:0,w,am});
          s.rel[i]=HEAD;
        } else s.rel[i]=0;
      }
    }
  }
  if(s.vis&&s.leaving.length){
    for(const l of s.leaving) l.age+=dt;
    if(s.leaving[0].age>2.5) s.leaving=s.leaving.filter(l=>l.age<=2.5);
  }
  for(let i=0;i<4;i++) if(s.q[i].length>s.maxQ) s.maxQ=s.q[i].length;
  s.t+=dt;
}
function avgWait(s){
  let n=s.passed,sum=s.sumWait;
  for(let i=0;i<4;i++){const q=s.q[i];for(let j=0;j<q.length;j++){sum+=s.t-q[j];n++;}}
  return n?sum/n:0;
}
function totalQ(s){return s.q[0].length+s.q[1].length+s.q[2].length+s.q[3].length}
function drawArrivals(rng,rates){
  return [rng()<rates[0]/60*DT,rng()<rates[1]/60*DT,rng()<rates[2]/60*DT,rng()<rates[3]/60*DT];
}
function runBatch(scn,P,seeds,secs){
  const r={f:0,a:0,pf:0,pa:0};
  for(let k=0;k<seeds;k++){
    const rng=mulberry32(1000+k*77), f=makeSim('fixed',P), a=makeSim('adaptive',P);
    for(let n=0;n<secs/DT;n++){
      const arr=drawArrivals(rng,scn.f(f.t)); stepSim(f,arr); stepSim(a,arr);
    }
    r.f+=avgWait(f)/seeds; r.a+=avgWait(a)/seeds; r.pf+=f.passed/seeds; r.pa+=a.passed/seeds;
  }
  return r;
}
function bestSplit(scn,P,seeds,secs){
  let best=null;
  for(let a=10;a<=70;a+=5)for(let b=10;b<=70;b+=5){
    let w=0;
    for(let k=0;k<seeds;k++){
      const rng=mulberry32(1000+k*77), f=makeSim('fixed',{...P,fixedNS:a,fixedEW:b});
      for(let n=0;n<secs/DT;n++) stepSim(f,drawArrivals(rng,scn.f(f.t)));
      w+=avgWait(f)/seeds;
    }
    if(!best||w<best.w) best={ns:a,ew:b,w};
  }
  return best;
}

const Sim={HEAD,LOST,YEL,ALLRED,DT,SCN,mulberry32,makeSim,stepSim,avgWait,totalQ,drawArrivals,runBatch,bestSplit};
root.Sim=Sim;
if(typeof module!=='undefined'&&module.exports) module.exports=Sim;
})(typeof window!=='undefined'?window:globalThis);
