// 거점 헬기장 쓰기(06zt-ohp): 공격헬기 재무장·수송헬기 이착륙·헬기 증원·빼앗기면 잃음
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, { farp = true, own = true, more = true } = {}) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 'm', seed: 3, fog: false, layout: 'forest' });
  const G = T.G; for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1);
  const pi = G.objs.findIndex(o => F(T, 'ohpIs')(o)); assert.ok(pi >= 0, '숲 지도에 헬기장 거점');
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = (own && i === pi) || (more && i < 2) ? 0 : null; });
  if (farp) for (const k of ['fbat', 'toc', 'farp']) { const sp = k !== 'farp' && F(T, 'baseObjSpot')(0, k, F(T, 'baseOthers')(0, k)) || F(T, 'baseSpot')(0, k, F(T, 'baseOthers')(0, k)); const f = F(T, 'baseMake')(0, k, sp, 1); G.base[0][k] = { id: f.id, n: 0, at: 0, needObj: 0, _last: { x: f.x, z: f.z } }; }
  G.units = []; T.bump(); T.rtTick(.1);
  G.nats[0].cp = 99; G.nats[0].supT = 0;
  return { G, pi, g: F(T, 'ohpGeo')(pi) };
}
const eye = (T, r, c) => { const d = T.mkUnit(0, 'drone', r, c); d.hold = true; T.bump(); return d; };

