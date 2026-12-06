// 계획 v2 묶음 H: 탄 구경별 제압·정면 엄폐 감소·병사 스트레스 반응·소대 한계점(06c8-supp)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, ai) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[0].cp = 0; G.nats[1].cp = 0; G.nats[0].auto = false; G.nats[1].auto = false; if (ai) G.nats[0].ctrl = 'ai';
  T.bump(); seedRandom(T, 7); return G;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; return u; };

test('12.7mm 연사는 표적 곁(1.2칸) 분대까지 누르고, 5.56mm 소총은 곁 분대를 누르지 않는다', () => {
  const T = loadGame(); const G = setup(T);
  const d = put(T, 1, 'rifle', 10.5, 10.5), nb = put(T, 1, 'rifle', 10.5, 11.7);
  const hmv = put(T, 0, 'hmv', 4.5, 10.5), rif = put(T, 0, 'rifle', 4.5, 8.5); T.bump(); G.time = 5;
  const shot = F(T, 'suphShot');
  rif.lastShot = { t: 5, hits: 0, k: 4, cov: 0, tgt: d.id }; nb.supp = 0; shot(rif, d);
  assert.equal(nb.supp || 0, 0, '소총은 곁 분대를 누르지 않음');
  hmv.lastShot = { t: 5, hits: 0, k: 4, cov: 0, tgt: d.id }; d.supp = 0; shot(hmv, d);
  assert.ok(nb.supp > .1, `12.7mm는 곁 분대도 누름 (${nb.supp})`);
  assert.ok(d.supp >= .3, `표적 분대는 더 크게 (${d.supp})`);
});

test('정면 엄폐 쪽 소총 사격은 덜 맞고, 측면·근접·폭발물은 그대로다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 5.5, 10.5), d = put(T, 1, 'rifle', 10.5, 10.5), tk = put(T, 0, 'tank', 5.5, 12.5); T.bump(); G.time = 5;
  const realCov = T.__get('coverOf'); let cov = .6;
  T.__set('coverOf', () => ({ cov, kind: 'wall' }));
  const S = F(T, 'SUPH'); const hp = F(T, 'hitP');
  S.off = 1; const off = hp(a, d).p; const offT = hp(tk, d).p;
  S.off = 0; const on = hp(a, d).p; const onT = hp(tk, d).p;
  assert.ok(on < off * .7, `정면 엄폐면 명중이 크게 준다 (${off.toFixed(3)} → ${on.toFixed(3)})`);
  assert.ok(Math.abs(onT - offT) < 1e-9, '전차 고폭탄은 그대로');
  cov = .05; S.off = 1; const fo = hp(a, d).p; S.off = 0; const fn = hp(a, d).p;
  assert.ok(Math.abs(fo - fn) < 1e-9, '측면(엄폐 작음)은 그대로');
  cov = .6; a.x = 9.8; S.off = 1; const co = hp(a, d).p; S.off = 0; const cn = hp(a, d).p;
  assert.ok(Math.abs(co - cn) < 1e-9, '10m 안 근접 돌격은 그대로');
  a.x = 5.5; a.supp = 2; const sp = hp(a, d).p; assert.ok(sp < on * .8, '제압당한 사수는 덜 맞힌다');
  T.__set('coverOf', realCov);
});

test('긴 긴장 속 병사는 스트레스 반응으로 쏘지 못하고, 조용해지면 쉬고 돌아온다', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 10.5, 10.5); T.bump(); G.time = 1; F(T, 'menInit')(u); F(T, 'casSync')(u, null);
  const step = F(T, 'suphCsr');
  // 계속 총격 속: 긴장 95
  for (let i = 0; i < 200; i++) { G.time += .5; u._hitT = G.time; u.supp = 1; u.stz = 95; for (const m of u._men) m.sz = 95; step(u, .5); }
  const n = u._csrN; assert.ok(n >= 1, `스트레스 반응 병사 생김 (${n})`);
  assert.ok(!u._men[0].csr, '분대장은 쓰러지지 않는 한 지휘를 계속한다');
  const hp = F(T, 'hitP'); const d = put(T, 1, 'rifle', 14.5, 10.5); T.bump();
  const p1 = hp(u, d).p; const c0 = u._csrN; u._csrN = 0; const p0 = hp(u, d).p; u._csrN = c0;
  assert.ok(p1 < p0, '분대 화력이 준다');
  // 조용해짐: 쉬면 돌아온다
  u.supp = 0; for (let i = 0; i < 120; i++) { G.time += .5; u.stz = 10; for (const m of u._men) m.sz = 10; step(u, .5); }
  assert.equal(u._csrN, 0, '모두 다시 싸운다');
  assert.ok(G.tac.h_rtd >= 1);
});

