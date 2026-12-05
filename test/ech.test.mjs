// 4계층 지휘(06i7-ech + 06h-org AI 개방): AI 편제, 중대별 주공·조공·예비, 교대, 호출부호
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const fn = (T, name) => T.__get(name);
const run = (T, s) => { for (let i = 0; i < s * 10 && !T.G.over; i++) T.rtTick(0.1); };
function setup(seed = 41, size = 'm') {
  const T = loadGame(); seedRandom(T, seed);
  fn(T, 'specStart')({ n: 2, size, seed, layout: 'sym', relief: 'flat', clime: 'temp' });
  run(T, 8);
  return T;
}
// 가짜 중대 셋(소대 하나씩)과 무리: 중대 1이 가장 세고 3이 가장 약하다
function fake(T) {
  const G = T.G; G.org[0] = { co: [], pq: [] }; const P = fn(T, 'planOf')(0); P.ech = null;
  const gs = [];
  for (let k = 0; k < 3; k++) { const c = fn(T, 'orgNewCo')(0); const p = fn(T, 'orgNewPq')(0, c);
    for (let j = 0; j < 2; j++) gs.push({ id: `g${k}${j}`, x: 20 + k, z: 20 + j, s: 10 - k * 2, pq: p.id }); }
  return { G, P, gs };
}
function ctx(gs, T0) {
  const gid = {}; for (const g of gs) gid[g.id] = g; const byId = {}, have = {}; for (const x of T0) { byId[x.id] = x; have[x.id] = 0; }
  const atk = T0.filter(x => x.k === 'atk'), def = T0.filter(x => x.k === 'def');
  return { T: T0, free: gs, gid, want: [...def, ...atk.slice(0, 1)], atk, def, main: atk[0] || null, old: {}, A: {}, have, byId };
}
const task = (id, x, z) => ({ id, k: 'atk', obj: 0, x, z, r: Math.floor(z), c: Math.floor(x), v: 10, est: 4, need: 10 });

test('AI 세력도 편제를 쓴다: 전투 부대가 소대·중대로 묶이고 호출부호가 붙는다', () => {
  const T = setup(); const G = T.G;
  assert.ok(T.__eval('isAI(0)'), 'AI 세력');
  assert.ok(T.__eval('orgOn(0)'), 'AI 편제 켜짐');
  assert.ok(G.org[0].co.length >= 1, '중대가 있다');
  const u = G.units.find(x => x.nat === 0 && x.type === 'rifle' && x.pq != null);
  assert.ok(u, '소대에 든 소총 분대');
  const e = fn(T, 'orgEch')(u);
  assert.ok(e.bn >= 1 && e.co >= 1 && e.pl >= 1 && e.sq >= 1, JSON.stringify(e));
  assert.match(fn(T, 'orgEchName')(u), /^\d+대대 \d+중대 \d+소대 \d+분대$/);
  assert.match(fn(T, 'voxCsKo')(u), /^\S+ \d+-\d+-\d+$/);
});

test('중대마다 다른 일: 가장 센 중대 주공, 다음 조공(떨어진 다른 목표), 가장 약한 중대 예비', () => {
  const T = setup(); const { P, gs } = fake(T);
  const C = ctx(gs, [task('a0', 40, 20), task('a1', 40, 40)]);
  const E = fn(T, 'echAssign')(0, P, C);
  const roles = Object.values(E.role).sort();
  assert.deepEqual(roles, ['main', 'res', 'sup']);
  const by = k => gs.filter(g => g.id[1] === k).map(g => C.A[g.id]);
  assert.deepEqual(by('0'), ['a0', 'a0'], '1중대 주공');
  assert.deepEqual(by('1'), ['a1', 'a1'], '2중대 조공');
  assert.deepEqual(by('2'), ['res', 'res'], '3중대 예비');
  const res = C.T.find(x => x.id === 'res');
  assert.ok(res && Math.hypot(res.x - 40, res.z - 20) > 5, '예비 자리는 주공 목표 뒤');
});

test('다른 목표가 없으면 조공은 같은 목표를 옆 축으로 치고, 집결지가 주공과 다르다', () => {
  const T = setup(); const { P, gs } = fake(T);
  const C = ctx(gs, [task('a0', 40, 20)]);
  fn(T, 'echAssign')(0, P, C);
  const f = C.T.find(x => x.id === 'a0f');
  assert.ok(f && f.flank && f.asm0, '측면 조공 과제');
  assert.ok(gs.some(g => C.A[g.id] === 'a0f'));
});

test('교대: 주공 중대가 35% 넘게 잃으면 예비 중대와 바꾼다', () => {
  const T = setup(); const { P, gs } = fake(T);
  fn(T, 'echAssign')(0, P, ctx(gs, [task('a0', 40, 20), task('a1', 40, 40)]));
  T.G.time += 100;
  for (const g of gs) if (g.id[1] === '0') g.s = 3;   // 1중대 10 → 3
  const C = ctx(gs, [task('a0', 40, 20), task('a1', 40, 40)]);
  const E = fn(T, 'echAssign')(0, P, C);
  assert.equal(C.A.g20, 'a0', '예비였던 3중대가 주공');
  assert.equal(C.A.g00, 'res', '지친 1중대는 예비 자리로');
  assert.ok(P.log.some(l => /교대/.test(l.m)));
  assert.ok(E.swT > 0);
});

test('관전 판에서 오류 없이 돌고, 계획에 중대·소대 역할이 생긴다', () => {
  const T = setup(43, 'l'); run(T, 120);
  assert.equal((T.G.errs || []).length, 0, String((T.G.errs || [])[0]));
  const E = T.G.plan[0] && T.G.plan[0].ech;
  assert.ok(E && Object.values(E.role || {}).includes('main') || T.G.plan[1].ech && Object.values(T.G.plan[1].ech.role).includes('main'), '주공 역할');
});
