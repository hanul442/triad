// 공병: 적 시설 폭파와 진지 해체(06zj-sap)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';
const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(ai) {
  const T = loadGame(); T.newGame({ slots: ai ? ['ai', 'ai', 'none', 'none'] : ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; if (!ai) for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; }
  G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7); T.rtTick(.1); G.units = []; G.forts = (G.forts || []).filter(f => f.base); T.bump(); return T;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.path = []; u.dest = null; return u; };
const run = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(.1); };
function flat(T) { const G = T.G, N = T.N; const ok = (r, c) => r > 2 && c > 2 && r < N - 3 && c < N - 3 && ['road', 'plaza', 'park', 'open', 'grass'].includes(G.map[r][c].t) && F(T, 'navCost')('eng', c + .5, r + .5) > 0;
  for (let r = 3; r < N - 3; r++) for (let c = 3; c < N - 3; c++) if (ok(r, c) && ok(r, c + 1) && ok(r, c + 2) && !T.inZone(0, r, c) && !T.inZone(1, r, c)) return [c + .5, r + .5]; throw new Error('빈 땅 없음'); }
const mk = (T, n, k, x, z) => { const G = T.G, f = { id: 90000 + G.forts.length, k, nat: n, x, z, ry: 0, hp: F(T, 'FORT')[k].hp, prog: 1, paid: 0 }; G.forts.push(f); G.fortV = (G.fortV || 0) + 1; G.fortNV = (G.fortNV || 0) + 1; return f; };

for (const me of [0, 1]) test(`공병이 적 포병 화력진지에 폭약을 달고 물러나 폭파한다 (세력 ${me})`, () => {
  const T = setup(), G = T.G, [x, z] = flat(T), f = mk(T, 1 - me, 'fbat', x + 1.6, z);
  const u = put(T, me, 'eng', x, z); G.nats[me].cp = 5; T.bump();
  assert.equal(F(T, 'sapOrder')(u, f), null);
  let charged = false; for (let i = 0; i < 600 && G.forts.includes(f); i++) { T.rtTick(.1); if ((G.sapC || []).length) charged = true; }
  assert.ok(charged, '폭약을 달았다'); assert.ok(!G.forts.includes(f), '화력진지가 부서졌다');
  assert.ok(G.units.includes(u) && Math.hypot(u.x - f.x, u.z - f.z) > F(T, 'SAP').rad * .9, '공병은 물러나 살았다'); assert.deepEqual([...(G.errs || [])], []);
});
test('모래주머니·기관총 진지·철조망을 해체하고, 우리 것과 구호소는 건드리지 않는다', () => {
  const T = setup(), G = T.G, [x, z] = flat(T);
  for (const k of ['sandbag', 'nest', 'wire']) { const u = put(T, 0, 'eng', x, z), f = mk(T, 1, k, x + .9, z); T.bump(); assert.equal(F(T, 'sapOrder')(u, f), null); run(T, 25); assert.ok(!G.forts.includes(f), `${k} 해체`); G.units = []; }
  const u = put(T, 0, 'eng', x, z); assert.ok(F(T, 'sapOrder')(u, mk(T, 0, 'sandbag', x + .9, z))); assert.ok(F(T, 'sapOrder')(u, mk(T, 1, 'aid', x + 1.4, z)));
  assert.ok(F(T, 'sapOrder')(put(T, 0, 'rifle', x, z), mk(T, 1, 'nest', x + .9, z)), '공병만');
});
test('AI 공병은 스스로 적 화력진지를 노린다', () => {
  const T = setup(true), G = T.G, [x, z] = flat(T), f = mk(T, 1, 'fbat', x + 2, z); const u = put(T, 0, 'eng', x, z); G.nats[0].cp = 5; T.bump();
  F(T, 'sapAI')(0); assert.ok(u.sap && u.sap.fid === f.id); assert.equal(u.job, 'ug');
});
