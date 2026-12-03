import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const fn = (T, name) => T.__get(name);
const ev = (T, s) => T.__eval(s);
const start = (T, n = 2, size = 'm', seed = 4) => { fn(T, 'specStart')({ n, size, seed }); return T.G; };
// 물·건물이 아닌 빈 땅 칸 하나(가운데 가까이)
const openTile = (T, r0, c0) => { const G = T.G, N = T.N; for (let d = 0; d < 10; d++) for (let r = r0 - d; r <= r0 + d; r++) for (let c = c0 - d; c <= c0 + d; c++) { if (r < 0 || c < 0 || r >= N || c >= N) continue; const x = G.map[r][c]; if (x.t !== 'bldg' && x.t !== 'water') return [r, c]; } return [r0, c0]; };

test('처음 영역은 자기 가장자리 쪽만이고, 부대가 들어간 땅은 그 세력 땅이 되어 떠난 뒤에도 남는다', () => {
  const T = loadGame(); const G = start(T); const N = T.N;
  G.units = []; G.objs.forEach(o => { G.map[o.r][o.c].owner = null; });
  const F0 = fn(T, 'frCalc')(null);
  assert.ok(F0.share[0] > .15 && F0.share[1] > .15, '양쪽 처음 영역');
  assert.equal(fn(T, 'frOwn')(null, 1.5, N / 2), 0, '서쪽 가장자리는 블루');
  assert.equal(fn(T, 'frOwn')(null, N - 1.5, N / 2), 1, '동쪽 가장자리는 레드');
  const [r, c] = openTile(T, Math.floor(N / 2), Math.floor(N / 2));
  assert.equal(fn(T, 'frOwn')(null, c + .5, r + .5), -1, '가운데는 빈 땅');
  const u = T.mkUnit(0, 'rifle', r, c); G.units.push(u);
  fn(T, 'frCalc')(null);
  assert.equal(fn(T, 'frOwn')(null, c + .5, r + .5), 0, '들어간 땅');
  G.units = [];
  fn(T, 'frCalc')(null);
  assert.equal(fn(T, 'frOwn')(null, c + .5, r + .5), 0, '떠나도 마지막 주인이 쥔다');
  // 레드가 더 세게 들어오면 바뀌고, 비슷하면 교전 지역
  const e = T.mkUnit(1, 'rifle', r, c); G.units.push(e);
  fn(T, 'frCalc')(null);
  assert.equal(fn(T, 'frOwn')(null, c + .5, r + .5), 1);
  const b = T.mkUnit(0, 'rifle', r, c); b.x = e.x; b.z = e.z; G.units.push(b);
  fn(T, 'frCalc')(null);
  assert.equal(fn(T, 'frOwn')(null, c + .5, r + .5), -2, '맞붙은 곳은 교전 지역');
  assert.ok(fn(T, 'frFront')(null).length > 0, '전선 칸이 있다');
});

test('내 영역은 내가 아는 적만 반영한다(안 보이는 적은 실제 영역에만)', () => {
  const T = loadGame(); const G = start(T); const N = T.N;
  G.units = []; G.objs.forEach(o => { G.map[o.r][o.c].owner = null; }); G.fog = true; G.mem = {};
  const [r, c] = openTile(T, Math.floor(N / 2), Math.floor(N / 2));
  const e = T.mkUnit(1, 'rifle', r, c); G.units.push(e);
  fn(T, 'frCalc')(null); fn(T, 'frCalc')(0);
  assert.equal(fn(T, 'frOwn')(null, c + .5, r + .5), 1, '실제');
  assert.equal(fn(T, 'frOwn')(0, c + .5, r + .5), -1, '블루는 모른다');
});

test('16분이 끝나면 승점에 영역 점수를 더해 가린다', () => {
  const T = loadGame(); const G = start(T);
  G.nats[0].vp = 40; G.nats[1].vp = 30;
  const F = fn(T, 'frCalc')(null); const nn = G.nats.length;
  // 레드가 땅을 거의 다 쥔 것으로
  for (let i = 0; i < F.own.length; i++) if (F.own[i] >= 0) F.own[i] = 1;
  F.share = { land: F.share.land, con: 0 }; for (let n = 0; n < nn; n++) F.share[n] = n === 1 ? .9 : 0;
  const s1 = ev(T, 'frScore')(1); assert.equal(s1, Math.round(.9 * G.objs.length * 16));
  G.turn = G.maxR + 1;
  const o = fn(T, 'checkOver')();
  assert.equal(o.win, 1); assert.match(o.why, /승점\+영역 우세/); assert.equal(o.fr[1], s1);
});

test('AI: 적 영역에 고립된 부대는 제 땅 쪽으로 물러나고, 쉬는 박격포는 적 땅에서 나온다', () => {
  const T = loadGame(); const G = start(T); const N = T.N;
  G.units = []; G.objs.forEach(o => { G.map[o.r][o.c].owner = null; }); G.fog = false;
  const [r, c] = openTile(T, Math.floor(N / 2), N - 8);   // 레드 땅 안쪽
  fn(T, 'frCalc')(null); fn(T, 'frCalc')(0);
  // 레드 부대가 둘레를 쥐고 있다
  const foe = T.mkUnit(1, 'rifle', r, Math.min(N - 2, c + 3)); G.units.push(foe);
  const blue = T.mkUnit(0, 'rifle', r, c); G.units.push(blue);
  const [mr, mc] = openTile(T, Math.floor(N / 2) + 3, N - 9);
  const mort = T.mkUnit(0, 'mortar', mr, mc); G.units.push(mort);
  const F = fn(T, 'frCalc')(0); F.own.fill(-1); for (let rr = 0; rr < N; rr++) for (let cc = 0; cc < N; cc++) F.own[rr * N + cc] = cc < N / 2 ? 0 : 1; F.ver++;
  assert.ok(ev(T, 'frDistAt')(0, 0, blue.x, blue.z) >= 3);
  G.time = 100; blue.path = []; mort.path = [];
  ev(T, 'frIso')(0);
  assert.ok(blue.path.length > 0, '고립 부대가 움직인다');
  const end = blue.path[blue.path.length - 1];
  assert.ok((Array.isArray(end) ? end[1] ?? end[0] : end.x) !== undefined);
  assert.ok(blue.dest[0] < blue.x, '서쪽(제 땅)으로');
  ev(T, 'frSupBack')(0);
  assert.ok(mort.path.length > 0 && mort.dest[0] < mort.x, '박격포가 제 땅 쪽으로');
});

test('AI 관전 한 판(영역 켠 채)이 오류 없이 끝까지 간다', () => {
  const T = loadGame(); const G = start(T, 2, 's', 11);
  for (let i = 0; i < 3000 && !G.over; i++) T.rtTick(.1);
  assert.equal((G.errs || []).length, 0, String((G.errs || [])[0]));
  const S = fn(T, 'frShare')(null); assert.ok(S.land > 0);
});
