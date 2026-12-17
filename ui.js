/* =====================================================================
 * ЧАСТЬ 3 · ИНТЕРФЕЙС И СТАТИСТИКА (Участник 3)
 * Кнопки, ползунки, плитки, вердикт, карточка скорой, калькулятор
 * потерянного времени по городу, график очереди, таблица часового
 * прогона, сохранение настроек в localStorage и главный цикл анимации.
 * Зависит от: core/sim.js (window.Sim) и scene/scene.js (window.Scene).
 * ===================================================================== */
(function(){
const {DT,SCN,mulberry32,makeSim,stepSim,avgWait,totalQ,drawArrivals,runBatch,bestSplit}=window.Sim;
const Scene=window.Scene;
const $=id=>document.getElementById(id);
const P={fixedGreen:30,minGreen:8,maxGreen:50};
let rates=[8,8,8,8], scnKey='balanced', dynamic=true;
// Настройки запоминаются в этом браузере (если хранилище доступно).
try{const sv=JSON.parse(localStorage.getItem('traffic-sim-v1')||'null');
  if(sv){
    const lim={fixedGreen:[10,60],minGreen:[4,20],maxGreen:[20,90]};
    for(const k in lim) if(Number.isFinite(sv.P&&sv.P[k])) P[k]=Math.min(lim[k][1],Math.max(lim[k][0],sv.P[k]));
    if(P.maxGreen<P.minGreen+4) P.maxGreen=P.minGreen+4;
    if((sv.scn in SCN)||sv.scn==='custom') scnKey=sv.scn;
    if(Array.isArray(sv.rates)&&sv.rates.length===4&&sv.rates.every(Number.isFinite)) rates=sv.rates.map(v=>Math.min(24,Math.max(0,v)));
    if(scnKey==='custom') dynamic=false;
  }
}catch(e){}
function saveState(){try{localStorage.setItem('traffic-sim-v1',JSON.stringify({scn:scnKey,P,rates}));}catch(e){}}
let speed=4, playing=true, world;

/* ---------- элементы управления ---------- */
const scnBox=$('scn'), spdBox=$('spd');
const scnBtns={};
for(const k of Object.keys(SCN).concat('custom')){
  const b=document.createElement('button'); b.type='button'; b.textContent=k==='custom'?'Свой':SCN[k].name; b.dataset.k=k; scnBox.appendChild(b); scnBtns[k]=b;
  b.addEventListener('click',()=>{ if(k==='custom'){setScn('custom');} else setScn(k); });
}
const spdBtns=[1,4,16,64].map(v=>{const b=document.createElement('button');b.type='button';b.textContent=v+'×';b.addEventListener('click',()=>{speed=v;markSpeed();});spdBox.appendChild(b);return [v,b];});
function markSpeed(){spdBtns.forEach(([v,b])=>b.setAttribute('aria-pressed',String(v===speed)));}
function markScn(){for(const k in scnBtns)scnBtns[k].setAttribute('aria-pressed',String(k===scnKey));}
markSpeed();

const dirNames=['С','Ю','В','З'], dirFull=['Север','Юг','Восток','Запад'];
const rateIn=[], rateOut=[];
dirFull.forEach((n,i)=>{
  const l=document.createElement('label'); l.htmlFor='r'+i;
  l.innerHTML='<span class="row"><span>'+n+', машин в минуту</span><output id="ro'+i+'"></output></span><input id="r'+i+'" type="range" min="0" max="24" step="0.5">';
  $('rates').appendChild(l);
  rateIn.push(l.querySelector('input')); rateOut.push(l.querySelector('output'));
  rateIn[i].addEventListener('input',()=>{rates[i]=+rateIn[i].value; scnKey='custom'; dynamic=false; markScn(); showRates(); saveState();});
});
function showRates(){rates.forEach((v,i)=>{rateIn[i].value=v;rateOut[i].textContent=v;});}
function setScn(k){
  scnKey=k; markScn(); saveState();
  if(k==='custom'){dynamic=false;} else {dynamic=true; rates=SCN[k].f(world?world.f.t:0).slice();}
  showRates();
}
function curRates(t){ if(dynamic&&SCN[scnKey]){rates=SCN[scnKey].f(t).slice();} return rates; }

const parDefs=[['fixedGreen','Зелёный в фиксированном, с',10,60,1],['minGreen','Умный: минимум зелёного, с',4,20,1],['maxGreen','Умный: максимум зелёного, с',20,90,1]];
parDefs.forEach(([key,txt,mn,mx,st])=>{
  const l=document.createElement('label'); l.htmlFor='p_'+key;
  l.innerHTML='<span class="row"><span>'+txt+'</span><output></output></span><input id="p_'+key+'" type="range" min="'+mn+'" max="'+mx+'" step="'+st+'" value="'+P[key]+'">';
  $('params').appendChild(l);
  const inp=l.querySelector('input'), out=l.querySelector('output'); out.textContent=P[key];
  inp.addEventListener('input',()=>{P[key]=+inp.value; if(P.maxGreen<P.minGreen+4){ if(key==='maxGreen'){P.maxGreen=P.minGreen+4;inp.value=P.maxGreen;} } out.textContent=inp.value; $('fixedSub').textContent=P.fixedGreen+' с на каждую фазу'; saveState(); clearTimeout(tmr); tmr=setTimeout(renderTable,120);});
});
let tmr=0;
$('fixedSub').textContent=P.fixedGreen+' с на каждую фазу';

function mkTiles(box){
  box.innerHTML='';
  const defs=[['Среднее ожидание, с','w'],['В очереди сейчас','q'],['Макс. очередь на въезде','m'],['Проехало машин','p'],['Дольше всего ждала машина, с','mw']];
  const o={};
  defs.forEach(([t,k])=>{const d=document.createElement('div');d.className='tile';d.innerHTML='<span>'+t+'</span><b>0</b>';box.appendChild(d);o[k]=d.querySelector('b');});
  return o;
}
const tilesF=mkTiles($('tF')), tilesA=mkTiles($('tA'));

$('play').addEventListener('click',()=>{playing=!playing;$('play').textContent=playing?'Пауза':'Продолжить';});
$('reset').addEventListener('click',()=>{init();});

/* ---------- мир ---------- */
function init(){
  const f=makeSim('fixed',P,true), a=makeSim('adaptive',P,true);
  world={rng:mulberry32(42),f,a,acc:0,chart:{f:[],a:[]},tick:0};
  for(let n=0;n<240;n++) tick(); // 2 минуты разогрева, чтобы кадр не был пустым
  world.f.leaving=[];world.a.leaving=[];
}
function tick(){
  const w=world, arr=drawArrivals(w.rng,curRates(w.f.t));
  stepSim(w.f,arr); stepSim(w.a,arr); w.tick++;
  if(w.tick%10===0){
    w.chart.f.push(totalQ(w.f)); w.chart.a.push(totalQ(w.a));
    if(w.chart.f.length>120){w.chart.f.shift();w.chart.a.shift();}
  }
}

/* ---------- график ---------- */
const css=()=>{const s=getComputedStyle(document.documentElement),g=n=>s.getPropertyValue(n).trim();
  return {road:g('--road'),mark:g('--mark'),grass:g('--surface2'),ink:g('--ink'),muted:g('--muted'),line:g('--line'),fixed:g('--fixed'),smart:g('--smart')};};
function drawChart(cv,C){
  const dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight; if(!w||!h)return;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
  const L=34,R=8,T=8,B=20,iw=w-L-R,ih=h-T-B,cf=world.chart.f,ca=world.chart.a;
  let mx=10;for(const v of cf)mx=Math.max(mx,v);for(const v of ca)mx=Math.max(mx,v);
  const step=mx>60?20:mx>30?10:5; mx=Math.ceil(mx/step)*step;
  x.font='500 11px "JetBrains Mono",monospace';x.textBaseline='middle';x.textAlign='right';
  x.strokeStyle=C.line;x.fillStyle=C.muted;x.lineWidth=1;
  for(let v=0;v<=mx;v+=step){const y=T+ih-v/mx*ih;x.beginPath();x.moveTo(L,y);x.lineTo(L+iw,y);x.stroke();x.fillText(String(v),L-6,y);}
  x.textAlign='left';x.textBaseline='top';x.fillText('−10 мин',L,h-14);x.textAlign='right';x.fillText('сейчас',L+iw,h-14);
  const line=(arr,col)=>{if(arr.length<2)return;x.strokeStyle=col;x.lineWidth=2;x.lineJoin='round';x.beginPath();
    arr.forEach((v,i)=>{const px=L+(i+120-arr.length)/119*iw,py=T+ih-v/mx*ih;i?x.lineTo(px,py):x.moveTo(px,py);});x.stroke();
    const v=arr[arr.length-1],py=T+ih-v/mx*ih;x.fillStyle=col;x.beginPath();x.arc(L+iw,py,3.5,0,7);x.fill();};
  line(cf,C.fixed);line(ca,C.smart);
}

/* ---------- обновление текста ---------- */
const st=s=>(s.phase===0?'Север–юг':'Восток–запад')+' · '+(s.state==='green'?'зелёный '+Math.floor(s.green)+' с':s.state==='yellow'?'жёлтый':'все красные');
const fmt=n=>(Math.round(n*10)/10).toFixed(1).replace('.',',');
function updateText(){
  const f=world.f,a=world.a;
  $('stF').textContent=st(f); $('stA').textContent=st(a);
  [[tilesF,f],[tilesA,a]].forEach(([o,s])=>{o.w.textContent=fmt(avgWait(s));o.q.textContent=totalQ(s);o.m.textContent=s.maxQ;o.p.textContent=s.passed;o.mw.textContent=Math.round(s.maxWait);});
  const m=Math.floor(f.t/60),sec=Math.floor(f.t%60);
  $('clock').textContent=String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');
  const wf=avgWait(f),wa=avgWait(a);
  if(f.t<120||wf<0.5){$('vBig').textContent='—';$('vTxt').textContent='Идёт набор статистики';return;}
  const pct=(wf-wa)/wf*100;
  const big=$('vBig'),txt=$('vTxt');
  if(pct>1){big.textContent='−'+Math.round(pct)+'%';txt.textContent='среднее ожидание у умного светофора: '+fmt(wa)+' с против '+fmt(wf)+' с у фиксированного';}
  else if(pct<-1){big.textContent='+'+Math.round(-pct)+'%';txt.textContent='в этом сценарии умный ждёт дольше: '+fmt(wa)+' с против '+fmt(wf)+' с';}
  else{big.textContent='≈ 0%';txt.textContent='разница в пределах 1%: '+fmt(wa)+' с и '+fmt(wf)+' с';}
}
let tableToken=0;
function renderTable(){
  const tb=$('tbody');tb.innerHTML='';const tok=++tableToken;
  const keys=Object.keys(SCN),rows={};
  keys.forEach(k=>{const tr=document.createElement('tr');tr.innerHTML='<td>'+SCN[k].name+'</td><td colspan="5" style="text-align:left;color:var(--muted)">считаю…</td>';tb.appendChild(tr);rows[k]=tr;});
  const cell=g=>'<td class="gain '+(g>=1?'pos':g<=-1?'neg':'')+'">'+(g>=1?'−':g<=-1?'+':'')+Math.abs(Math.round(g))+'%</td>';
  let i=0;
  const next=()=>{
    if(tok!==tableToken||i>=keys.length)return;
    const k=keys[i++],r=runBatch(SCN[k],P,5,3600),b=bestSplit(SCN[k],P,5,3600);
    const g1=r.f>0?(r.f-r.a)/r.f*100:0,g2=b.w>0?(b.w-r.a)/b.w*100:0;
    rows[k].innerHTML='<td>'+SCN[k].name+'</td><td>'+fmt(r.f)+'</td><td>'+fmt(b.w)+' <small>('+b.ns+'/'+b.ew+' с)</small></td><td>'+fmt(r.a)+'</td>'+cell(g1)+cell(g2);
    setTimeout(next,10);
  };
  setTimeout(next,10);
}

/* ---------- скорая и потерянное время ---------- */
const dirFrom=['с севера','с юга','с востока','с запада'];
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c;};
const nf=n=>Math.round(n).toLocaleString('ru-RU');
const ambBtns=[...document.querySelectorAll('.ambBtn')];
function ambActive(){const f=world.f.amb,a=world.a.amb;return !!(f&&(!f.done||!a.done));}
function launchAmb(){
  if(ambActive())return;
  const q=world.f.q;let d=0;for(let i=1;i<4;i++) if(q[i].length>q[d].length) d=i;
  for(const s of [world.f,world.a]){s.amb={d,ahead:s.q[d].length,t0:s.t,done:false,wait:0};s.q[d].push(s.t);}
  if(speed>4){speed=4;markSpeed();}
  if(!playing){playing=true;$('play').textContent='Пауза';}
  updateExtra();
}
ambBtns.forEach(b=>b.addEventListener('click',launchAmb));
function ambShow(s,big,small){
  const a=s.amb;
  if(!a){big.textContent='—';small.textContent='Ещё не выезжала';return;}
  if(a.done){big.textContent=Math.round(a.wait);small.textContent='Проехала перекрёсток '+dirFrom[a.d];return;}
  big.textContent=Math.round(s.t-a.t0);
  const inPh=(s.phase===0)===(a.d<2), lt=!inPh||s.state==='allred'?'красный':s.state==='green'?'зелёный':'жёлтый';
  small.textContent='Едет '+dirFrom[a.d]+', ждёт сейчас · у неё '+lt+(a.ahead?' · впереди '+a.ahead+' '+plural(a.ahead,'машина','машины','машин'):'');
}
function waitSum(s){let sum=s.sumWait;for(const q of s.q)for(const v of q)sum+=s.t-v;return sum;}
function updateExtra(){
  const f=world.f,a=world.a;
  ambBtns.forEach(b=>{b.disabled=ambActive();});
  ambShow(f,$('ambF'),$('ambFs'));ambShow(a,$('ambA'),$('ambAs'));
  const r=$('ambRes');
  if(f.amb){
    if(f.amb.done&&a.amb.done){
      const d=f.amb.wait-a.amb.wait;
      r.textContent=d>=1?'Умный светофор пропустил скорую на '+Math.round(d)+' с быстрее: '+Math.round(a.amb.wait)+' с против '+Math.round(f.amb.wait)+' с. На экстренном вызове на счету каждая минута.'
        :'В этот раз у фиксированного светофора скорой тоже повезло с зелёным. Пустите её ещё раз: чаще она попадает на красный.';
    } else if(a.amb.done) r.textContent='Умный светофор уже пропустил скорую, а фиксированный всё ещё держит её в очереди.';
    else if(f.amb.done) r.textContent='Фиксированный уже пропустил скорую, умный перестраивает фазы.';
    else r.textContent='Скорая в пути…';
  }
  const N=+$('lN').value,H=+$('lH').value;
  if(f.t<60){return;}
  const hF=waitSum(f)/f.t*H*N, hA=waitSum(a)/a.t*H*N, sv=hF-hA;
  $('lhF').textContent=nf(hF);$('lfF').textContent='≈ '+nf(hF*0.8)+' л бензина на холостом ходу';
  $('lhA').textContent=nf(hA);$('lfA').textContent='≈ '+nf(hA*0.8)+' л бензина на холостом ходу';
  if(sv>=1){
    $('lhS').textContent=nf(sv)+' ч';
    const yrs=sv*365/8760, t=sv*0.8*365*0.74/1000;
    $('lsS').textContent='и ≈ '+nf(sv*0.8)+' л бензина';
    $('lostRes').textContent='За год это ≈ '+nf(yrs)+' '+plural(Math.round(yrs),'год','года','лет')+' ожидания на светофорах и ≈ '+nf(t)+' т бензина, которые умный светофор вернул бы горожанам.';
  } else {
    $('lhS').textContent='—';$('lsS').textContent='в этом сценарии экономии нет';$('lostRes').textContent='';
  }
  const m=Math.floor(f.t/60);
  $('lostLocal').textContent='На одном модельном перекрёстке за '+m+' '+plural(m,'минуту','минуты','минут')+' машины простояли: '+fmt(waitSum(f)/3600)+' ч при фиксированном светофоре и '+fmt(waitSum(a)/3600)+' ч при умном.';
}
[['lN','lNo'],['lH','lHo']].forEach(([i,o])=>$(i).addEventListener('input',()=>{$(o).textContent=$(i).value;updateExtra();}));

/* ---------- цикл ---------- */
init(); setScn(scnKey); renderTable(); updateText(); updateExtra();
let last=performance.now(),uiT=0;
function frame(now){
  const dt=Math.min((now-last)/1000,0.1);last=now;
  if(playing){world.acc+=dt*speed;let n=0;while(world.acc>=DT&&n<600){tick();world.acc-=DT;n++;} if(n>=600)world.acc=0;}
  const C=css();
  const so={playing,speed};Scene.draw($('cvF'),world.f,dt,so);Scene.draw($('cvA'),world.a,dt,so);drawChart($('chart'),C);
  uiT+=dt;if(uiT>0.2){uiT=0;updateText();updateExtra();if(dynamic)showRates();}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
