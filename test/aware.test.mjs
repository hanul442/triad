// 적 인지 3단계(06zb-aware): 탐지 → 미상 접촉 → 식별 → 추적, 정찰드론 자동 확인, 대전차미사일 표적 식별
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, cfg = {}) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: true, hour: 'day', wx: 'clear', clime: 'temp', ...cfg });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.time = 100;
  for (const n of [0, 1]) { G.nats[n].ctrl = 'human'; G.nats[n].auto = false; }
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump(); return G;
}
const put = (T, u, x, z) => { u.x = x; u.z = z; u.c = Math.floor(x); u.r = Math.floor(z); u.path = []; u._movT = -99; u._opx = x; u._opz = z; };
// 시간을 흘리며 인지 단계를 고친다(부대는 움직이지 않음)
function tick(T, sec) { const G = T.G; const aw = F(T, 'awTick'); for (let i = 0; i < sec * 2; i++) { G.time += .5; T.bump(); aw(); } }

test('보이면 미상 접촉(2단계), 가까워지면 식별(3단계), 식별한 적은 보이는 동안 계속 식별', () => {
  const T = loadGame(); const G = setup(T); const lv = F(T, 'awLv'), idf = F(T, 'identified');
  const a = T.mkUnit(0, 'rifle', 5, 4), e = T.mkUnit(1, 'tank', 5, 16); put(T, a, 4.5, 5.5); put(T, e, 16.5, 5.5); T.bump();
  assert.equal(T.seen(e, 0), true, '12칸 전차는 보인다');
  tick(T, 1);
  assert.equal(lv(e, 0), 2, '보이지만 무슨 차량인지 모른다');
  assert.equal(idf(e, 0), false);
  put(T, e, 10.5, 5.5); tick(T, 1);
  assert.equal(lv(e, 0), 3, '6칸: 식별');
  put(T, e, 16.5, 5.5); tick(T, 1);
  assert.equal(lv(e, 0), 3, '다시 멀어져도 계속 지켜보니 식별된 채');
  assert.equal(F(T, 'awRec')(e, 0).ty, 'tank');
});

test('식별 거리는 관측 장비마다 다르다: 저격조 망원 조준경 > 소총분대 맨눈', () => {
  const T = loadGame(); setup(T); const idR = F(T, 'awIdR');
  const r = T.mkUnit(0, 'rifle', 5, 4), s = T.mkUnit(0, 'sniper', 6, 4), d = T.mkUnit(0, 'drone', 7, 4), e = T.mkUnit(1, 'rifle', 20, 20);
  assert.ok(idR(s, e, 0) > idR(r, e, 0) * 1.5, '저격조는 훨씬 멀리서 식별');
  assert.ok(idR(d, e, 0) > idR(r, e, 0), '정찰드론 카메라도 더 멀리');
  assert.ok(idR(r, e, 7) > idR(r, e, 0), '오래 지켜보면 더 멀리서 식별');
});

test('오래 지켜보면 식별한다: 식별 거리 바로 밖의 적도 6초 넘게 보면 알아본다', () => {
  const T = loadGame(); const G = setup(T); const lv = F(T, 'awLv'), idR = F(T, 'awIdR');
  const a = T.mkUnit(0, 'rifle', 5, 4), e = T.mkUnit(1, 'rifle', 5, 14); put(T, a, 4.5, 5.5);
  const r0 = idR(a, e, 0); put(T, e, 4.5 + r0 + 1, 5.5); T.bump();
  assert.equal(T.seen(e, 0), true);
  tick(T, 2); assert.equal(lv(e, 0), 2, '처음에는 미상');
  tick(T, 6); assert.equal(lv(e, 0), 3, '오래 지켜보면 식별');
});

test('소리만 들은 적은 1단계 탐지: 대강의 자리와 무슨 소리인지만 안다', () => {
  const T = loadGame(); const G = setup(T); const lv = F(T, 'awLv'), rec = F(T, 'awRec'), memFlash = F(T, 'memFlash');
  for (let c = 8; c < 12; c++) for (let r = 0; r < T.N; r++) G.map[r][c] = { t: 'bldg', f: 4, bhp: 99, bmax: 99, owner: null, obj: null, smoke: 0, blk: 1 };
  const a = T.mkUnit(0, 'rifle', 5, 4), e = T.mkUnit(1, 'mg', 5, 20); put(T, a, 4.5, 5.5); put(T, e, 20.5, 5.5); T.bump();
  assert.equal(T.seen(e, 0), false);
  e.firedT = G.time; memFlash(e); tick(T, .5);
  assert.equal(lv(e, 0), 1, '탐지');
  const r = rec(e, 0); assert.equal(r.hk, 'shot', '총성'); assert.ok(Math.hypot(r.x - 20.5, r.z - 5.5) < 3, '대강의 자리');
  tick(T, 16); assert.equal(lv(e, 0), 0, '오래 안 들리면 잊는다');
});

