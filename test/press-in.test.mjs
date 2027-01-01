// 기자 카메라 실내 동행(07r-press)과 감독 카메라의 큰 사건 기억(08v2-direct), 병사 층 높이(07f-floors)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';
function setup(seed = 5) {
  const T = loadGame(); seedRandom(T, seed); let now = 100000; T.__set('performance', { now: () => now });
  T.__get('specStart')({ n: 2, size: 's', seed }); T.__eval('V3.cs={x:10,z:10,yaw:0,pitch:1.1,d:14,gx:10,gz:10,gyaw:0,gd:14}');
  return { T, G: T.G, f: n => T.__get(n), clock: { get now() { return now; }, set now(v) { now = v; } } };
}
const bldg = T => { const N = T.N; for (let r = 3; r < N - 3; r++) for (let c = 3; c < N - 3; c++) { const x = T.G.map[r][c]; if (x.t === 'bldg' && x.f >= 2) return [r, c]; } throw new Error('건물 없음'); };

test('실내 자리는 방 안에서만, 벽과 계단을 피해 고른다', () => {
  const { T, f } = setup(), [r, c] = bldg(T), ok = f('prRoomOk'), B = f('bldgBox')(r, c);
  assert.ok(!ok(B[0] + .001, (B[2] + B[3]) / 2, r, c), '벽에 붙은 자리'); assert.ok(!ok(c + 1.5, r + .5, r, c), '옆 칸');
  let n = 0; for (let i = 1; i < 20; i++) for (let j = 1; j < 20; j++) if (ok(c + i / 20, r + j / 20, r, c)) n++;
  assert.ok(n > 40, `설 자리 ${n}`);
  const u = T.G.units.find(o => T.UT[o.type].cls === 'inf'); u.r = r; u.c = c; u.x = c + .5; u.z = r + .5;
  const p = f('prRoom')(u, c + .5, r + .5, 0); assert.ok(p && ok(p[0], p[1], r, c));
});
test('건물에 들어간 보병을 따라 방 안으로 들어가고, 나가면 따라 나온다', () => {
  const { T, G, f, clock } = setup(), [r, c] = bldg(T), PR = T.__eval('PR'), step = f('prInStep');
  const u = G.units.find(o => T.UT[o.type].cls === 'inf'); Object.assign(u, { r, c, x: c + .5, z: r + .5, path: [], climb: null, fl: 0, flK: T.__eval('key')(r, c) });
  Object.assign(PR, { in: null, inT: 0, cutT: 0 }); let on = false; for (let i = 0; i < 40 && !on; i++) { clock.now += 100; on = step(u, u.x, u.z, 0, clock.now); }
  assert.ok(on && PR.in, '들어갔다'); assert.equal(PR.in.r, r); assert.equal(PR.in.c, c);
  for (let q = 3; q < T.N - 3; q++) for (let w = 3; w < T.N - 3; w++) if (G.map[q][w].t === 'road') { Object.assign(u, { r: q, c: w, x: w + .5, z: q + .5 }); q = w = 1e3; }
  clock.now += 3000; assert.ok(!step(u, u.x, u.z, 0, clock.now)); assert.equal(PR.in, null);
});
test('감독은 다른 곳의 큰 사건 가운데 가장 큰 것을 12초 동안 기억한다', () => {
  const { T, G, f, clock } = setup(), DIR = T.__eval('DIR'); f('specCam')(clock.now); T.__set('dirSeeAt', () => true); DIR.ev = [];
  const big = T.__eval('DIR_BIG'), cur = { x: 2, z: 2 };
  DIR.ev.push({ x: 20, z: 20, w: big, t: clock.now, k: 'boom' }, { x: 25, z: 8, w: big + 3, t: clock.now, k: 'killV' }, { x: 2, z: 2, w: big + 9, t: clock.now, k: 'boom' });
  assert.equal(f('dirBigEv')(clock.now + 11000, cur).w, big + 3); assert.equal(f('dirBigEv')(clock.now + 12500, cur), null);
});
test('건물 문턱을 넘는 순간 꼭대기 층으로 튀어 오르지 않는다', () => {
  const { T, G, f } = setup(), [r, c] = bldg(T), u = G.units.find(o => T.UT[o.type].cls === 'inf');
  Object.assign(u, { r, c, x: c + .5, z: r + .5, fl: 0, flK: T.__eval('key')(r, c - 9 < 0 ? c + 9 : c - 9) }); assert.equal(f('v3FlNow')(u, G.map[r][c]), 0);
});
