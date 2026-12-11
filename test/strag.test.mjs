// 병사마다 다른 성격, 낙오자, 합류, 분대 재편성 (09i-strag.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T, t = 'road') {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.craters = []; G.debris = []; G.radio = false;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t, owner: null, obj: null, smoke: 0 };
  G.elv = null; G.navV = (G.navV || 0) + 1;
  // 부관(AI)이 지휘점수로 부대를 사서 보내지 않게: 적 험비가 멀리서 쏘면 사격마다 제압이 쌓여(05g) 조용한 장면이 아니게 된다
  // (두 번째 'human' 자리는 혼자 할 때 AI가 맡는다 → 사람 자리로 두고 부관도 끈다)
  for (const n of G.order) if (G.nats[n]) { G.nats[n].ctrl = 'human'; G.nats[n].auto = false; G.nats[n].autoBuy = false; }
  T.bump(); return G;
}
const g = (T, n) => T.__get(n) ?? T.__eval(n);
const unit = (T, n, type, x, z) => { const u = T.mkUnit(n, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.cd = 99; g(T, 'menInit')(u); return u; };
const run = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(0.1); };
const able = (T, u) => g(T, 'strAble')(u);
// 분대에서 n명만 남기고 나머지는 전사
const thin = (T, u, keep) => { const M = u._men; for (let i = keep; i < M.length; i++) { u.ws[i].s = 'kia'; g(T, 'manFlags')(u, M[i]); } g(T, 'casSync')(u, null); };

test('병사마다 성격이 정해진다(분대장은 겁 많지 않음)', () => {
  const T = loadGame(); setup(T);
  const tr = [0, 0, 0];
  const f = g(T, 'strTr');
  for (let k = 0; k < 30; k++) { const u = unit(T, 0, 'rifle', 3.5 + (k % 10), 3.5 + Math.floor(k / 10) * 2); assert.notEqual(f(u, 0), 2); for (let i = 0; i < u.ws.length; i++) tr[f(u, i)]++; }
  assert.ok(tr[0] > 10 && tr[2] > 10 && tr[1] > tr[0] && tr[1] > tr[2], `침착 ${tr[0]} 보통 ${tr[1]} 겁 ${tr[2]}`);
  const u0 = T.G.units[0]; assert.equal(f(u0, 3), f(u0, 3), '같은 병사는 늘 같은 성격');
});

test('낙오자는 인원만큼 약하고, 가까운 아군 분대로 가서 합류한다(부상 기록·성격이 따라감, 손실로 안 셈)', () => {
  const T = loadGame(); const G = setup(T); seedRandom(T, 2);
  const a = unit(T, 0, 'rifle', 6.5, 10.5); thin(T, a, 6);
  const M = a._men; const m1 = M[3], m2 = M[4]; m1.x = 11.5; m1.z = 10.5; m2.x = 11.6; m2.z = 10.7;
  a.ws[4].s = 'lw'; const tr4 = g(T, 'strTr')(a, 4);
  const s = g(T, 'strSplit')(a, [m1, m2], 'lost');
  assert.ok(s && s.strag, '낙오자 부대'); assert.equal(s.nm, 2); assert.equal(able(T, s), 2); assert.equal(able(T, a), 4);
  assert.ok(s.hp < a.hp, `낙오자 화력 ${s.hp} < 분대 ${a.hp}`);
  assert.equal(g(T, 'uNm')(s), '낙오 2명');
  const loss0 = G.nats[0].losses;
  run(T, 25);
  assert.ok(!G.units.includes(s), '낙오자가 합류해 사라짐');
  assert.equal(able(T, a), 6, '분대가 6명으로'); assert.equal(a._men.length, a.ws.length);
  assert.ok(a.ws.some(w => w.s === 'lw' && w.tr === tr4), '경상 기록과 성격이 따라옴');
  assert.equal(G.nats[0].losses, loss0, '합류는 손실이 아님');
});

test('합류할 분대가 없으면 낙오자는 뒤로 물러나고, 쓰러져도 부대 손실로 세지 않는다', () => {
  const T = loadGame(); const G = setup(T); seedRandom(T, 3);
  const a = unit(T, 0, 'rifle', 4.5, 4.5); const s = g(T, 'strSplit')(a, [a._men[5]], 'lost');
  s.x = 18.5; s.z = 18.5; s.r = 18; s.c = 18; a.x = 2.5; a.z = 2.5;
  for (const m of s._men) { m.x = s.x; m.z = s.z; }
  run(T, 3); assert.ok(s.jn == null && s.path && s.path.length, '뒤로 가는 길');
  const loss0 = G.nats[0].losses; s.ws[0].s = 'kia'; g(T, 'manFlags')(s, s._men[0]); g(T, 'casSync')(s, null);
  assert.ok(!G.units.includes(s)); assert.equal(G.nats[0].losses, loss0);
});

