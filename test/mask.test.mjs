// 곡사 화기 차폐(06zr-mask)와 헬기장 셋(06zg-gear)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, seed = 3) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed, fog: false });
  const G = T.G; for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1); G.units = []; T.bump(); return G;
}
const ticks = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(.1); };
// 바로 동쪽에 높은 건물이 붙은 빈 땅, 그 너머 D칸(자주포 최소 사거리 + 1)에 빈 땅
function maskedSpot(T, type) {
  const G = T.G, N = T.N, D = F(T, 'UT')[type].rng[0] + 1;
  for (let r = 3; r < N - 3; r++) for (let c = 2; c < N - D - 2; c++) {
    const a = G.map[r][c], b = G.map[r][c + 1], e = G.map[r][c + D];
    if (a.t === 'bldg' || a.t === 'water' || b.t !== 'bldg' || F(T, 'bldgH')(b) < 4 || e.t === 'bldg' || e.t === 'water') continue;
    if (!F(T, 'maskHit')(type, c + .5, r + .5, .8, c + D + .5, r + .5)) continue;
    return [r, c, D];
  }
  return null;
}

test('차폐: 포구 앞 높은 건물 너머 표적은 못 쏘고, 트인 곳으로 옮겨 방렬한 뒤 쏜다', () => {
  const T = loadGame(); const G = setup(T, 3); const sp = maskedSpot(T, 'spg'); assert.ok(sp, '시험 자리');
  const [r, c, D] = sp; const g = T.mkUnit(0, 'spg', r, c); g.path = []; g.man = 0; /* 사람이 놓은 자리(자동 임무가 따로 옮기지 않게) */ const e = T.mkUnit(1, 'rifle', r, c + D); e.path = []; e.hold = true;
  const ex = e.x, ez = e.z; T.bump();
  assert.equal(F(T, 'canHit')(g, e), false, '건물에 막혀 못 쏜다');
  assert.equal(F(T, 'MASK')._c(g, e), true, '차폐만 아니면 쏠 수 있는 거리·관측');
  let moved = false, fired = false; const s0 = (G.shells || []).length;
  for (let i = 0; i < 900 && !fired; i++) {
    T.rtTick(.1); G.units = G.units.filter(u => u === g || u === e); e.hp = Math.max(e.hp, 1); e.x = ex; e.z = ez; e.path = []; /* 표적은 제자리 */
    if (g._mskTo) moved = true; if ((G.shells || []).length > s0 || g.firedT > 0) fired = true;
  }
  assert.ok(moved, '트인 곳으로 진지 이동');
  assert.ok(Math.hypot(g.x - (c + .5), g.z - (r + .5)) >= .9, '자리를 옮겼다');
  assert.ok(fired, '옮긴 뒤 쏜다');
});

test('차폐: 박격포는 고각이라 낮은 건물 곁에서는 그대로 쏜다', () => {
  const T = loadGame(); setup(T); const F2 = F(T, 'maskHit');
  // 2층 건물(약 0.64칸) 1칸 앞: 박격포 고각(≈70°)은 넘고, 자주포 저각(≈25°)은 못 넘는다
  const tn = a => Math.tan(a * Math.PI / 180);
  assert.ok(.64 < 1 * tn(F(T, 'maskAng')('mortar', 5) - 2));
  assert.ok(.64 > 1 * tn(F(T, 'maskAng')('spg', 5) - 2));
  assert.equal(typeof F2, 'function');
});

test('헬기장: 헬기 셋이 패드 셋에 따로 서고, 같은 방향으로 내려앉는다', () => {
  const T = loadGame(); const G = setup(T);
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 3 ? 0 : null; });
  const sp = F(T, 'baseObjSpot')(0, 'farp', F(T, 'baseOthers')(0, 'farp')) || F(T, 'baseSpot')(0, 'farp', F(T, 'baseOthers')(0, 'farp'));
  const fp = F(T, 'baseMake')(0, 'farp', sp, 1); G.base[0].farp = { id: fp.id, n: 0, at: 0, needObj: 0, _last: { x: fp.x, z: fp.z } };
  const sl = F(T, 'farpSlots')(fp); assert.equal(sl.length, 5, '공격헬기 3 + 의무후송 1 + 보급 1');
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) assert.ok(Math.hypot(sl[i][0] - sl[j][0], sl[i][1] - sl[j][1]) >= 1.3, '패드끼리 떨어져 있다');
  for (const [x, z] of sl) { const t = G.map[Math.floor(z)][Math.floor(x)].t; assert.ok(t !== 'bldg' && t !== 'water', '패드는 빈 땅'); }
  const N = T.N, r = N >> 1, c = N >> 1; const d = T.mkUnit(0, 'drone', r, c); d.hold = true; T.bump();
  G.nats[0].cp = 99; G.nats[0].supT = 0; assert.ok(T.support(0, 'gunship', r, c));
  const hd = F(T, 'padHd')(fp); const gs = G.units.filter(u => u.type === 'gunship');
  for (const u of gs) assert.ok(Math.abs(u.hd - hd) < .01, '시동 걸 때 주기 방향 그대로');
  assert.ok(Math.hypot(gs[0].x - gs[1].x, gs[0].z - gs[1].z) > 1.2, '두 대가 다른 패드');
  const landHd = {};
  for (let i = 0; i < 2000 && G.units.some(u => u.type === 'gunship'); i++) {
    T.rtTick(.1); G.units = G.units.filter(u => u.nat === 0);
    for (const u of G.units) if (u.type === 'gunship' && u.air.ph === 'land') { landHd[u.id] = landHd[u.id] || []; landHd[u.id].push([u.hd, u.x, u.z]); }
  }
  const S = F(T, 'gearS')(0).atk; assert.ok((S.home || []).length >= 1, '돌아왔다');
  for (const id of S.home) {
    const L = landHd[id]; assert.ok(L && L.length, '내려앉는 단계가 있다');
    for (const [h, x, z] of L) { let dd = h - hd; while (dd > 180) dd -= 360; while (dd < -180) dd += 360; assert.ok(Math.abs(dd) < 1.5, '내려앉는 동안 헬기장 방향'); }
    const k = S.slot[id]; const [x, z] = [L[L.length - 1][1], L[L.length - 1][2]]; assert.ok(Math.hypot(x - sl[k][0], z - sl[k][1]) < .15, '자기 패드에');
  }
});
