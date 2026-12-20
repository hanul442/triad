// 포탄이 건물을 부수는 방식(05q4-shellbldg) + 미사일 집결지 타격(06zh-msl)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const g = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, seed = 3) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.craters = []; G.fellZ = []; G.debris = []; G.fires = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.navV = (G.navV || 0) + 1; T.bump(); return G;
}
const bldg = (G, r, c, f, ks) => { G.map[r][c] = { t: 'bldg', f, bmax: 8 + f * 3, bhp: 8 + f * 3, owner: null, obj: null, smoke: 0, blk: r * 100 + c, ks }; G.navV++; };
// 포탄 한 발을 (x,z)에 떨군다(멀리서 곡사로)
function drop(T, x, z, type, pw, fz) {
  const G = T.G; T.shellLaunch({ x0: x - 11, z0: z + 5, tx: x, tz: z, n: 0, type, pw, spread: 0 });
  const s = G.shells[G.shells.length - 1]; s.x1 = x; s.z1 = z; if (fz) s.fz = fz;
  for (let k = 0; k < 90 && G.shells.includes(s); k++) { G.time = (G.time || 0) + .1; T.shellTick(); }
  return s;
}

test('81mm 박격포 몇 발로 주택이 통째로 무너지지 않는다(내구는 1 밑으로 안 내려감)', () => {
  const T = loadGame(); seedRandom(T, 11); const G = setup(T); bldg(G, 8, 8, 2, 'house');
  const x = G.map[8][8]; T.__eval('FZ.dud={pd:0,dly:0,prx:0}');
  for (let i = 0; i < 6; i++) drop(T, 8.3 + (i % 3) * .2, 8.4 + (i % 2) * .2, 'mortar', 1);
  assert.equal(x.t, 'bldg', `6발 뒤에도 서 있다 (내구 ${x.bhp})`);
  assert.ok(x.bhp >= .99, '포탄으로는 내구 1 밑으로 안 내려간다');
  assert.ok((x.scar || []).length >= 2, '대신 맞은 자리마다 구멍');
});

test('같은 실험을 SHB.off로 하면 예전처럼 몇 발에 무너진다(비교용)', () => {
  const T = loadGame(); seedRandom(T, 11); const G = setup(T); bldg(G, 8, 8, 2, 'house');
  const x = G.map[8][8]; T.__eval('FZ.dud={pd:0,dly:0,prx:0};SHB.off=1');
  for (let i = 0; i < 6 && x.t === 'bldg'; i++) drop(T, 8.3 + (i % 3) * .2, 8.4 + (i % 2) * .2, 'mortar', 1);
  assert.notEqual(x.t, 'bldg');
});

test('슬래브 지붕: 81mm 지연 신관은 못 뚫고 지붕에서 터지고, 155mm는 뚫고 들어가 안에서 터진다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T); bldg(G, 8, 8, 5, 'apt'); bldg(G, 8, 11, 5, 'apt');
  T.__eval('FZ.dud={pd:0,dly:0,prx:0};globalThis.__tac={};tacN=k=>__tac[k]=(__tac[k]||0)+1');
  const a = G.map[8][8], b = G.map[8][11];
  const s1 = drop(T, 8.5, 8.5, 'mortar', 1, 'dly');
  assert.equal(s1.fz, 'dly', '신관 표시는 그대로');
  assert.ok(T.__eval('__tac.shb_noPen') >= 1, '81mm는 슬래브를 못 뚫음');
  assert.ok(!T.__eval('__tac.shb_in'), '안에서 안 터짐');
  drop(T, 11.5, 8.5, 'spg', 1.3, 'dly');
  assert.ok(T.__eval('__tac.shb_in') >= 1, '155mm는 뚫고 안에서');
  const st = g(T, 'stOf')(b); const fl = Math.max(0, g(T, 'roofFl')(b) - 2);
  assert.ok(st.i.some(v => v < 1), `안쪽 기둥이 상한다 ${st.i}`);
  assert.ok((b.scar || []).some(q => q.v === 'b' && q.s !== 4), '창·외벽이 바깥으로 터져 나간 자리');
  assert.ok((b.scar || []).some(q => q.s === 4 || q.v === 'd'), '들어간 구멍(지붕이나 벽)');
  assert.ok(fl >= 0 && a.t === 'bldg');
});

