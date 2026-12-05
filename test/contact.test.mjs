// 접촉 대응 판단(06c7-contact) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__eval(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[0].cp = 0; G.nats[1].cp = 0; G.nats[0].auto = false; G.nats[1].auto = false; G.nats[0].ctrl = 'ai';
  T.bump(); seedRandom(T, 7); return G;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; return u; };
const see = (T, G, e) => { F(T, 'memOf')(0)[e.id] = { x: e.x, z: e.z, h: .5, t: G.time, ty: e.type, how: 'see' }; };
const platOf = (G, u) => G.plat.find(q => q.mem.includes(u.id));

test('접촉 단절: 대전차 화기 없이 전차 둘을 만난 소총 소대는 물러난다', () => {
  const T = loadGame(); const G = setup(T);
  const M = [put(T, 0, 'rifle', 6.5, 10.5), put(T, 0, 'rifle', 6.5, 11.5)];
  const e1 = put(T, 1, 'tank', 11.5, 10.5), e2 = put(T, 1, 'tank', 11.5, 12.5); T.bump(); G.time = 5; see(T, G, e1); see(T, G, e2);
  F(T, 'tacThink')(0);
  const p = platOf(G, M[0]); assert.ok(p);
  assert.equal(p.st, 'retreat', `물러남 (${p.st}, ${p._crLast})`);
  assert.ok(G.tac.cr_break >= 1);
});

test('우세하면 화력 기반 + 측면 공격을 고른다', () => {
  const T = loadGame(); const G = setup(T);
  const M = [put(T, 0, 'mg', 6.5, 10.5), put(T, 0, 'rifle', 6.5, 11.5), put(T, 0, 'rifle', 6.5, 9.5), put(T, 0, 'rifle', 5.5, 10.5)];
  const e = put(T, 1, 'rifle', 11.5, 10.5); e.hp = Math.round(e.hp * .5); T.bump(); G.time = 5; see(T, G, e);
  F(T, 'tacThink')(0);
  const p = platOf(G, M[0]);
  assert.equal(p._cr && p._cr.k, 'assault');
  assert.ok(Object.values(p.roles).includes('bof'), '화력 기반이 있음');
});

test('근거리 매복: 행군 중 2칸 안에서 기습당하면 곧장 돌파(돌격)한다', () => {
  const T = loadGame(); const G = setup(T);
  const M = [put(T, 0, 'rifle', 6.5, 10.5), put(T, 0, 'rifle', 6.5, 11.5)];
  T.bump(); G.time = 4; F(T, 'tacThink')(0);
  const p = platOf(G, M[0]); assert.equal(p.st, 'move');
  const e = put(T, 1, 'rifle', 8.0, 10.8); T.bump(); G.time = 5; see(T, G, e);
  F(T, 'tacThink')(0);
  assert.equal(p._cr && p._cr.k, 'near');
  assert.equal(p.st, 'assault');
});

test('포병 요청: 표적 가까이(위험 거리 안)에 아군이 있으면 부르지 않는다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].cp = 30;
  const M = [put(T, 0, 'rifle', 10.5, 0.6)];   // 위험 거리(100m≈8칸) 밖 관측자
  const e = put(T, 1, 'rifle', 10.5, 10.5); T.bump(); G.time = 5; see(T, G, e);
  const K = F(T, 'tacKnown')(0); const A = { foc: K[0] };
  const p = { nat: 0, id: 99 };
  assert.equal(F(T, 'crFireOK')(p, A), true, '멀면 부를 수 있음');
  const near = put(T, 0, 'rifle', 9.5, 10.5); T.bump();
  assert.equal(F(T, 'crFireOK')(p, A), false, '아군이 가까우면 안 부름');
  G.units = G.units.filter(u => u !== near); T.bump();
  assert.ok(F(T, 'crCallFire')(p, A), '포병 사격');
  assert.ok(G.nats[0].cp < 30, '지휘점수 씀');
});

test('안 보이는 적에게 맞으면 총소리로 대강의 자리를 세력 기억에 넣는다', () => {
  const T = loadGame(); const G = setup(T); G.fog = true;
  const u = put(T, 0, 'rifle', 4.5, 10.5); u.pl = 1;
  const e = put(T, 1, 'mg', 12.5, 10.5); T.bump(); G.time = 5;
  u._hitT = 5; u._thr = [e.x, e.z, 5];
  F(T, 'crBlind')();
  const m = F(T, 'memOf')(0)[e.id];
  assert.ok(m, '기억에 들어감'); assert.equal(m.how, 'hear');
  assert.ok(Math.hypot(m.x - e.x, m.z - e.z) < 2.2, '대강 맞는 자리');
});

test('혼자 다니는 분대는 가까운 공격 소대로 가서 합류한다', () => {
  const T = loadGame(); const G = setup(T);
  const A = [put(T, 0, 'rifle', 5.5, 5.5), put(T, 0, 'rifle', 5.5, 6.5)];
  const lone = put(T, 0, 'rifle', 15.5, 15.5); T.bump(); G.time = 4;
  F(T, 'tacThink')(0);
  const pa = platOf(G, A[0]), pl = platOf(G, lone); assert.notEqual(pa, pl);
  for (const u of A) { u.path = []; }
  F(T, 'tacThink')(0);
  assert.ok(lone.path && lone.path.length, '소대 쪽으로 감');
  lone.x = 7.5; lone.z = 7.5; lone.path = []; G.time = 12;
  for (const u of A) { u.x = u.x; u.path = []; }
  F(T, 'tacThink')(0);
  assert.equal(platOf(G, lone), pa, '합류함');
});

test('물러나는 길은 아는 적에게서 멀어지는 갈래로 고른다', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 10.5, 10.5); u.tk = { role: 'ret', at: 5 };
  const e = put(T, 1, 'rifle', 7.5, 10.5); T.bump(); G.time = 5; see(T, G, e);
  const home = F(T, 'ccpOf')(0);
  const K = F(T, 'tacKnown')(0);
  // 집결지 쪽 길이 적을 스치게: 적을 집결지와 부대 사이에 둔다
  e.x = u.x + (home.x - u.x) * .25; e.z = u.z + (home.z - u.z) * .25; K[0].x = e.x; K[0].z = e.z;
  u.dest = null;
  assert.ok(F(T, 'crRetLeg')(u, K, null), '새 길');
  const d0 = Math.hypot(u.x - e.x, u.z - e.z), d1 = Math.hypot(u.dest[0] - e.x, u.dest[1] - e.z);
  assert.ok(d1 > d0, `적에게서 멀어짐 ${d0.toFixed(1)}→${d1.toFixed(1)}`);
});