test('추적: 식별한 차량이 시야에서 사라지면 마지막 속도로 예상 자리를 따라가고 세력 기억에 넣는다', () => {
  const T = loadGame(); const G = setup(T); const lv = F(T, 'awLv'), rec = F(T, 'awRec'), pred = F(T, 'awPred'), memOf = F(T, 'memOf');
  const a = T.mkUnit(0, 'rifle', 5, 4), e = T.mkUnit(1, 'hmv', 8, 6); put(T, a, 4.5, 5.5); put(T, e, 8.5, 5.5); T.bump();
  const aw = F(T, 'awTick');
  for (let i = 0; i < 6; i++) { G.time += .5; put(T, e, 8.5, 5.5 + i * .5); e.path = [[8.5, 30]]; T.bump(); aw(); }   // 남쪽으로 초속 1칸
  assert.equal(lv(e, 0), 3);
  const r = rec(e, 0); assert.ok(r.vz > .6, '속도를 잰다');
  // 건물 뒤로 사라짐
  for (let r2 = 7; r2 < T.N; r2++) for (let c = 0; c < T.N; c++) if (r2 >= 9) G.map[r2][c] = { t: 'bldg', f: 4, bhp: 99, bmax: 99, owner: null, obj: null, smoke: 0, blk: 1 };
  put(T, e, 8.5, 14.5); T.bump(); assert.equal(T.seen(e, 0), false);
  G.time += .5; T.bump(); aw(); G.time += .5; T.bump(); aw();
  assert.equal(lv(e, 0), 3, '놓쳤지만 추적 중');
  const p = pred(rec(e, 0), G.time); assert.ok(p[1] > r.z + .5, '예상 자리는 가던 쪽으로');
  const m = memOf(0)[e.id]; assert.equal(m.how, 'track', '세력 기억에 예상 자리');
  tick(T, 16); assert.equal(lv(e, 0), 0, '15초 지나면 추적 끝');
});

test('쉬고 있는 정찰드론은 모르는 접촉을 보러 날아간다', () => {
  const T = loadGame(); const G = setup(T);
  const a = T.mkUnit(0, 'rifle', 5, 4), d = T.mkUnit(0, 'drone', 5, 6), e = T.mkUnit(1, 'tank', 5, 16); put(T, a, 4.5, 5.5); put(T, d, 1.6, 5.5); put(T, e, 17.5, 5.5); T.bump();
  tick(T, 1); assert.equal(F(T, 'awLv')(e, 0), 2);
  tick(T, 4);
  assert.ok(d.path && d.path.length, '드론이 움직인다');
  assert.ok(d._awInv && d._awInv.id === e.id, '그 접촉을 확인하러');
  const end = d.dest; assert.ok(end[0] > 12, '접촉 쪽으로');
});

test('대전차미사일조는 식별 못 한 차량에 쏘지 않는다(교전 전 표적 식별)', () => {
  const T = loadGame(); const G = setup(T); const pick = F(T, 'rtPick');
  const a = T.mkUnit(0, 'atgm', 5, 4), e = T.mkUnit(1, 'hmv', 5, 20); put(T, a, 4.5, 5.5); put(T, e, 24.5, 5.5); T.bump();
  const idf = F(T, 'identified');
  assert.equal(T.seen(e, 0), true, '20칸 차량이 보인다');
  assert.equal(idf(e, 0), false, '아직 식별 못 함');
  assert.equal(pick(a), null, '미사일을 아낀다');
  F(T, 'awOf')(0).set(e.id, { lv: 3, seen: 1, lt: G.time, x: e.x, z: e.z, vx: 0, vz: 0 });   // 다른 부대가 식별해 무전으로 알림
  assert.equal(pick(a), e, '식별되면 쏜다');
});
