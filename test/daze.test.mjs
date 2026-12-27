// 폭발 충격(06zx2-daze) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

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
const ready = (T, u) => u._men.filter(m => T.__eval('men2Ready')(m)).length;

test('폭발 충격: 가까이 터지면 다치지 않은 병사도 몇 초 쏘지 못하고, 시간이 지나면 풀린다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T);
  const u = put(T, 0, 'rifle', 6.5, 6.5); T.bump(); G.time = 10;
  for (const m of u._men) { m.x = 6.5 + (m.i % 3) * .05; m.z = 6.5; m.lag = 0; m.rl = 0; }
  const r0 = ready(T, u); assert.ok(r0 >= 5, `준비 ${r0}`);
  F(T, 'blastMen')(u, 0, null, { x: 6.6, z: 6.5, rad: .8, pk: 1e-6, kind: 'blast' });
  assert.ok(F(T, 'dazeN')(u) >= r0 - 1, `멍함 ${F(T, 'dazeN')(u)} / ${r0}`);
  assert.equal(ready(T, u), 0);
  for (let i = 0; i < 60; i++) { G.time += .1; T.rtTick(.1); }
  assert.equal(F(T, 'dazeN')(u), 0);
});

test('폭발 충격: 바깥에서 터지면 건물 안 병사는 멍해지지 않고, 먼 병사도 그대로다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T);
  G.map[6][6] = { t: 'bldg', owner: null, obj: null, smoke: 0, blk: 1, bhp: 3, fl: 2 };
  const u = put(T, 0, 'rifle', 6.5, 6.5), far = put(T, 0, 'rifle', 14.5, 6.5); T.bump(); G.time = 10;
  for (const m of u._men) { m.x = 6.5; m.z = 6.5; }
  F(T, 'blastMen')(u, 0, null, { x: 7.3, z: 6.5, rad: .8, pk: 1e-6, kind: 'blast' });
  F(T, 'blastMen')(far, 0, null, { x: 7.3, z: 6.5, rad: .8, pk: 1e-6, kind: 'blast' });
  assert.equal(F(T, 'dazeN')(u), 0);
  assert.equal(F(T, 'dazeN')(far), 0);
});
