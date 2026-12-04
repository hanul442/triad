// 응급처치 순서: TCCC 지침 2026 (06c6-tccc) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = []; T.G.evac = []; T.G.cas = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[0].cp = 0; G.nats[1].cp = 0; G.nats[0].auto = false; G.nats[1].auto = false;
  T.bump(); return G;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; T.__eval('menOf')(u); return u; };
// 병사 i를 중상으로 만든다(이미 엄폐로 옮긴 것으로)
function hurt(T, u, i, loc, o = {}) {
  const w = u.ws[i]; Object.assign(w, { s: 'hw', w: loc, b: 999, a: 0, dt: T.G.time, dr: 1 }, o);
  F(T, 'manFlags')(u, u._men[i]); return w;
}

test('훅: 응급처치 순서는 casTick·evTick에 훅으로 얹혀 있다', () => {
  const T = loadGame();
  const L = n => T.__eval(`hookList(${JSON.stringify(n)})`).map(h => h.id);
  assert.ok(L('casTick').includes('tccc'));
  assert.ok(L('evTick').includes('tccc'));
});

test('사격 하 처치: 정신 있는 팔다리 부상자는 스스로 지혈대를 감고, 피가 훨씬 느리게 흐른다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T);
  const u = put(T, 0, 'rifle', 6.5, 10.5); T.bump(); G.time = 10;
  for (const m of u._men) if (m.i !== 4) { u.ws[m.i].s = 'kia'; } u.ws[0].s = 'ok'; u.ws[1].s = 'ok'; u.ws[2].s = 'ok'; // 몇 명만 남긴다
  const w = hurt(T, u, 4, 'leg', { tc: 1, uc: 0, ptx: 0, st: 12 });
  u.supp = 2;   // 사격 중: 아무도 오지 않는다
  for (const m of u._men) m.task = null;
  G.time = 11; let b0 = w.b; F(T, 'casTick')(u, 1); const loss1 = b0 - w.b;
  assert.ok(!w.tq && loss1 > 1, `지혈 전 출혈 ${loss1}`);
  G.time = 12.5; u.supp = 2; b0 = w.b; F(T, 'casTick')(u, 1); const loss2 = b0 - w.b;
  assert.equal(w.tq, 1, '스스로 지혈대');
  assert.ok(loss2 < .2, `지혈대 뒤 출혈 ${loss2}`);
});

test('사격 하 처치: 심한 사격 중엔 연막 없이 구하러 나가지 않고, 연막이 있으면 친 뒤 끌러 간다', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 6.5, 10.5); T.bump(); G.time = 20;
  const M = u._men; const w = hurt(T, u, 4, 'torso', { dr: 0, uc: 1, tc: 1, ptx: 0 });
  u.ssm = 0; u.supp = 2; u._thr = [12, 10.5, 20];
  M[3].task = { k: 'drag', t: 4, ph: 'go', x: 6, z: 10 };
  F(T, 'casTick')(u, .1);
  assert.ok(!M.some(m => m.task && m.task.k === 'drag'), '연막 없으면 기다림');
  u.ssm = 2; M[3].task = { k: 'drag', t: 4, ph: 'go', x: 6, z: 10 };
  F(T, 'casTick')(u, .1);
  assert.equal(u.ssm, 1, '연막 수류탄 하나 씀');
  assert.ok(M.some(m => m.task && m.task.k === 'drag'), '연막 뒤 끌러 감');
  assert.ok(w.s === 'hw');
});