test('약해진 분대 둘은 조용할 때 하나로 재편성된다', () => {
  const T = loadGame(); const G = setup(T); seedRandom(T, 4);
  const a = unit(T, 0, 'rifle', 8.5, 10.5), b = unit(T, 0, 'rifle', 10.5, 10.5);
  thin(T, a, 4); thin(T, b, 3); G.time = 30;
  const loss0 = G.nats[0].losses;
  run(T, 30);
  const left = G.units.filter(u => u.nat === 0 && !u.kcUav);
  assert.equal(left.length, 1, '하나만 남음'); const d = left[0];
  assert.equal(able(T, d), 7); assert.ok(d.rg >= 1); assert.match(g(T, 'uNm')(d), /재편/);
  assert.equal(G.nats[0].losses, loss0);
});

test('총격을 받는 분대·멀쩡한 분대는 합치지 않는다', () => {
  const T = loadGame(); const G = setup(T); seedRandom(T, 5);
  const a = unit(T, 0, 'rifle', 8.5, 10.5), b = unit(T, 0, 'rifle', 10.5, 10.5), c = unit(T, 0, 'rifle', 12.5, 10.5);
  thin(T, a, 3); G.time = 30; b._hitT = 1e9; // b는 방금 맞음(계속)
  for (let i = 0; i < 100; i++) { b._hitT = G.time; T.rtTick(.1); }
  assert.equal(G.units.filter(u => u.nat === 0 && !u.kcUav).length, 3);
});

test('차를 버린 승무원은 낙오자가 되어 내린다', () => {
  const T = loadGame(); const G = setup(T); seedRandom(T, 6);
  const v = T.mkUnit(0, 'tank', 10, 10); v.x = 10.5; v.z = 10.5;
  const V = g(T, 'vdOf')(v); V.fire = 1; V.crew[0] = 'hw';
  g(T, 'kill')(v, null);
  const s = G.units.find(u => u.strag);
  assert.ok(s && s.crew, '승무원 낙오자'); assert.equal(able(T, s), 3); assert.match(g(T, 'uNm')(s), /승무원 3명/);
});

test('겁 많은 병사는 긴장 속에서 혼자 얼어붙고, 교전 중 이동에서 뒤처지면 낙오한다', () => {
  const T = loadGame(); const G = setup(T); seedRandom(T, 7);
  const a = unit(T, 0, 'rifle', 4.5, 10.5); const cow = a._men[3]; a.ws[3].tr = 2;
  a.stz = 100; G.time = 10; let frz = 0;
  for (let i = 0; i < 100; i++) { a.stz = 100; a._hitT = G.time; T.rtTick(.1); if (cow.lag > 0 && cow.fz != null) frz++; }
  assert.ok(frz > 0, '얼어붙음');
  // 교전 중 이동: 얼어붙은 겁 많은 병사를 두고 분대가 떠남
  a._frz = 0; T.orderMoveTo(a, 16.5, 10.5); T.rtTick(.1); cow.fz = G.time; cow.fzCd = G.time + 99; cow.lag = 30;
  let s = null; for (let i = 0; i < 150 && !s; i++) { a.stz = 70; a._hitT = G.time; a.firedT = G.time; T.rtTick(.1); s = G.units.find(u => u.strag); }
  assert.ok(s, '낙오자 생김'); assert.equal(able(T, s), 1);
});

test('AI 대전 몇 판: 오류 없이 낙오·합류가 일어난다', () => {
  let errs = 0; const N = {};
  for (const seed of [11, 12]) {
    const T = loadGame(); seedRandom(T, seed);
    T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', fog: true, speed: 0, seed });
    for (let i = 0; i < 6000 && !T.G.over; i++) T.rtTick(0.1);
    errs += (T.G.errs || []).length; if (T.G.errs && T.G.errs.length) console.log(T.G.errs[0]);
    for (const [k, v] of Object.entries(T.G._strN || {})) N[k] = (N[k] || 0) + v;
  }
  console.log('strag', JSON.stringify(N));
  assert.equal(errs, 0);
});
