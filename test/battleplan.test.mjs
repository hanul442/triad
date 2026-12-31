// 시작 전 2D 작전 계획(08zz9): AI가 실제로 세운 계획을 읽을 뿐, 규칙은 바꾸지 않는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const start = (T, cfg) => { seedRandom(T, 7); T.__get('specStart')(cfg); };

for (const map of ['free', 'scn:assault', 'scn:hold', 'camp:evac'])
  test(`작전 계획: ${map}에서 두 세력의 계획이 지도 안의 자리로 나온다`, () => {
    const T = loadGame();
    start(T, { size: 's', seed: 5, map });
    const R = T.__eval('bpCompute()'), N = T.__eval('N');
    assert.equal(R.length, 2);
    for (const r of R) {
      assert.ok(r.focus.every(v => Number.isFinite(v) && v >= 0 && v <= N), JSON.stringify(r.focus));
      for (const a of r.arrows || []) for (const p of T.__get('bpSpine')(a)) assert.ok(p.every(Number.isFinite));
    }
    assert.ok(T.__eval('G.time') <= 1.6, '계획을 세우는 데 게임 시간을 거의 쓰지 않는다');
  });

test('작전 계획: 읽기만 하면 난수와 판이 그대로다', () => {
  const T = loadGame();
  start(T, { size: 's', seed: 5 });
  T.__eval('bpCompute()');
  const snap = () => T.__eval('JSON.stringify([G.time,G.units.map(u=>[u.id,u.x,u.z,u.hp]),G.plan])');
  const a = snap();
  const used = T.__eval('(()=>{let n=0;const m=Math.random;Math.random=()=>{n++;return m();};try{G.order.slice(0,2).map(bpRead);}finally{Math.random=m;}return n;})()');
  assert.equal(used, 0); assert.equal(snap(), a);
});

test('작전 계획: 화면이 없으면 시작 장면이 게임을 멈추지 않는다', () => {
  const T = loadGame();
  start(T, { size: 's', seed: 5 });
  assert.equal(T.__eval('bpStart()'), false);
  const t = T.__eval('G.time');
  for (let i = 0; i < 10; i++) T.__get('rtTick')(.1);
  assert.ok(T.__eval('G.time') > t);
});
