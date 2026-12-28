// 교범 교리 3차(06c4-drills3) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const F = (T, n) => T.__get(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[0].cp = 0; G.nats[1].cp = 0; G.nats[0].auto = false; G.nats[1].auto = false;
  T.bump(); return G;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; return u; };

// v5 번들에서 교전 기준선이 사거리 절반 → 85%, 최대 대기 25초 → 3초로 바뀜(D3.init). 시험은 그 값을 읽어 쓴다.
test('사격 개시 통제: 들키지 않은 AI 보병은 다가오는 적이 교전 기준선(D3.init.k) 안에 들 때까지 기다린다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const K = T.__eval('D3.init.k');
  const u = put(T, 0, 'rifle', 4.5, 10.5); const R = T.UT.rifle.rng[1];
  const far = R * (K + (1 - K) * .6), near = R * K * .8;
  const e = put(T, 1, 'rifle', 4.5 + far, 10.5); e.path = [[4.5, 10.5]]; T.bump(); G.time = 30;
  assert.equal(F(T, 'rtPick')(u), null, '기준선 밖 적은 아직 쏘지 않음');
  e.x = 4.5 + near; G.time = 31; T.bump();
  assert.equal(F(T, 'rtPick')(u).id, e.id, '교전 기준선 안이면 쏨');
  // 이미 맞고 있으면 기다리지 않는다
  e.x = 4.5 + far; u._hitT = 31.5; G.time = 32; T.bump();
  assert.equal(F(T, 'rtPick')(u).id, e.id, '맞으면 바로 응사');
  // 사람이 지휘하는 세력은 그대로
  const T2 = loadGame(); const G2 = setup(T2);
  const v = put(T2, 0, 'rifle', 4.5, 10.5); const f = put(T2, 1, 'rifle', 4.5 + far, 10.5); f.path = [[4.5, 10.5]]; T2.bump(); G2.time = 30;
  assert.equal(F(T2, 'rtPick')(v).id, f.id);
});

test('사격 개시 통제: 최대 대기 시간(D3.init.max)이 지나면 기다리지 않고 쏜다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const K = T.__eval('D3.init.k'), MX = T.__eval('D3.init.max');
  const u = put(T, 0, 'rifle', 4.5, 10.5); const R = T.UT.rifle.rng[1];
  const e = put(T, 1, 'rifle', 4.5 + R * (K + (1 - K) * .6), 10.5); e.path = [[30, 10.5]]; T.bump();
  let fired = false;
  for (let t = 30; t < 60; t += 1) { G.time = t; if (F(T, 'rtPick')(u)) { fired = t; break; } }
  assert.ok(fired && fired >= 30 + MX - 1, `기다렸다 쏨 ${fired} (최대 ${MX}초)`);
});

test('근접 수류탄: 엄폐 뒤 적 보병에게 수류탄을 던진다(분대당 3발)', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const u = put(T, 0, 'rifle', 10.5, 10.5);
  G.map[10][12] = { t: 'bldg', owner: null, obj: null, smoke: 0, h: 2 };
  const e = put(T, 1, 'rifle', 12.5, 10.5); T.bump(); G.time = 20;
  const hp0 = e.hp; F(T, 'rtTick')(.1);
  assert.equal(u._d3g, 1, '한 발 던짐');
  for (let i = 0; i < 45; i++) F(T, 'rtTick')(.1);   // 06zx3-grenade: 날아가 떨어진 뒤 신관이 타고 터진다(약 4초)
  assert.ok((e.supp || 0) >= 1 || e.hp < hp0 || !G.units.includes(e), '제압 또는 피해');
  // 엄폐 없는 적에게는 던지지 않는다
  const T2 = loadGame(); const G2 = setup(T2); G2.nats[0].ctrl = 'ai';
  const u2 = put(T2, 0, 'rifle', 10.5, 10.5); put(T2, 1, 'rifle', 12.5, 10.5); T2.bump(); G2.time = 20;
  F(T2, 'rtTick')(.1); assert.ok(!u2._d3g, '길 위 적은 총으로');
});

test('저격 대응: 저격을 맞으면 근처 부대가 그 저격수를 먼저 쏜다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const d = put(T, 0, 'rifle', 6.5, 10.5); const mg = put(T, 0, 'mg', 6.5, 12.5);
  const s = put(T, 1, 'sniper', 14.5, 10.5); const r = put(T, 1, 'rifle', 9.5, 12.5); T.bump(); G.time = 20;
  F(T, 'rtShoot')(s, d);
  const b = F(T, 'rtPick')(mg);
  assert.equal(b && b.id, s.id, '저격수 우선');
  assert.equal((G.errs || []).length, 0);
});

test('전차 보호: 아군 전차 곁 보병은 적 대전차 사수를 먼저 쏜다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const u = put(T, 0, 'rifle', 6.5, 10.5); put(T, 0, 'tank', 7.5, 11.5);
  const at = put(T, 1, 'at', 12.5, 10.5); const r = put(T, 1, 'rifle', 9.5, 10.5); T.bump(); G.time = 20;
  u._hitT = 19;   // 이미 교전 중(사격 개시 통제와 따로 본다)
  const b = F(T, 'rtPick')(u);
  assert.equal(b && b.id, at.id);
});

test('사격 중 처치: 심한 사격을 받는 동안 응급처치가 느리다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const u = put(T, 0, 'rifle', 6.5, 10.5); T.bump(); G.time = 20;
  const M = u._men; if (!M || !u.ws) return;   // 병사 단위가 없으면 건너뜀
  const W = u.ws[3]; W.s = 'hw'; W.b = 999; W.dr = 1; M[1].task = { k: 'aid', t: 3, tm: 0, need: 6 }; M[1].x = M[3].x + .04; M[1].z = M[3].z;
  u.supp = 2; F(T, 'casTick')(u, 1);
  const tm1 = M[1].task ? M[1].task.tm : 99;
  assert.ok(tm1 < .5, `사격 중 ${tm1}`);
  u.supp = 0; u._hitT = -99; F(T, 'casTick')(u, 1);
  const tm2 = M[1].task ? M[1].task.tm - tm1 : 1;
  assert.ok(tm2 > .9, `사격 그친 뒤 ${tm2}`);
});
