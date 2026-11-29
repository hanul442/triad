// AI 목표 고르기 다듬기(06i6-plan2): 길목 위협, 피 흘린 공격 돈좌, 열세 방어 — 자유 전투만
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const fn = (T, name) => T.__get(name);
const run = (T, s) => { for (let i = 0; i < s * 10 && !T.G.over; i++) T.rtTick(0.1); };
function setup(seed = 31) {
  const T = loadGame(); seedRandom(T, seed);
  fn(T, 'specStart')({ n: 2, size: 's', seed });
  run(T, 5);
  return T;
}

test('길목 위협: 목표로 가는 곧은 길 위에 아는 적이 있으면 목표 수비 추정이 커진다', () => {
  const T = setup(31); const G = T.G;
  const P0 = fn(T, 'planMake')(0); const main = P0.T.find(x => x.id === P0.main);
  assert.ok(main, '주공');
  const G0 = fn(T, 'planGroups')(0); const S = G0.reduce((a, g) => a + g.s, 0);
  const cx = G0.reduce((a, g) => a + g.x * g.s, 0) / S, cz = G0.reduce((a, g) => a + g.z * g.s, 0) / S;
  // 무게중심과 목표 사이 한가운데에 적 전차가 보였다고 기억시킨다
  const e = G.units.find(u => u.nat === 1 && u.type === 'tank') || G.units.find(u => u.nat === 1);
  const mx = cx + (main.x - cx) * .35, mz = cz + (main.z - cz) * .35;
  assert.ok(Math.hypot(main.x - cx, main.z - cz) > 9, '시험 지도: 무리와 목표가 충분히 떨어져 있어야 함');
  fn(T, 'memOf')(0)[e.id] = { x: mx, z: mz, h: 1, t: G.time };
  const T1 = fn(T, 'planTasks')(0, fn(T, 'tacKnown')(0)).find(x => x.id === main.id);
  assert.ok(T1.road > 0, '길목 위협이 셈해짐');
  assert.ok(T1.est > main.est, `${T1.est} > ${main.est}`);
});

test('피 흘린 공격: 주공에 보낸 무리가 목표 근처에도 못 가고 크게 잃으면 그 목표를 내려놓고 다른 목표로', () => {
  const T = setup(32); const G = T.G;
  let P = fn(T, 'planMake')(0); const m0 = P.main; assert.ok(m0);
  const gids = Object.keys(P.a).filter(g => P.a[g] === m0);
  assert.ok(gids.length, '주공에 맡긴 무리');
  // 맡은 소대 부대들의 체력을 크게 깎는다(길목에서 녹음)
  for (const gid of gids) { const id = +gid.slice(1); const us = gid[0] === 'p' ? G.units.filter(u => u.pl === id) : G.units.filter(u => u.id === id); for (const u of us) u.hp = Math.max(1, u.hp * .15); }
  G.time += 4; P = fn(T, 'planMake')(0);
  const b = P.bleed && P.bleed[m0];
  const T0 = P.T.find(x => x.id === m0);
  assert.ok(b && b.stop > G.time, '돈좌');
  assert.ok(T0.stall, '점수 깎임');
  if (P.T.filter(x => x.k === 'atk').length > 1) assert.notEqual(P.main, m0, '주공을 바꿈');
  assert.ok((P.log || []).some(l => l.m.includes('돈좌')), '작전 기록');
  assert.equal((G.errs || []).length, 0);
});

test('열세 방어: 아는 적이 우리보다 훨씬 강하면 가진 거점마다 지키기 과제를 둔다', () => {
  const T = setup(33); const G = T.G;
  const o = G.objs[0]; G.map[o.r][o.c].owner = 0;
  // 적 부대 여럿이 멀리(거점 6칸 밖) 보였다고 기억시킨다
  const M = fn(T, 'memOf')(0); let k = 0;
  for (const e of G.units.filter(u => u.nat === 1)) { M[e.id] = { x: (o.c + 12 + (k % 3)) % T.N, z: (o.r + 12 + k) % T.N, h: 1, t: G.time }; k++; }
  for (let i = 0; i < 4; i++) { const e = T.mkUnit(1, 'tank', 1, 1); M[e.id] = { x: (o.c + 14) % T.N, z: (o.r + 14 + i) % T.N, h: 1, t: G.time }; }
  const P = fn(T, 'planMake')(0);
  const d = P.T.find(x => x.id === 'd0');
  assert.ok(d && d.k === 'def', '지키기 과제');
});

test('캠페인 임무에서는 예전 작전 계획 그대로(돈좌·길목·열세 방어를 쓰지 않는다)', () => {
  const T = loadGame(); seedRandom(T, 34);
  fn(T, 'specStart')({ map: 'camp:station', seed: 34 });
  run(T, 5);
  assert.equal(T.__eval('plan2On()'), false);
  const P = fn(T, 'planMake')(0);
  assert.ok(!P.bleed || !Object.keys(P.bleed).length);
  assert.ok(!P.T.some(x => x.road), '길목 셈 없음');
});
