// 2D 계획 화면 1부 (09n-plan2d): 선을 고른 소대 수만큼 나눠 기존 이동 명령으로
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup() {
  const T = loadGame(); seedRandom(T, 7);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 'm', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.org = {};
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump();
  // 소총분대 8개 → 소대 둘(왼쪽 무리·오른쪽 무리)
  for (let i = 0; i < 4; i++) { const u = T.mkUnit(0, 'rifle', 40, 10 + i); u.x = 10.5 + i; u.z = 40.5; }
  for (let i = 0; i < 4; i++) { const u = T.mkUnit(0, 'rifle', 40, 36 + i); u.x = 36.5 + i; u.z = 40.5; }
  T.bump(); T.__get('orgTick')(0);
  return T;
}
const pqs = T => T.__eval('p2dPqs')(0);
const ctr = us => [us.reduce((a, u) => a + u.x, 0) / us.length, us.reduce((a, u) => a + u.z, 0) / us.length];
const goal = u => u.dest || (u.path && u.path.length ? u.path[u.path.length - 1] : null);

test('전선: 소대 둘이면 선을 반으로 나눠 각자 제 몫 가운데로(가까운 쪽 소대가 가까운 몫)', () => {
  const T = setup(); const L = pqs(T); assert.equal(L.length, 2, '소대 둘');
  const r = T.__eval('p2dApply')(0, 'front', [[6, 20], [46, 20]], null);
  assert.equal(r.length, 2);
  for (const x of L) {
    const c = ctr(x.us); const wantX = c[0] < 26 ? 16 : 36;
    for (const u of x.us) { const g = goal(u); assert.ok(g, '명령을 받아야 함'); assert.ok(Math.abs(g[0] - wantX) < 4 && Math.abs(g[1] - 20) < 4, `목표 ${g} ≠ ${wantX},20`); }
  }
  const P = T.G.plan[0]; assert.equal(P.ctl.length, 1); assert.equal(P.ctl[0].k, 'front');
});

test('축선: 소대마다 나란히 벌린 진격로를 받고, 경유점에 닿으면 다음 경유점으로 간다', () => {
  const T = setup(); const L = pqs(T);
  const r = T.__eval('p2dApply')(0, 'axis', [[26, 44], [26, 8]], null);
  assert.equal(r.length, 2);
  const [a, b] = r.map(x => x[1]);
  assert.ok(Math.abs(a[a.length - 1][0] - b[b.length - 1][0]) > 1.5, '두 진격로가 옆으로 벌어져야 함');
  const P = T.G.plan[0]; const id = L[0].p.id; const R = P.rt[id]; assert.ok(R && R.pts.length >= 3, `경유점 여럿: ${R && R.pts.length}`);
  for (let i = 0; i < 1200 && P.rt[id] && P.rt[id].i < 2; i++) T.rtTick(0.1);
  assert.ok(!P.rt[id] || P.rt[id].i >= 2, `경유점을 따라가지 않음: ${P.rt[id] && P.rt[id].i}`);
});

test('다른 명령을 내리면 진격로는 끝나고, 경계선은 명령 없이 기록만 한다', () => {
  const T = setup(); const L = pqs(T);
  T.__eval('p2dApply')(0, 'axis', [[26, 44], [26, 8]], [L[0].p.id]);
  const P = T.G.plan[0]; assert.ok(P.rt[L[0].p.id]); assert.ok(!P.rt[L[1].p.id], '고르지 않은 소대는 빠짐');
  T.__get('radioSend')(0, L[0].us, 'move', [20.5, 40.5]);
  for (let i = 0; i < 15; i++) T.rtTick(0.1);
  assert.ok(!P.rt[L[0].p.id], '새 명령을 받으면 진격로 취소');
  const before = L[1].us.map(u => u.ord).join();
  const r = T.__eval('p2dApply')(0, 'bound', [[2, 26], [50, 26]], null);
  assert.equal(r.length, 0); assert.equal(L[1].us.map(u => u.ord).join(), before);
  assert.equal(P.ctl.filter(x => x.k === 'bound').length, 1);
});