test('사격 중엔 팔다리 지혈대만 감고 몸통 처치는 멈춘다', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 6.5, 10.5); T.bump(); G.time = 20;
  const M = u._men;
  hurt(T, u, 4, 'torso', { tc: 1, uc: 0, ptx: 0 });
  hurt(T, u, 5, 'arm', { tc: 1, uc: 0, ptx: 0 });
  M[1].task = { k: 'aid', t: 4, tm: 0, need: 6 }; M[1].x = M[4].x + .04; M[1].z = M[4].z;
  M[2].task = { k: 'aid', t: 5, tm: 0, need: 6 }; M[2].x = M[5].x + .04; M[2].z = M[5].z;
  u.supp = 2; F(T, 'casTick')(u, 1);
  assert.equal(M[1].task.tm, 0, '몸통 처치 멈춤');
  assert.ok(M[2].task.tm >= .99, `지혈대는 감음 ${M[2].task.tm}`);
  assert.equal(M[1].task.need, 9 + 2, '위생병 몸통: 충전 + TXA');
  assert.equal(M[2].task.need, 5, '전우 지혈대');
});

test('MARCH: 위생병은 기흉을 바늘 감압하고 TXA를 준다, 전우는 흉부 밀봉만', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 6.5, 10.5); T.bump(); G.time = 40;
  const M = u._men;
  const a = hurt(T, u, 4, 'torso', { tc: 1, uc: 1, ptx: 1 });
  const b = hurt(T, u, 5, 'torso', { tc: 1, uc: 0, ptx: 1 });
  M[1].task = { k: 'aid', t: 4, tm: 0, need: 99 }; M[1].x = M[4].x + .04; M[1].z = M[4].z;
  M[3].task = { k: 'aid', t: 5, tm: 0, need: 99 }; M[3].x = M[5].x + .04; M[3].z = M[5].z;
  u.supp = 0; u._hitT = -99;
  assert.equal(F(T, 'tcNeed')(a, true), 9 + 2 + 3 + 2, '위생병: 충전·기도·감압·TXA');
  assert.equal(F(T, 'tcNeed')(b, false), 13, '전우: 충전만');
  for (let i = 0; i < 25 && !(a.ma && b.ma); i++) { G.time += 1; F(T, 'casTick')(u, 1); }
  assert.ok(a.ma && b.ma, '둘 다 처치 끝');
  assert.equal(a.ptx, 0); assert.equal(a.txa, 1); assert.equal(a.rp, 1);
  assert.equal(b.ptx, 1); assert.equal(b.seal, 1); assert.ok(!b.txa);
  const rate = F(T, 'tcRate');
  assert.ok(rate(a, false) < rate(b, false), '위생병 처치가 더 낫다');
});

test('후송: 긴급 환자부터, 걸을 수 없는 긴급 환자는 두 명이 들것으로 나르고 함께 돌아온다', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 6.5, 10.5); T.bump(); G.time = 60;
  const M = u._men;
  const lim = hurt(T, u, 4, 'leg', { tc: 1, uc: 0, ptx: 0, tq: 1, a: 1, ma: 1 });
  const urg = hurt(T, u, 6, 'torso', { tc: 1, uc: 0, ptx: 0, a: 1, ma: 1 });
  u.supp = 0; u._hitT = -99;
  const able0 = T.__eval('casAble')(u).length;
  F(T, 'casTick')(u, .1);
  const P = G.evac.filter(p => p.u === u.id);
  assert.ok(P.length >= 1, '후송조 나섬');
  const first = P.find(p => p.cas.i === 6);
  assert.ok(first, '긴급 환자(몸통) 먼저');
  assert.ok(first.c2 != null, '들것 짝');
  assert.equal(u.ws[first.c2].y, first.id);
  assert.ok(T.__eval('casAble')(u).length <= able0 - 2, '두 명이 빠짐');
  assert.equal(lim.pri, 'P'); assert.equal(urg.pri, 'U');
  // 들것조가 돌아온 것처럼: 후송 목록에서 빠지면 짝도 분대로 돌아온다
  const c2 = first.c2; first.ph = 'back'; first.x = u.x; first.z = u.z;
  G.evac = G.evac.filter(p => p === first);
  F(T, 'evTick')(.1);
  assert.ok(!G.evac.includes(first));
  assert.equal(u.ws[c2].y, 0, '들것 짝 복귀');
});
