// 2D 계획 화면 2부 (09n2-plantask): 과제 동사·행동 개시 신호(syncAt)·단계·다음 과제 요청
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup() {
  const T = loadGame(); seedRandom(T, 7);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 'm', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.org = {};
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump();
  for (let i = 0; i < 4; i++) { const u = T.mkUnit(0, 'rifle', 40, 10 + i); u.x = 10.5 + i; u.z = 40.5; }
  for (let i = 0; i < 4; i++) { const u = T.mkUnit(0, 'rifle', 40, 36 + i); u.x = 36.5 + i; u.z = 40.5; }
  T.bump(); T.__get('orgTick')(0);
  return T;
}
const E = (T, s) => T.__eval(s);
const busy = us => us.some(u => (u.path && u.path.length) || u.pl != null || u.msn);
const tick = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(0.1); };

test('A 신호를 건 점령 과제는 신호 전엔 안 움직이고, 신호를 보내면 두 소대가 같은 틱에 함께 나간다', () => {
  const T = setup(); const L = E(T, 'p2dPqs')(0); assert.equal(L.length, 2);
  for (const x of L) E(T, 'ptkAdd')(0, x.p.id, x.us, 'seize', 26, 20, { sig: 'A' });
  const P = T.G.plan[0];
  assert.deepEqual(P.tasks.map(q => q.st).join(), 'wait,wait');
  const o = T.G.ords.filter(q => q.sig === 'A'); assert.equal(o.length, 2); assert.ok(o.every(q => q.status === 'planned' && q.syncAt > 1e6), 'syncAt 예약');
  tick(T, 3);
  assert.ok(!busy(L[0].us) && !busy(L[1].us), '신호 전에 움직임');
  assert.equal(E(T, 'ptkSignal')(0, 'A'), 2);
  let t0 = null, t1 = null;
  for (let i = 0; i < 30 && (t0 == null || t1 == null); i++) { T.rtTick(0.1); if (t0 == null && busy(L[0].us)) t0 = T.G.time; if (t1 == null && busy(L[1].us)) t1 = T.G.time; }
  assert.ok(t0 != null && t0 === t1, `함께 나가야 함: ${t0} / ${t1}`);
  assert.equal(P.tasks.map(q => q.st).join(), 'go,go');
});

test('과제가 끝나면 다음 과제 요청을 올리고, 이어 둔 과제를 시작한다', () => {
  const T = setup(); const L = E(T, 'p2dPqs')(0); const x = L[0];
  const c = [x.us.reduce((a, u) => a + u.x, 0) / 4, x.us.reduce((a, u) => a + u.z, 0) / 4];
  E(T, 'ptkAdd')(0, x.p.id, x.us, 'sbf', c[0], c[1]);           // 바로 그 자리 화력 지원
  E(T, 'ptkAdd')(0, x.p.id, x.us, 'screen', c[0], c[1] - 8, { after: true });
  const P = T.G.plan[0]; assert.equal(P.tasks.map(q => q.st).join(), 'go,queued');
  for (let i = 0; i < 400 && P.tasks[0].st === 'go'; i++) T.rtTick(0.1);
  assert.equal(P.tasks[0].st, 'done');
  assert.ok(P.req.some(r => r.pq === x.p.id && r.why === 'done'), '다음 과제 요청');
  assert.equal(P.tasks[1].st, 'go', '이어 둔 과제 시작');
});

test('단계: 돌파 단계 과제는 그 단계가 되어야 시작하고, 소대를 절반 넘게 잃으면 막힘으로 요청한다', () => {
  const T = setup(); const L = E(T, 'p2dPqs')(0); const x = L[1];
  E(T, 'ptkAdd')(0, x.p.id, x.us, 'fix', 38, 10, { ph: 2 });
  const P = T.G.plan[0]; assert.equal(P.tasks[0].st, 'queued');
  tick(T, 2); assert.equal(P.tasks[0].st, 'queued');
  E(T, 'ptkPhase')(0, 2); assert.equal(P.tasks[0].st, 'go');
  T.G.units = T.G.units.filter(u => u !== x.us[0] && u !== x.us[1] && u !== x.us[2]);
  tick(T, 2);
  assert.equal(P.tasks[0].st, 'blocked'); assert.ok(P.req.some(r => r.why === 'blocked'));
});