function platoon(T, G, n) {
  const M = []; for (let i = 0; i < n; i++) { const u = put(T, 0, 'rifle', 6.5, 9.5 + i); F(T, 'menInit')(u); F(T, 'casSync')(u, null); M.push(u); }
  const e = put(T, 1, 'rifle', 14.5, 10.5); T.bump(); G.time = 5;
  F(T, 'memOf')(0)[e.id] = { x: e.x, z: e.z, h: .5, t: G.time, ty: e.type, how: 'see' };
  return { M, e };
}
const hurt = (T, u, k) => { for (let i = 0; i < k; i++) { const j = u.ws.length - 1 - i; u.ws[j].s = 'kia'; } F(T, 'casSync')(u, null); };

test('소대 인원이 적(50~69%)이면 공격을 멈추고 그 자리를 지킨다', () => {
  const T = loadGame(); const G = setup(T, true); const { M } = platoon(T, G, 3);
  F(T, 'tacThink')(0); const p = G.plat.find(q => q.mem.includes(M[0].id)); assert.ok(p); assert.equal(p._cs.lv <= 1, true, '처음엔 녹·황');
  for (const u of M) hurt(T, u, Math.round(u.ws.length * .4));
  G.time += 3; F(T, 'tacThink')(0);
  assert.equal(p._culm, 'hold', `공격 한계점 (${JSON.stringify(p._cs)})`);
  assert.ok(G.tac.h_red >= 1);
});

test('소대 인원이 흑(50% 밑)이면 교대로 철수하고, 떨어지면 재편성한다', () => {
  const T = loadGame(); const G = setup(T, true); const { M } = platoon(T, G, 3);
  F(T, 'tacThink')(0); const p = G.plat.find(q => q.mem.includes(M[0].id));
  for (const u of M) hurt(T, u, Math.round(u.ws.length * .6));
  G.time += 3; F(T, 'tacThink')(0);
  assert.equal(p._culm, 'wd', `철수 (${JSON.stringify(p._cs)})`);
  assert.equal(p.st, 'retreat');
  assert.ok(M.some(u => u.path && u.path.length), '물러나는 길');
  // 적이 사라지고 시간이 지나면 재편성
  G.mem = {}; for (const u of M) u.path = []; G.time += 70; F(T, 'tacThink')(0);
  assert.equal(p._culm, 'reorg');
  G.time += 35; for (const u of M) u._hitT = -99; F(T, 'tacThink')(0);
  assert.ok(p._culm === 'rsv' || p._culm === 'hold' || p._culm == null, `재편성 끝 (${p._culm})`);
});

test('스트레스 반응 병사를 뺀 인원으로 소대 상태를 잰다', () => {
  const T = loadGame(); const G = setup(T, true); const { M } = platoon(T, G, 2);
  const p = { id: 999, nat: 0, mem: M.map(u => u.id), mode: 'attack' };
  const st = F(T, 'suphStat');
  const s0 = st(p, M); M[0]._csrN = 4; M[1]._csrN = 4; const s1 = st(p, M);
  assert.ok(s1.f < s0.f - .3, `${s0.f} → ${s1.f}`);
});

test('거점을 지키는 소대는 흑이어도 명령 없이 물러나지 않는다', () => {
  const T = loadGame(); const G = setup(T, true); const { M } = platoon(T, G, 1);
  F(T, 'tacThink')(0); const p = G.plat.find(q => q.mem.includes(M[0].id)); p.mode = 'defend'; p.obj = [10, 6];
  hurt(T, M[0], Math.round(M[0].ws.length * .7)); G.time += 3; F(T, 'tacThink')(0);
  assert.equal(p._cs.lv, 3); assert.ok(p._culm == null, `물러나지 않음 (${p._culm})`);
});
