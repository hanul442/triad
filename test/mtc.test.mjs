// 접적 전진(06i8-mtc): 적을 모르는 판 초반에는 적 쪽 빈 거점부터, 경계 분대를 떼어도 '돈좌'로 보지 않는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const fn = (T, name) => T.__get(name);
const run = (T, s) => { for (let i = 0; i < s * 10 && !T.G.over; i++) T.rtTick(0.1); };
function setup(seed = 41, size = 'm') {
  const T = loadGame(); seedRandom(T, seed);
  fn(T, 'specStart')({ n: 2, size, seed });
  run(T, 3);
  return T;
}

test('접적 전: 주공은 적 기지 쪽으로 나아가는 빈 거점(뒤쪽 거점보다 앞선 것)', () => {
  const T = setup(41); const G = T.G;
  assert.equal(fn(T, 'tacKnown')(0).length, 0, '아직 적을 모름');
  assert.equal(T.__eval('mtcOn(0)'), true);
  const P = fn(T, 'planMake')(0); const main = P.T.find(x => x.id === P.main);
  assert.ok(main && main.k === 'atk', '주공');
  assert.ok(main.fwd > 0, `주공이 앞으로(${main.fwd})`);
  const A = T.__eval('mtcAxis(0)'); const pr = x => (x.x - A.x) * A.ux + (x.z - A.z) * A.uz;
  assert.ok(pr(main) <= A.L / 2 + T.__eval('MTC.over') + 6, '적 진영 깊숙이 뛰어들지 않음');
  // 끄면 예전처럼 가까운 거점 — 켠 쪽이 적 쪽으로 더 앞선다
  const T2 = setup(41); T2.__eval('MTC_OFF.off=1'); const P2 = fn(T2, 'planMake')(0); const m2 = P2.T.find(x => x.id === P2.main);
  assert.ok(pr(main) >= pr(m2), `켬 ${pr(main).toFixed(1)} ≥ 끔 ${pr(m2).toFixed(1)}`);
  assert.equal((G.errs || []).length, 0);
});

test('적을 하나라도 알면 접적 전진은 그 판 끝', () => {
  const T = setup(42); const G = T.G;
  const e = G.units.find(u => u.nat === 1 && !T.UT[u.type].fly);
  fn(T, 'memOf')(0)[e.id] = { x: e.x, z: e.z, h: 1, t: G.time };
  assert.equal(T.__eval('mtcOn(0)'), false);
  delete fn(T, 'memOf')(0)[e.id];
  assert.equal(T.__eval('mtcOn(0)'), false, '다시 켜지지 않음');
  assert.ok((fn(T, 'planOf')(0).log || []).some(l => l.m.includes('접적 전진 끝')));
});

test('경계 분대를 떼어 남겨도 잃은 힘으로 세지 않는다(돈좌 오판 없음)', () => {
  const T = setup(43); const G = T.G;
  let P = fn(T, 'planMake')(0); const m0 = P.main; assert.ok(m0);
  const gid = Object.keys(P.a).find(g => P.a[g] === m0 && g[0] === 'p'); assert.ok(gid, '주공 소대');
  const pl = G.plat.find(p => p.id === +gid.slice(1));
  // 소대에서 분대를 둘 빼서 수비대로 옮긴다(죽거나 다치지 않음)
  for (const id of pl.mem.slice(0, 2)) { pl.mem = pl.mem.filter(x => x !== id); const u = G.units.find(v => v.id === id); const q = { id: 9000 + id, nat: 0, mem: [id], mode: 'defend', st: 'move', stT: G.time, ph: 0, phT: G.time, obj: null, objT: G.time }; G.plat.push(q); u.pl = q.id; }
  G.time += 4; P = fn(T, 'planMake')(0);
  const b = P.bleed && P.bleed[m0];
  assert.ok(!b || (b.lost < 1 && !b.stop), `잃은 힘 ${b && b.lost}`);
  // 진짜로 다치면 센다
  for (const u of G.units.filter(u => pl.mem.includes(u.id))) u.hp = Math.max(1, u.hp * .3);
  G.time += 4; P = fn(T, 'planMake')(0);
  assert.ok(P.bleed[m0] && P.bleed[m0].lost > 0, '다친 만큼은 셈');
});

test('캠페인 임무에서는 쓰지 않는다', () => {
  const T = loadGame(); seedRandom(T, 44);
  fn(T, 'specStart')({ map: 'camp:station', seed: 44 });
  run(T, 3);
  assert.equal(T.__eval('mtcOn(0)'), false);
});
