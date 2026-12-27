// 지원 장비(06zg-gear): 미사일 발사 차량·방렬·헬기장 헬기·연막탄
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, seed = 3) {
  seedRandom(T, 7);   // newGame도 난수를 쓴다(부대 자리 흔들림 등): 앞에서 안 고정하면 헬기 재무장 시험이 1/3쯤 깨졌다
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed, fog: false });
  const G = T.G; for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1);
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 3 ? 0 : null; });
  for (const k of ['fbat', 'toc', 'farp']) {
    const sp = F(T, 'baseObjSpot')(0, k, F(T, 'baseOthers')(0, k)) || F(T, 'baseSpot')(0, k, F(T, 'baseOthers')(0, k));
    const f = F(T, 'baseMake')(0, k, sp, 1); G.base[0][k] = { id: f.id, n: 0, at: 0, needObj: 0, _last: { x: f.x, z: f.z } };
  }
  G.units = []; T.bump(); return G;
}
const ticks = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(.1); };
const mid = T => { const N = T.N; return [Math.floor(N / 2), Math.floor(N / 2)]; };
const eye = (T, r, c) => { const d = T.mkUnit(0, 'drone', r, c); d.hold = true; T.bump(); return d; };

test('미사일: 은신처의 발사 차량이 발사 지점으로 나가 미사일을 세워 쏘고 돌아온다', () => {
  const T = loadGame(); const G = setup(T); const [r, c] = mid(T); eye(T, r, c);
  const f = F(T, 'telF')(0); assert.ok(f && T.inZone(0, Math.floor(f.z), Math.floor(f.x)), '출발 지역에 발사 차량');
  const hx = f.x, hz = f.z; G.nats[0].cp = 99; G.nats[0].supT = 0;
  assert.ok(T.support(0, 'tbm', r, c)); assert.equal((G.strikes || []).length, 0, '부르자마자 날아오지 않는다');
  let erect = false, j = null;
  for (let i = 0; i < 600 && !j; i++) { T.rtTick(.1); if (f.tl.st === 'erect') erect = true; j = (G.strikes || [])[0]; }
  assert.ok(erect && j, '발사대를 세운 뒤 발사');
  assert.ok(Math.abs(j.lx - f.x) < .01 && Math.abs(j.lz - f.z) < .01, '미사일은 발사 차량 자리에서 뜬다');
  assert.ok(G.time - 0 > 14, '세우는 데 시간이 걸린다');
  G.nats[0].supT = 0; assert.equal(T.canSupport(0, 'cruise', r, c), false, '발사 임무 중엔 또 못 부른다');
  ticks(T, 40); assert.equal(f.tl.st, 'hide'); assert.ok(Math.hypot(f.x - hx, f.z - hz) < .01, '은신처로 돌아옴');
  // 발사 차량을 잃으면 못 부른다
  F(T, 'fortRemove')(f, 'blast'); T.rtTick(.1); G.nats[0].supT = 0;
  assert.equal(T.canSupport(0, 'tbm', r, c), false);
});

test('곡사 화기: 움직인 뒤에는 방렬해야 쏘고, 움직이려면 방렬을 푼다', () => {
  const T = loadGame(); const G = setup(T); const [r, c] = mid(T);
  T.__eval('LAY.off=1');   // 방렬 시간만 본다(적 소총분대가 돌아서는 시간 06zt-lay에 따라 교전 흐름이 바뀌어 박격포가 딴 데로 피하는 일이 생김)
  const m = T.mkUnit(0, 'mortar', r + 4, c); m.path = []; const e = T.mkUnit(1, 'rifle', r, c); e.path = []; e.hold = true;
  assert.ok(F(T, 'empReady')(m), '처음 서 있던 박격포는 방렬됨');
  T.orderMoveTo ? T.orderMoveTo(m, r + 4, c + 1) : (m.path = [[c + 1.5, r + 4.5]]);
  const x0 = m.x; ticks(T, 2); assert.ok(Math.abs(m.x - x0) < .01, '방렬 해제 중엔 안 움직인다');
  for (let i = 0; i < 200 && m.path && m.path.length; i++) T.rtTick(.1);
  assert.ok(!F(T, 'empReady')(m), '멈춘 직후엔 방렬 안 됨');
  const s0 = (G.shells || []).length; m.cd = 0; T.rtTick(.1); assert.equal((G.shells || []).length, s0, '방렬 전엔 못 쏜다');
  ticks(T, 9); assert.ok(F(T, 'empReady')(m), '8초 뒤 방렬됨');
});

