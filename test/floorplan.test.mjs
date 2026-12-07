// 건물 평면도(칸막이·방문)와 병사 한 명씩 실내 이동 (06zp-plan)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T) {
  seedRandom(T, 7);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.radio = false; G.wx = 'clear'; G.wxLock = true;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump(); return G;
}
const bldg = (G, r, c, f, blk = 1) => { G.map[r][c] = { t: 'bldg', f, bmax: 8 + f * 3, bhp: 8 + f * 3, owner: null, obj: null, smoke: 0, blk }; };
const at = (T, u, r, c, fl) => { u.r = r; u.c = c; u.x = c + .5; u.z = r + .5; if (fl != null) { u.fl = fl; u.flK = T.key(r, c); u.flT = fl; } T.bump(); };
const g = (T, n) => T.__get(n) ?? T.__eval(n);
const area = R => (R[1] - R[0]) * (R[3] - R[2]);
const mid = R => [(R[0] + R[1]) / 2, (R[2] + R[3]) / 2];

test('평면도: 방 수는 roomsOf와 같고, 방들이 외벽 안을 빈틈없이 나누며, 모든 방이 방문으로 이어진다', () => {
  const T = loadGame(); T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'm', seed: 5, fog: false });
  const G = T.G; const fpOf = g(T, 'fpOf'), route = g(T, 'fpRoute'), cross = g(T, 'fpCross'), ro = g(T, 'roomsOf');
  let n = 0;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) {
    if (G.map[r][c].t !== 'bldg') continue; n++;
    const P = fpOf(r, c); assert.equal(P.rooms.length, ro(r, c), `칸 ${r},${c}`);
    const tot = P.rooms.reduce((s, R) => s + area(R), 0); assert.ok(Math.abs(tot - area(P.b)) < 1e-9, '방 넓이 합 = 외벽 안');
    for (const R of P.rooms) {
      const p = route(...mid(P.rooms[0]), ...mid(R)); assert.ok(p, `방이 이어짐 ${r},${c}`);
      let [x, z] = mid(P.rooms[0]); for (const q of [...p, mid(R)]) { assert.ok(!cross(x, z, q[0], q[1]), '길은 벽을 지나지 않는다'); [x, z] = q; }
    }
  }
  assert.ok(n > 200, `건물 칸 ${n}`);
  assert.deepEqual(fpOf(5, 5) && fpOf(5, 5).rooms, fpOf(5, 5) && fpOf(5, 5).rooms, '같은 칸은 같은 모양');
});

test('칸막이는 문으로만 지난다, 같은 건물 옆 칸과는 통로 문으로 이어진다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 2); bldg(G, 5, 6, 2); T.bump();
  const P = g(T, 'fpOf')(5, 5), cross = g(T, 'fpCross');
  const W = P.walls[0]; const gc = (W.g[0][0] + W.g[0][1]) / 2;
  const across = (q, d) => W.a ? [q, W.v - d, q, W.v + d] : [W.v - d, q, W.v + d, q];
  assert.ok(!cross(...across(gc, .03)), '문으로는 지난다');
  const off = gc + .12 <= W.hi - .01 ? gc + .12 : gc - .12; assert.ok(cross(...across(off, .03)), '벽은 못 지난다');
  assert.equal(P.bw.length, 1, '동쪽 옆 칸과 맞닿은 벽 하나');
  const p = g(T, 'fpRoute')(5.3, 5.5, 6.7, 5.5); assert.ok(p && p.length >= 2, '옆 칸으로 가는 길');
});

test('병사들은 칸막이를 지나지 않고 방문으로 돌아 제 자리까지 간다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 2); T.bump(); T.__set('aiThink', () => {});
  const P = g(T, 'fpOf')(5, 5); const cross = g(T, 'fpCross'), roomAt = g(T, 'fpRoomAt');
  const u = T.mkUnit(0, 'rifle', 5, 5); at(T, u, 5, 5, 0); u.hp = 999; T.rtTick(.1);
  const M = u._men; assert.ok(M && M.length > 3);
  // 병사마다 다른 방의 자리를 준다(계획을 묶어 둔다)
  const goal = M.map((m, i) => { const R = P.rooms[(roomAt(P, m.x, m.z) + 1 + i) % P.rooms.length]; return [R[0] + .06 + (R[1] - R[0] - .12) * ((i * .37) % 1), R[2] + .06 + (R[3] - R[2] - .12) * ((i * .61) % 1)]; });
  let bad = 0; const reached = new Set();
  for (let s = 0; s < 300; s++) {
    u._plan = 1; u._planT = G.time; u._planK = T.key(5, 5); M.forEach((m, i) => { m.sp = goal[i]; });
    const prev = M.map(m => [m.x, m.z]); T.rtTick(.1);
    M.forEach((m, i) => { if (cross(prev[i][0], prev[i][1], m.x, m.z)) bad++; if (Math.hypot(m.x - goal[i][0], m.z - goal[i][1]) < .03) reached.add(i); });
  }
  assert.equal(bad, 0, '벽을 지난 걸음');
  assert.ok(reached.size >= M.length - 1, `제 자리 도착 ${reached.size}/${M.length}`);
  assert.ok((G.tac.fp_route || 0) > 0);
});

