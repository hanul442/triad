// 계획 v2 묶음 I: 작전 3단계(준비 → 전투 4막 → 사후 평가), 사전 표적(TRP), 사후 평가 자료
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom, playAI } from './harness.mjs';

const g = (T, n) => T.__get(n) ?? T.__eval(n);
const tick = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(.1); };

test('준비: 판이 열리면 세력마다 사전 표적이 크기만큼, 서로 떨어져, 표적 번호로 잡힌다', () => {
  const T = loadGame(); seedRandom(T, 2);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'm', seed: 21, fog: true, speed: 0 });
  const G = T.G; const L = g(T, 'LOOP');
  assert.equal(G.loop.ph, 'prep');
  for (const n of G.order) {
    const P = G.trp[n]; assert.ok(P.length >= 3 && P.length <= L.trpN.m, `세력 ${n} 표적 ${P.length}`);
    for (let i = 0; i < P.length; i++) { assert.match(P[i].no, /^A[A-D]\d{4}$/); for (let j = i + 1; j < P.length; j++) assert.ok(Math.hypot(P[i].x - P[j].x, P[i].z - P[j].z) >= L.trpGap); }
  }
  assert.notEqual(G.trp[0][0].no.slice(0, 2), G.trp[1][0].no.slice(0, 2), '세력마다 다른 표적 블록');
  T.rtTick(.1);
  assert.equal(G.loop.ph, 'fight', '시계가 흐르면 준비가 끝난다(시험·관전은 바로 전투)');
  assert.equal(g(T, 'loopAct')(0), 1);
  assert.equal((G.errs || []).length, 0);
});

function artyRun(T, onTrp) {
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 'm', seed: 7, fog: false, speed: 0 });
  const G = T.G; G.units = G.units.filter(u => u.nat !== 0); G.shells = [];
  const r = 26, c = 26; G.trp[0] = []; if (onTrp) g(T, 'rptAdd')(0, c + .5, r + .5, 'user');
  G.nats[0].cp = 99; G.nats[0].supT = 0; T.__set('visSet', () => ({ has: () => true }));
  const id0 = 0; assert.ok(T.support(0, 'arty', r, c));
  const S = G.shells.filter(s => s.n === 0 && s.id > id0);
  const spread = S.reduce((a, s) => a + Math.hypot(s.x1 - (c + .5), s.z1 - (r + .5)), 0) / S.length;
  const last = Math.max(...S.map(s => s.t0)) - (G.time || 0);
  return { spread, last, n: S.length, G };
}
test('사전 표적 사격: 조정 없이 효력사 — 탄착이 모이고 일제 사격이 빨리 끝난다', () => {
  let a = 0, b = 0, la = 0, lb = 0;
  for (let k = 0; k < 6; k++) {
    const T1 = loadGame(); seedRandom(T1, 100 + k); const x = artyRun(T1, false);
    const T2 = loadGame(); seedRandom(T2, 100 + k); const y = artyRun(T2, true);
    assert.equal(x.n, y.n); a += x.spread; b += y.spread; la += x.last; lb += y.last;
    assert.ok(y.G.trp[0][0].used === 1, '표적 쓴 횟수');
  }
  assert.ok(b < a * .7, `사전 표적 평균 오차 ${(b / 6).toFixed(2)} < 일반 ${(a / 6).toFixed(2)}`);
  assert.ok(lb < la * .8, `마지막 탄 ${(lb / 6).toFixed(2)}s < ${(la / 6).toFixed(2)}s`);
});

test('사격 후 기록: 표적 밖을 포격하면 그 자리를 표적으로 기록하고, 넘치면 오래된 기록부터 지운다', () => {
  const T = loadGame(); seedRandom(T, 3);
  const { G } = artyRun(T, false);
  const P = G.trp[0]; assert.equal(P.length, 1); assert.equal(P[0].src, 'rat');
  const add = g(T, 'rptAdd'); const cap = g(T, 'rptCap')(); const L = g(T, 'LOOP');
  for (let i = 0; i < 12; i++) add(0, 5 + i * 3, 5, 'rat');
  assert.ok(P.length <= cap + L.ratX, '최대 개수');
  const u = add(0, 40, 40, 'user'); for (let i = 0; i < 12; i++) add(0, 5 + i * 3, 12, 'rat');
  assert.ok(P.includes(u), '사람이 찍은 표적은 남는다');
});