test('공격헬기: 표적에 가까운 거점 헬기장에서 뜨고, 돌아와 거기서 재무장한다(보급 트럭 없으면 느림)', () => {
  const T = loadGame(); const { G, pi, g } = setup(T);
  const fp = F(T, 'baseF')(0, 'farp'); assert.ok(Math.hypot(fp.x - g.x, fp.z - g.z) > 8, 'FARP와 거점 헬기장은 멀다');
  const r = Math.floor(g.z) + 2, c = Math.floor(g.x) + 3; eye(T, r, c);
  assert.ok(T.support(0, 'gunship', r, c));
  const gs = G.units.filter(u => u.type === 'gunship'); assert.ok(gs.length >= 1);
  for (const u of gs) { assert.equal(u.air.ohp, pi); assert.ok(Math.hypot(u.x - g.x, u.z - g.z) < 3, '거점 패드에서 시동'); }
  for (let i = 0; i < 2500 && G.units.some(u => u.type === 'gunship'); i++) { T.rtTick(.1); G.units = G.units.filter(u => u.nat === 0); }
  const S = F(T, 'gearS')(0).atk; assert.equal(S.st, 'rearm');
  assert.ok(Object.values(S.at).every(a => a.i === pi), '거점 패드에 세워 둠');
  assert.ok(S.t - G.time > F(T, 'GEAR').heli.gsRearm * 1.3, '보급 트럭이 없으면 재무장이 오래 걸린다');
  // 다음 출격도 거기서
  for (let i = 0; i < 1200 && S.st !== 'park'; i++) T.rtTick(.1);
  G.nats[0].supT = 0; assert.ok(T.support(0, 'gunship', r, c));
  for (const u of G.units.filter(u => u.type === 'gunship')) assert.ok(Math.hypot(u.x - g.x, u.z - g.z) < 3);
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('FARP가 없어도 거점 헬기장이 있으면 헬기 지원을 부를 수 있다', () => {
  const T = loadGame(); const { G, pi, g } = setup(T, { farp: false, more: false });
  assert.equal(G.base[0].farp.id, null, '아직 FARP 없음');
  const r = Math.floor(g.z) - 4, c = Math.floor(g.x) + 4; eye(T, r, c);
  assert.equal(T.canSupport(0, 'gunship', r, c), true);
  const o = G.objs[pi]; G.map[o.r][o.c].owner = null; G.nats[0].supT = 0;
  assert.equal(T.canSupport(0, 'gunship', r, c), false, '헬기장 거점을 잃으면 못 부름');
  G.map[o.r][o.c].owner = 0;
  const e = T.mkUnit(1, 'rifle', Math.floor(g.z), Math.floor(g.x) + 2); e.hold = true; T.bump();
  assert.equal(T.canSupport(0, 'gunship', r, c), false, '패드 곁에 적이 있으면 못 씀');
});

test('헬기 증원: 거점 헬기장 둘레에 보병을 내리고, 수송헬기가 바쁘면 못 한다', () => {
  const T = loadGame(); const { G, pi } = setup(T);
  const all = T.deploySpots(0, 'rifle'); G._ohpNo = 1; const base = T.deploySpots(0, 'rifle'); G._ohpNo = 0;
  const lz = all.filter(k => !base.includes(k)); assert.ok(lz.length > 0, '헬기장 둘레 착륙 칸');
  assert.equal(T.deploySpots(0, 'tank').filter(k => !base.includes(k) && lz.includes(k)).length, 0, '전차는 못 실음');
  const r = F(T, 'kr')(lz[0]), c = F(T, 'kc')(lz[0]);
  const u = T.buy(0, 'rifle', r, c); assert.ok(u);
  assert.ok(!G.units.includes(u), '헬기에 타고 오는 중');
  assert.equal(F(T, 'gearS')(0).trn.st, 'out', '수송헬기가 실어 나름');
  const busy = T.deploySpots(0, 'rifle').filter(k => !base.includes(k)); assert.equal(busy.length, 0, '수송헬기가 나가 있으면 헬기 증원 칸 없음');
  let t = null; for (let i = 0; i < 600 && t == null; i++) { T.rtTick(.1); if (G.units.includes(u)) t = G.time; }
  assert.ok(t != null && t > 8, '시동·비행 뒤에 내린다');
  assert.equal(u.r, r); assert.equal(u.c, c);
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('헬기 증원: 오는 길에 수송헬기가 격추되면 분대도 잃는다', () => {
  const T = loadGame(); const { G } = setup(T);
  const all = T.deploySpots(0, 'rifle'); G._ohpNo = 1; const base = T.deploySpots(0, 'rifle'); G._ohpNo = 0;
  const k = all.find(k => !base.includes(k)); const u = T.buy(0, 'rifle', F(T, 'kr')(k), F(T, 'kc')(k));
  let h = null; for (let i = 0; i < 300 && !h; i++) { T.rtTick(.1); h = (G.trh || []).find(x => x.n === 0); }
  assert.ok(h); const L0 = G.nats[0].losses || 0; F(T, 'trhGone')(h, 'down', null);
  for (let i = 0; i < 100; i++) T.rtTick(.1);
  assert.ok(!G.units.includes(u)); assert.equal((G.ohpL || []).length, 0); assert.ok((G.nats[0].losses || 0) > L0);
});

test('헬기가 서 있는 거점 헬기장을 빼앗기면 그 헬기를 잃는다', () => {
  const T = loadGame(); const { G, pi, g } = setup(T);
  const r = Math.floor(g.z) + 2, c = Math.floor(g.x) + 3; eye(T, r, c);
  assert.ok(T.support(0, 'gunship', r, c));
  for (let i = 0; i < 2500 && G.units.some(u => u.type === 'gunship'); i++) { T.rtTick(.1); G.units = G.units.filter(u => u.nat === 0); }
  const S = F(T, 'gearS')(0).atk; assert.ok(Object.keys(S.at).length > 0);
  const o = G.objs[pi]; G.map[o.r][o.c].owner = 1; T.rtTick(.1);
  assert.equal(S.st, 'lost'); assert.equal(Object.keys(S.at).length, 0);
});

test('AI는 헬기장 거점을 더 노린다', () => {
  const T = loadGame(); const { G, pi } = setup(T, { own: false });
  const o = G.objs[pi]; const u = T.mkUnit(1, 'rifle', o.r, o.c + 1);
  const ps = F(T, 'aiPosScore'); const on = ps(u, o.r, o.c, [o.r, o.c], [], 1);
  F(T, 'OHP').off = 1; const off = ps(u, o.r, o.c, [o.r, o.c], [], 1); F(T, 'OHP').off = 0;
  assert.ok(on > off);
});