test('멈춘 분대는 위협 쪽 창가를 방마다 나눠 서고, 다섯 명 이상이면 한 명은 계단을 지킨다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 2); T.bump(); T.__set('aiThink', () => {});
  const u = T.mkUnit(0, 'rifle', 5, 5); at(T, u, 5, 5, 0); u.hp = 999; u._thr = [5.5, 1, 0];   // 북쪽 위협
  T.rtTick(.1); g(T, 'menPlan')(u, u._men);
  const P = g(T, 'fpOf')(5, 5), roomAt = g(T, 'fpRoomAt');
  const L = u._men; const front = L.slice(0, -1).filter(m => Math.abs(m.sp[1] - P.b[2]) < .08);
  assert.ok(front.length >= L.length - 3, `북쪽 창가 ${front.length}/${L.length}`);
  const north = P.rooms.map((R, i) => [R, i]).filter(([R]) => Math.abs(R[2] - P.b[2]) < 1e-6).map(([, i]) => i);
  if (north.length > 1) assert.ok(new Set(front.map(m => roomAt(P, ...m.sp))).size > 1, '창가 방 여럿에 나눠 선다');
  const gd = L[L.length - 1]; const [sx, sz] = g(T, 'stairPos')(5, 5); assert.ok(Math.hypot(gd.sp[0] - sx, gd.sp[1] - sz) < .45, '계단 곁 경계');
});

test('방 소탕: 진입조가 방마다 실제로 들어가야 끝나고, 들어간 방 수가 방 수와 같다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 2); T.bump(); T.__set('aiThink', () => {});
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5, 0); a.hp = 999;
  a.cqb = { k: T.key(5, 5), st: 'clear', fl: 0, t0: 0, n: 0 };
  const P = g(T, 'fpOf')(5, 5), roomAt = g(T, 'fpRoomAt');
  const visited = new Set(); let t = 0;
  for (let i = 0; i < 1500 && a.cqb; i++) { T.rtTick(.1); t += .1; for (const m of a._men || []) visited.add(roomAt(P, m.x, m.z)); }
  assert.equal(a.cqb, null, '소탕 끝');
  assert.equal(visited.size, P.rooms.length, '모든 방에 병사가 들어감');
  assert.ok((G.tac.fp_room || 0) >= P.rooms.length - 1, `방 확인 ${G.tac.fp_room}`);
  assert.ok(!(G.tac.fp_cap > 0), '시간 초과로 끝나지 않음');
});

test('같은 층 칸막이 너머 적은 병사가 직접 못 보고, 방금 쏜 적은 소리로 위치를 안다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 2); T.bump(); T.__set('aiThink', () => {});
  const P = g(T, 'fpOf')(5, 5), roomAt = g(T, 'fpRoomAt'), cross = g(T, 'fpCross');
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5, 0); const d = T.mkUnit(1, 'rifle', 5, 5); at(T, d, 5, 5, 0);
  // 서로 다른 방의 가운데, 둘 사이에 벽이 있는 쌍을 찾는다
  let pair = null; for (let i = 0; i < P.rooms.length && !pair; i++) for (let j = 0; j < P.rooms.length && !pair; j++) if (i !== j && cross(...mid(P.rooms[i]), ...mid(P.rooms[j]), .012)) pair = [i, j];
  assert.ok(pair); [a.x, a.z] = mid(P.rooms[pair[0]]); [d.x, d.z] = mid(P.rooms[pair[1]]);
  T.rtTick(.1); for (const m of a._men) { [m.x, m.z] = mid(P.rooms[pair[0]]); }
  const see = g(T, 'menSees')(a, d); assert.ok(!a._men.some(m => see(m)), '벽 너머는 안 보인다');
  d.firedT = G.time; const see2 = g(T, 'menSees')(a, d); assert.ok(a._men.some(m => see2(m)), '방금 쏜 적은 보인다');
  T.__eval('FP.off=1'); d.firedT = -99; const see3 = g(T, 'menSees')(a, d); assert.ok(a._men.some(m => see3(m)), '끄면 예전대로');
});