test('빗맞음: 건물 바로 앞 길에 떨어진 155mm는 그 외벽 아래층에 폭압 구멍을 낸다, 멀면 안 낸다', () => {
  const T = loadGame(); seedRandom(T, 3); const G = setup(T); bldg(G, 8, 8, 4, 'shop'); bldg(G, 8, 12, 4, 'shop');
  T.__eval('FZ.dud={pd:0,dly:0,prx:0}');
  const box = g(T, 'bldgBox')(8, 8);
  drop(T, (box[0] + box[1]) / 2, box[3] + .08, 'spg', 1.3, 'pd');   // 남쪽 벽 1 m 앞
  const q = (G.map[8][8].scar || []).find(s => s.v === 'b');
  assert.ok(q, `바깥 폭발 구멍 ${JSON.stringify(G.map[8][8].scar)}`); assert.equal(q.s, 2, '남쪽 벽'); assert.equal(q.fl, 0, '아래층');
  const box2 = g(T, 'bldgBox')(8, 12);
  drop(T, (box2[0] + box2[1]) / 2, box2[3] + .9, 'mortar', 1, 'pd');   // 11 m 떨어진 81mm
  assert.ok(!(G.map[8][12].scar || []).length, '멀리 떨어진 박격포는 벽을 안 뚫는다');
});

function massSetup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.time = 300; seedRandom(T, 2); T.bump(); return G;
}
test('미사일: 멈춰 몰려 있는 적 병력(집결지)을 표적으로 고른다', () => {
  const T = loadGame(); const G = massSetup(T); const N = T.N;
  const r = Math.floor(N / 2), c = Math.floor(N / 2);
  for (const [dr, dc, ty] of [[0, 0, 'rifle'], [0, 1, 'mg'], [1, 0, 'rifle']]) { const u = T.mkUnit(1, ty, r + dr, c + dc); u.path = []; }
  T.bump(); g(T, 'mslStill')(0); G.time += 25; g(T, 'mslStill')(0);
  const m = g(T, 'mslMass')(0);
  assert.equal(m.length, 1, '집결지 하나');
  assert.ok(Math.hypot(m[0].T.x - (c + .8), m[0].T.z - (r + .8)) < 1.2, `무리 가운데 ${m[0].T.x},${m[0].T.z}`);
  assert.ok(m[0].kinds.length >= 1 && m[0].T.mass === 3);
  // 목록 맨 앞(시설보다 먼저)
  const all = g(T, 'mslTargets')(0); assert.equal(all[0].T.k, 'mass');
});
test('미사일 집결지: 움직이는 무리·부대 하나·아군 곁은 치지 않는다', () => {
  const T = loadGame(); const G = massSetup(T); const N = T.N; const r = Math.floor(N / 2), c = Math.floor(N / 2);
  const U = [[0, 0, 'rifle'], [0, 1, 'mg'], [1, 0, 'rifle']].map(([dr, dc, ty]) => { const u = T.mkUnit(1, ty, r + dr, c + dc); u.path = [[0, 0]]; return u; });
  T.bump(); g(T, 'mslStill')(0); G.time += 10; g(T, 'mslStill')(0);
  assert.equal(g(T, 'mslMass')(0).length, 0, '움직이는 중(본 순간 길이 있음)이고 아직 20초 안 됨');
  for (const u of U) u.path = [];
  G.units = G.units.filter(u => u === U[0]); T.bump(); G.time += 25; g(T, 'mslStill')(0);
  assert.equal(g(T, 'mslMass')(0).length, 0, '부대 하나(값 3)는 집결지가 아니다');
  G.units = U; T.mkUnit(0, 'rifle', r + 1, c + 1); T.bump(); G.time += 5; g(T, 'mslStill')(0);
  assert.equal(g(T, 'mslMass')(0).length, 0, '아군이 곁에 있으면 안 친다');
});
