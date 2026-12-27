// 병사 숨·피로·짐 무게(06zx-body) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const F = (T, n) => T.__get(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[0].cp = 0; G.nats[1].cp = 0; G.nats[0].auto = false; G.nats[1].auto = false;
  T.bump(); return G;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; F(T, 'menInit')(u); return u; };
const pace = (T, u) => F(T, 'bodyPace')(u);
// 분대 점을 dt마다 한 걸음씩 움직인다(다른 시스템 없이 rtMove 한 가지만)
function walk(T, u, secs, gx) {
  const G = T.G, mv = F(T, 'rtMove'), tick = F(T, 'bodyTick');
  for (let i = 0; i < secs * 10; i++) {
    G.time = (G.time || 0) + .1;
    if (!u.path || !u.path.length) u.path = [[gx, u.z]];
    mv(u, .1); tick(u, .1);
  }
}

test('숨: 움직이면 줄고, 무거운 짐을 진 병사가 더 빨리 지친다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 2.5, 3.5), b = put(T, 0, 'mg', 2.5, 8.5), c = put(T, 0, 'sniper', 2.5, 13.5); T.bump(); G.time = 1;
  walk(T, a, 15, 30); walk(T, b, 15, 30); walk(T, c, 15, 30);
  const K = { 2: 'ar', 3: 'gl', 4: 'at', 6: 'ar', 7: 'gl' }, br = m => m.br ?? 100;
  const lead = a._men.find(m => !K[m.i]), ar = a._men.find(m => K[m.i] === 'ar');
  assert.ok(br(lead) < 100 && br(ar) < br(lead) - 5, `분대장 ${br(lead)} 기관총 사수 ${br(ar)}`);
  assert.ok(pace(T, b) < pace(T, c) - 10, `기관총조 ${pace(T, b)} 저격조 ${pace(T, c)}`);
});

test('숨참: 지친 분대는 같은 시간에 덜 간다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 2.5, 3.5), b = put(T, 0, 'rifle', 2.5, 8.5); T.bump(); G.time = 1;
  for (const m of b._men) m.br = 0;
  const mv = F(T, 'rtMove');
  for (let i = 0; i < 20; i++) { G.time += .1; a.path = [[30, a.z]]; b.path = [[30, b.z]]; mv(a, .1); mv(b, .1); }
  const da = a.x - 2.5, db = b.x - 2.5;
  assert.ok(db < da * .8 && db > da * .6, `지친 ${db} 멀쩡 ${da}`);
});

test('멈추면 숨이 돌아오고, 교전 중이면 덜 돌아온다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 4.5), b = put(T, 0, 'rifle', 8.5, 4.5); T.bump(); G.time = 1;
  for (const m of a._men) m.br = 20; for (const m of b._men) m.br = 20;
  const tick = F(T, 'bodyTick');
  for (let i = 0; i < 30; i++) { G.time += .1; b.supp = 1; tick(a, .1); tick(b, .1); }
  assert.ok(pace(T, a) > 35, `쉼 ${pace(T, a)}`);
  assert.ok(pace(T, b) < pace(T, a) - 5, `교전 ${pace(T, b)}`);
});

test('숨이 찬 분대는 덜 맞힌다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 4.5), d = put(T, 1, 'rifle', 7.5, 4.5); T.bump(); G.time = 5;
  const p0 = F(T, 'hitP')(a, d).p;
  for (const m of a._men) m.br = 0;
  const p1 = F(T, 'hitP')(a, d).p;
  assert.ok(p1 < p0 * .85 && p1 > p0 * .7, `${p0} → ${p1}`);
});

test('오래 싸우면 숨이 끝까지 차지 않고, 쉬면 풀린다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 4.5); T.bump(); G.time = 1;
  const tick = F(T, 'bodyTick');
  for (let i = 0; i < 6000; i++) { G.time += .1; a._hitT = G.time; tick(a, .1); }
  assert.ok(a.lf > .5, `지침 ${a.lf}`);
  assert.equal(F(T, 'bodyWord')(a), '지침');
  for (const m of a._men) m.br = 10;
  for (let i = 0; i < 600; i++) { G.time += .1; a._hitT = -99; tick(a, .1); }
  assert.ok(pace(T, a) < 100 && pace(T, a) > 50, `상한 ${pace(T, a)}`);
  const lf = a.lf; for (let i = 0; i < 3000; i++) { G.time += .1; tick(a, .1); }
  assert.ok(a.lf < lf - .1, `풀림 ${lf} → ${a.lf}`);
});