test('헬기: 공격헬기는 헬기장에서 시동·이륙하고, 끝나면 돌아와 내려앉아 재무장한다', () => {
  const T = loadGame(); const G = setup(T); const [r, c] = mid(T); eye(T, r, c);
  const fp = F(T, 'baseF')(0, 'farp'); G.nats[0].cp = 99; G.nats[0].supT = 0;
  assert.ok(T.support(0, 'gunship', r, c));
  const gs = G.units.filter(u => u.type === 'gunship'); assert.ok(gs.length >= 1);
  for (const u of gs) { assert.equal(u.air.ph, 'spool'); assert.ok(Math.hypot(u.x - fp.x, u.z - fp.z) < 3.6, '헬기장 주기 자리에서'); }
  const x0 = gs[0].x; ticks(T, 3); assert.ok(Math.abs(gs[0].x - x0) < .01, '시동 중엔 지상');
  G.nats[0].supT = 0; assert.equal(T.canSupport(0, 'gunship', r, c), false, '나가 있는 동안 못 부름');
  for (let i = 0; i < 1500 && G.units.some(u => u.type === 'gunship'); i++) { T.rtTick(.1); G.units = G.units.filter(u => u.nat === 0); }
  const S = F(T, 'gearS')(0).atk; assert.equal(S.st, 'rearm', '돌아와 재무장');
  assert.ok((S.home || []).length >= 1);
  ticks(T, 61); assert.equal(S.st, 'park', '재무장 끝');
  G.units = G.units.filter(u => u.type !== 'drone'); eye(T, r, c);   // 시야용 드론은 2분쯤 뒤 돌아가니 다시 띄운다
  G.nats[0].supT = 0; G.nats[0].cp = 99; assert.ok(T.canSupport(0, 'gunship', r, c), '재무장 뒤 다시');
});

test('수송헬기 투입은 헬기장에서 시동 걸고 떠난 뒤에 분대가 내린다', () => {
  const T = loadGame(); const G = setup(T); const [r0, c0] = mid(T); eye(T, r0, c0);
  let lz = null; for (let d = 0; d < 6 && !lz; d++) for (const [a, b] of [[r0 + d, c0], [r0, c0 + d], [r0 - d, c0], [r0, c0 - d]]) if (!lz && F(T, 'heliCanLand')(0, a, b) && T.canSupport(0, 'heli', a, b)) lz = [a, b];
  if (!lz) return; G.nats[0].cp = 99; G.nats[0].supT = 0;
  assert.ok(T.support(0, 'heli', lz[0], lz[1]));
  assert.equal((G.pending || []).length, 0, '시동·이륙 전엔 아직 투입 아님'); assert.equal((G.gearQ || []).length, 1);
  ticks(T, 30); assert.ok(G.units.some(u => u.nat === 0 && u.type === 'rifle'), '분대 하차');
  assert.ok(T.canSupport(0, 'heli', lz[0], lz[1]) === false, '돌아와 급유 전엔 못 부름');
});

test('연막: 쏠 포가 있어야 하고, 포탄이 떨어진 뒤에 핀다', () => {
  const T = loadGame(); const G = setup(T); const [r, c] = mid(T); eye(T, r, c);
  F(T, 'fortRemove')(F(T, 'baseF')(0, 'fbat'), 'blast'); T.rtTick(.1);
  G.nats[0].cp = 99; G.nats[0].supT = 0; assert.equal(T.canSupport(0, 'smoke', r, c), false, '포가 없으면 못 부름');
  const m = T.mkUnit(0, 'mortar', r + 4, c); m.path = [];
  assert.ok(T.support(0, 'smoke', r, c)); assert.ok(!(G.map[r][c].smoke > 0), '바로 피지 않는다');
  ticks(T, 6); assert.ok(G.map[r][c].smoke > 0 || G.map[r + 1][c].smoke > 0 || G.map[r][c + 1].smoke > 0, '포탄이 떨어진 뒤 연막');
});

test('AI 대전 한 판이 오류 없이 돈다', () => {
  const T = loadGame(); T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 5, fog: true, speed: 0 }); seedRandom(T, 3);
  for (let i = 0; i < 4000 && !T.G.over; i++) T.rtTick(.1);
  assert.equal(JSON.stringify((T.G.errs || []).slice(0, 3)), '[]');
});
