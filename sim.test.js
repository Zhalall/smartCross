// Проверка ядра без браузера: node core/sim.test.js
const assert=require('assert');
const Sim=require('./sim.js');
const P={fixedGreen:30,minGreen:8,maxGreen:50};

// 1) Детерминированность: одинаковое зерно → одинаковый результат
const a=Sim.runBatch(Sim.SCN.rush,P,2,600), b=Sim.runBatch(Sim.SCN.rush,P,2,600);
assert.deepStrictEqual(a,b);

// 2) В час пик умный светофор ждёт меньше фиксированного
const r=Sim.runBatch(Sim.SCN.rush,P,3,1800);
assert.ok(r.a<r.f,'умный должен выигрывать в час пик: '+JSON.stringify(r));

// 3) Скорая: умный пропускает её быстрее
function amb(mode){
  const s=Sim.makeSim(mode,P), rng=Sim.mulberry32(42);
  for(let n=0;n<600;n++) Sim.stepSim(s,Sim.drawArrivals(rng,Sim.SCN.rush.f(s.t)));
  s.amb={d:0,ahead:s.q[0].length,t0:s.t,done:false,wait:0}; s.q[0].push(s.t);
  for(let n=0;n<2000&&!s.amb.done;n++) Sim.stepSim(s,Sim.drawArrivals(rng,Sim.SCN.rush.f(s.t)));
  assert.ok(s.amb.done,'скорая должна проехать ('+mode+')');
  return s.amb.wait;
}
const wf=amb('fixed'), wa=amb('adaptive');
assert.ok(wa<=wf,'скорая: умный '+wa+' c, фиксированный '+wf+' c');

console.log('OK · час пик: фикс '+r.f.toFixed(1)+' с, умный '+r.a.toFixed(1)+' с · скорая: фикс '+wf+' с, умный '+wa+' с');
