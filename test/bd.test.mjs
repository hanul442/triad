// 2024 보병 교범의 빠진 전투 훈련(06c7-bd) 테스트: BD9 간접 사격, BD11 정지 시 경계, BD12 급속 공격, BD13 사격 하 하차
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
const tick = (T, G, t0, t1, dt = .25) => { const f = F(T, 'rtTick'); for (let t = t0; t <= t1; t += dt) { G.time = t; f(0); } };

test('훅: 전투 훈련은 rtTick·tacContact·fleetUnload에 훅으로 얹혀 있다', () => {
  const T = loadGame();
  const L = n => T.__eval(`hookList(${JSON.stringify(n)})`).map(h => h.id);
  assert.ok(L('rtTick').includes('bd'));
  assert.ok(L('tacContact').includes('bd12') && L('tacContact').includes('bd12-pre'));
  assert.ok(L('fleetUnload').includes('bd13'));
});

test('BD9: 움직이던 분대가 포탄 낙하 지역에 들면 적 반대쪽 낙하 지역 밖으로 빠지고, 포격이 그치면 가던 곳으로 간다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const u = put(T, 0, 'rifle', 8.5, 10.5); T.bump(); G.time = 10;
  const dest = [16.5, 10.5]; u.path = F(T, 'pathPts')(u, dest[0], dest[1]); u.dest = dest.slice();
  G._art = [{ x: 9.3, z: 10.5, t: 10, n: 1 }];
  F(T, 'bdInd')(u, F(T, 'coverObjs')());
  assert.ok(u._bd9, '낙하 지역 이탈');
  const e = u.dest; assert.ok(Math.hypot(e[0] - 9.3, e[1] - 10.5) >= 2, `낙하점에서 ${Math.hypot(e[0] - 9.3, e[1] - 10.5)}칸`);
  // 빠진 자리에 도착, 포격 그침
  u.x = e[0]; u.z = e[1]; u.r = Math.floor(e[1]); u.c = Math.floor(e[0]); u.path = []; u.dest = null;
  G.time = 15; F(T, 'bdIndBack')(u); assert.ok(u._bd9, '포격 직후엔 기다린다');
  G.time = 19; F(T, 'bdIndBack')(u);
  assert.equal(u._bd9, null);
  assert.ok(u.path.length && u.dest && Math.hypot(u.dest[0] - dest[0], u.dest[1] - dest[1]) < .01, '원래 목적지로 다시');
});

test('BD9: 이미 낙하 지역에서 멀어지는 길이면 그대로 뛰어 빠진다', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 8.5, 10.5); T.bump(); G.time = 10;
  u.path = F(T, 'pathPts')(u, 3.5, 10.5); u.dest = [3.5, 10.5];
  G._art = [{ x: 9.4, z: 10.5, t: 10, n: 1 }];
  F(T, 'bdInd')(u, F(T, 'coverObjs')());
  assert.ok(!u._bd9); assert.deepEqual(JSON.parse(JSON.stringify(u.dest)), [3.5, 10.5]);
});

test('BD11: 교전 없이 멈춘 부대는 사방 구역을 나누고, 핵심 화기가 위험한 쪽을 맡고, 둘레 25m 숨은 적을 찾는다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const mg = put(T, 0, 'mg', 6.5, 10.5), r1 = put(T, 0, 'rifle', 7.5, 10.5), tk = put(T, 0, 'tank', 6.5, 12.0);
  const far = put(T, 1, 'rifle', 22.5, 10.5);   // 동쪽 멀리 아는 적
  T.bump(); G.time = 1;
  F(T, 'memOf')(0)[far.id] = { x: far.x, z: far.z, h: .5, t: 1, ty: 'rifle', how: 'see' };
  for (const u of [mg, r1, tk]) { u.path = []; u.firedT = -99; }
  const memo = F(T, 'memOf')(0);
  for (let t = 1; t <= 8; t += .5) { G.time = t; memo[far.id].t = t; F(T, 'bdHalt')(0, F(T, 'coverObjs')()); }
  assert.ok(mg._sec && r1._sec && tk._sec, '구역 맡음');
  const th = Math.atan2(10.5 - 10.83, 22.5 - 6.83);
  const dA = a => Math.abs(Math.atan2(Math.sin(a - th), Math.cos(a - th)));
  assert.ok(Math.min(dA(mg._sec.a), dA(tk._sec.a)) < .1, '핵심 화기 하나가 적 쪽');
  const secs = [mg, r1, tk].map(u => u._sec.a);
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(Math.abs(Math.atan2(Math.sin(secs[i] - secs[j]), Math.cos(secs[i] - secs[j]))) > 1.5, '구역이 겹치지 않음');
  // 포탑은 표적이 없으면 맡은 구역을 겨눈다
  tk.tgt = null; G.time = 9; F(T, 'bdTurret')();
  assert.ok(Math.abs(T.__eval('hDeg')(tk._aim, tk._sec.a * 180 / Math.PI)) < 1);
  // 새로 멈춰 구역을 맡을 때 둘레 25m(2칸)를 점검한다: 숲에 숨은 적을 찾아낸다
  G.map[11][8] = { t: 'park', owner: null, obj: null, smoke: 0 };
  const hid = put(T, 1, 'at', 8.5, 11.5); T.bump();
  for (const u of [mg, r1, tk]) u._sec = null;
  G.time = 9.5; memo[far.id].t = 9.5; F(T, 'bdHalt')(0, F(T, 'coverObjs')());
  assert.ok(memo[hid.id] && memo[hid.id].how === 'chk', '5·25m 점검으로 숨은 적 발견');
});