test('전투 4막: 접촉 → 2막, 거점 차지 → 4막 + 강화·재편성(탄약 나눠 맞추기), 90초 뒤 다시 2막', () => {
  const T = loadGame(); seedRandom(T, 4);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 5, fog: false, speed: 0 });
  const G = T.G; G.units = []; T.rtTick(.1);
  const set = g(T, 'loopSet'), act = g(T, 'loopAct');
  const o = G.objs[1]; for (const q of G.objs) G.map[q.r][q.c].owner = null;
  // 거점에서 먼 길에서 접촉
  const a = T.mkUnit(0, 'rifle', 2, 2); a.x = 2.5; a.z = 2.5; a.cd = 99;
  const b = T.mkUnit(0, 'rifle', 2, 3); b.x = 3.5; b.z = 2.5; b.cd = 99;
  const e = T.mkUnit(1, 'rifle', 2, 7); e.x = 7.5; e.z = 2.5; e.cd = 99;
  tick(T, 1.2);
  assert.equal(act(0), 2, `접촉 뒤 2막 (지금 ${act(0)})`);
  // 두 분대를 거점으로 옮겨 차지하게 한다(탄약은 한쪽만 바닥)
  a.x = o.c + .5; a.z = o.r + .5; b.x = o.c + 1.1; b.z = o.r + .5; a.path = []; b.path = [];
  a.am = 1; b.am = g(T, 'amMax')(b);
  let k = 0; while (act(0) !== 4 && k++ < 300) T.rtTick(.1);
  assert.equal(act(0), 4, '거점 차지 → 4막');
  assert.ok((G.cons || []).some(r => r.n === 0 && r.obj === o), '강화·재편성 보고');
  assert.ok(Math.abs(g(T, 'amFrac')(a) - g(T, 'amFrac')(b)) < .05, '탄약을 나눠 맞춘다');
  void set; G.units = G.units.filter(u => u !== e);
  tick(T, 92); assert.equal(act(0), 2, '다음 목표 → 2막');
  assert.ok(G.loop.hist.some(h => h.n === 0 && h.a === 4 && h.why === '거점 확보'));
  assert.equal((G.errs || []).length, 0, (G.errs || [])[0]);
});

test('사후 평가: AI 한 판 뒤 기록에 성적표·4막·보고 vs 실제가 붙는다', async () => {
  const T = loadGame(); seedRandom(T, 9);
  await playAI(T, { size: 's', seed: 33 });
  const G = T.G; assert.ok(G.over);
  T.__eval('if(!G.chron.end)chronEnd()');
  const rec = T.__eval('chronRecord()'); const A = rec.aar;
  assert.ok(A && A.nat && A.nat[0] && A.nat[1]);
  for (const n of [0, 1]) { const x = A.nat[n]; assert.equal(x.dInf.length, 5); assert.ok(Array.isArray(x.trp)); assert.ok(x.logi >= x.logiLost); }
  assert.ok(A.hist.length >= 1 && A.hist[0].why === '작전 개시');
  const P = rec.fr.filter(f => f.p != null); assert.ok(P.length > 3, '보고 vs 실제 장면');
  for (const f of P) { let i = 0; while (i < f.p.length) { const k = f.p[i]; assert.ok('S123'.includes(k)); i += k === 'S' ? 5 : 9; } assert.equal(i, f.p.length); }
  assert.ok(A.know == null || (A.know >= 0 && A.know <= 100));
  assert.ok(JSON.stringify(rec).length < 2e6);
  assert.equal((G.errs || []).length, 0, (G.errs || [])[0]);
});

test('설명서·업데이트 로그에 작전 3단계가 실린다', () => {
  const T = loadGame();
  const h = T.__eval('manualHtml()');
  assert.ok(h.includes('작전 3단계'));
  assert.ok(h.includes('사전 표적'));
  assert.ok(T.__eval('updatesHtml()').includes('준비하고, 싸우고, 돌아보아요'));
});