test('BD11: 길 위에 멈춘 AI 보병은 바로 옆 엄폐(길 밖)로 비켜 선다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  for (let c = 0; c < T.N; c++) G.map[9][c] = { t: 'rubble', owner: null, obj: null, smoke: 0 };
  const u = put(T, 0, 'rifle', 8.5, 10.4); const o = put(T, 0, 'mg', 9.5, 10.6); T.bump();
  for (let t = 0; t <= 7; t += .5) { G.time = t; F(T, 'bdHalt')(0, F(T, 'coverObjs')()); }
  const moved = [u, o].filter(x => x.path && x.path.length && x.dest && G.map[Math.floor(x.dest[1])][Math.floor(x.dest[0])].t !== 'road');
  assert.ok(moved.length >= 1, '길 밖 잔해로');
});

test('BD12: 이동 중 접적에서 2배 넘게 강하면 예비대 없이 바로 측면조를 내보낸다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const M = [put(T, 0, 'mg', 6.5, 10.5), put(T, 0, 'rifle', 6.5, 11.5), put(T, 0, 'rifle', 5.5, 9.5), put(T, 0, 'rifle', 5.5, 11.5)];
  const e = put(T, 1, 'rifle', 11.5, 10.5); e.hp = e.hp * .6; T.bump(); G.time = 5;
  F(T, 'memOf')(0)[e.id] = { x: e.x, z: e.z, h: .5, t: 5, ty: 'rifle', how: 'see' };
  F(T, 'tacThink')(0);
  const p = G.plat.find(q => q.mem.includes(M[0].id)); assert.ok(p);
  assert.ok(p.st === 'contact' || p.st === 'assault');
  assert.ok(p._hasty != null, '급속 공격 결정');
  assert.ok(!Object.values(p.roles).includes('res'), '예비대 없음');
  assert.ok((G.tac.bd_hasty || 0) >= 1);
});

test('BD12: 비슷한 힘이면 급속 공격 대신 원래 순서(예비대 남김)', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const M = [put(T, 0, 'mg', 6.5, 10.5), put(T, 0, 'rifle', 6.5, 11.5), put(T, 0, 'rifle', 5.5, 9.5), put(T, 0, 'rifle', 5.5, 11.5)];
  const E = [put(T, 1, 'rifle', 11.5, 10.5), put(T, 1, 'rifle', 11.5, 11.5), put(T, 1, 'mg', 12.5, 10.5)]; T.bump(); G.time = 5;
  for (const e of E) F(T, 'memOf')(0)[e.id] = { x: e.x, z: e.z, h: .5, t: 5, ty: e.type, how: 'see' };
  F(T, 'tacThink')(0);
  const p = G.plat.find(q => q.mem.includes(M[0].id)); assert.ok(p);
  assert.equal(p._hasty, null);
});

test('BD13: 사격 하 하차: 차량이 정면을 적에게 돌리고 연막을 쏘며, 분대는 적 반대쪽에 내려 엄폐로, 차량은 엄호하며 선다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai';
  const v = put(T, 0, 'ifv', 8.5, 10.5); v.hd = v.face = 180; T.bump();   // 서쪽을 보고 있다
  const u = T.mkUnit(0, 'rifle', 10, 8); G.units = G.units.filter(o => o !== u); v.pax = [u];
  const e = put(T, 1, 'at', 13.5, 10.5); T.bump(); G.time = 10;
  v.path = [[4.5, 10.5]];
  F(T, 'fleetUnload')(v, 'contact');
  assert.ok(Math.abs(T.__eval('hDeg')(v.face, 0)) < 5, `정면 ${v.face}`);
  assert.ok(G.units.includes(u));
  assert.ok(u.x < v.x, `분대는 적 반대쪽(${u.x.toFixed(2)} < ${v.x})`);
  assert.ok(G.smk && G.smk.length >= 1, '연막');
  assert.ok(v._bd13);
  v.path = [[4.5, 10.5]]; G.time = 11; F(T, 'bdDisHold')();
  assert.equal(v.path.length, 0, '하차 중 엄호');
  G.time = 17; v.path = [[4.5, 10.5]]; F(T, 'bdDisHold')();
  assert.equal(v.path.length, 1, '하차 끝나면 풀림');
});

test('BD13: 목적지 도착 하차는 그대로(차량 방향을 바꾸지 않음)', () => {
  const T = loadGame(); const G = setup(T);
  const v = put(T, 0, 'ifv', 8.5, 10.5); v.hd = v.face = 180; T.bump();
  const u = T.mkUnit(0, 'rifle', 10, 8); G.units = G.units.filter(o => o !== u); v.pax = [u];
  put(T, 1, 'at', 13.5, 10.5); T.bump(); G.time = 10;
  F(T, 'fleetUnload')(v, 'arrive');
  assert.equal(v.face, 180); assert.ok(!v._bd13);
});

test('설명서: 2024 교범 전투 훈련 절이 있고, 구형 교범(FM 7-8·FM 7-7) 이름은 더 없다', () => {
  const T = loadGame();
  const h = T.__eval('manualHtml()');
  assert.ok(h.includes('man-bd') && h.includes('급속 공격') && h.includes('ATP 3-21.8 2024'));
  assert.ok(!/FM 7-8|FM 7-7|FM 3-21\.8 /.test(h), '구형 교범 이름');
});
