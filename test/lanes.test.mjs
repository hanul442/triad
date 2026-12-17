// 마일스톤 1-4: 비전투 차량은 전방 구역에 들어가지 않고, 보급은 탄약 보급점(LRP)에서 교대 수령, 구급차는 전방 밖에서 기다린다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const g = (T, n) => T.__get(n) ?? T.__eval(n);
// 평평한 길 지도 + 고정 구역: x < 20 은 후방, 20~30 완충, 30 넘으면 전방 (세력 0 기준, 4칸 묶음)
function flat(T, slots = ['ai', 'ai', 'none', 'none']) {
  T.newGame({ slots, size: 's', seed: 3, fog: false, speed: 0 });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.craters = []; G.debris = []; G.radio = false; G.objs = G.objs || [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.elv = null; G.navV = (G.navV || 0) + 1; T.bump();
  T.__set('zoneCalc', n => { const B = 4, W = Math.ceil(T.N / B); const z = new Uint8Array(W * W);
    for (let br = 0; br < W; br++) for (let bc = 0; bc < W; bc++) { const x = bc * B; z[br * W + bc] = x >= 28 ? 0 : x >= 20 ? 1 : 2; }
    const S = g(T, 'zoneStore')(); return S[n] = { B, W, z, t: T.G.time || 0 }; });
  const dp = g(T, 'depotOf'); G.depot = { 0: { x: 6.5, z: 10.5 }, 1: { x: T.N - 3, z: 10.5 } }; void dp;
  return G;
}
const unit = (T, n, type, x, z) => { const u = T.mkUnit(n, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.cd = 99; if (g(T, 'menInit') && T.UT[type].cls === 'inf') g(T, 'menInit')(u); return u; };
const tick = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(.1); };

test('M1-4: 구역 기준이 맞다(시험용 고정 구역)', () => {
  const T = loadGame(); flat(T);
  const za = g(T, 'zoneAt');
  assert.equal(za(0, 5, 10), 'rear'); assert.equal(za(0, 22, 10), 'buffer'); assert.equal(za(0, 31, 10), 'front');
});

test('M1-4: 비전투 차량이 전방으로 가는 길은 전방 앞에서 끊긴다', () => {
  const T = loadGame(); const G = flat(T, ['human', 'ai', 'none', 'none']); seedRandom(T, 1);
  const s = unit(T, 0, 'spg', 10.5, 10.5);   // 사람 세력의 자주포도 스스로 움직이는 부대(수동 명령 전)
  s.path = T.pathPts(s, 34.5, 10.5); s.dest = [34.5, 10.5]; assert.ok(s.path.length);
  const end = s.path[s.path.length - 1];
  let maxX = 0; for (let i = 0; i < 300; i++) { T.rtTick(.1); maxX = Math.max(maxX, s.x); }
  assert.ok(maxX < 28.2, `자주포 최대 x=${maxX.toFixed(1)} 는 전방(28 넘음) 밖`);
  assert.ok(maxX > 12, '전방 앞까지 가는 길은 남긴다');
  assert.ok(G.tac.lane_cut >= 1); void end;
  assert.equal((G.errs || []).length, 0);
});

test('M1-4: 전방에 서 있던 구급차·지휘차는 빠져나온다, 전투 차량은 그대로', () => {
  const T = loadGame(); const G = flat(T); seedRandom(T, 2);
  const a = unit(T, 0, 'amb', 33.5, 10.5), c = unit(T, 0, 'rexton', 33.5, 12.5), k = unit(T, 0, 'tank', 33.5, 14.5);
  // 전차 위치는 보지 않는다: AI 제병협동(보병보다 앞서지 않기)이 전차를 보병 곁으로 물리는 것은 이 규칙과 상관없다.
  // 이 규칙(06z9 lnGuard)이 전차 길을 바꾸지 않는지만 본다.
  const lg = g(T, 'lnGuard'); let kHit = 0; T.__set('lnGuard', function (u) { const p = u.path; const r = lg.apply(this, arguments); if (u === k && u.path !== p) kHit++; G.__lgN = (G.__lgN || 0) + 1; return r; });
  tick(T, 25);
  assert.ok(g(T, 'zoneAt')(0, a.x, a.z) !== 'front', `구급차 x=${a.x.toFixed(1)}`);
  assert.ok(g(T, 'zoneAt')(0, c.x, c.z) !== 'front', `지휘차 x=${c.x.toFixed(1)}`);
  assert.ok(G.__lgN > 0, '구역 규칙이 돌았다'); assert.equal(kHit, 0, '전차는 남는다(구역 규칙이 전차를 빼지 않는다)');
});

test('M1-4: 사람이 직접 몬(수동) 차량은 명령대로 전방에 들어간다', () => {
  const T = loadGame(); const G = flat(T, ['human', 'ai', 'none', 'none']); seedRandom(T, 3);
  // 적이 목적지(출발 지역 코앞)에 증원을 사서 트럭을 쏘지 않게 한다: 맞아 기동 불능이 되면 서는 것이 맞다(05g)
  { const b0 = g(T, 'buy'); T.__set('buy', function (n) { return n === 1 ? null : b0.apply(this, arguments); }); }
  const s = unit(T, 0, 'sup', 10.5, 10.5); s.man = 0; s.hold = true;
  s.path = T.pathPts(s, 33.5, 10.5); s.dest = [33.5, 10.5];
  tick(T, 25);
  assert.ok(s.x > 30, `수동 트럭 x=${s.x.toFixed(1)}`);
});

test('M1-4: 전방 분대 보급 — 트럭은 보급점에 서고, 탄약이 모자란 부대가 받으러 왔다가 돌아간다', () => {
  const T = loadGame(); const G = flat(T, ['human', 'human', 'none', 'none']); seedRandom(T, 4);   // 사람 세력 분대(AI가 따로 움직이지 않음), 적 없는 조용한 전선
  { const b0 = g(T, 'buy'); T.__set('buy', function (n) { return n === 1 ? null : b0.apply(this, arguments); }); }   // 적이 전차 코앞(출발 지역)에 증원을 사서 교전하지 않게 한다(조용한 전선)
  const tr = unit(T, 0, 'sup', 8.5, 10.5); tr.cargo = 100;
  // 전차: 개인호를 파러 가지 않아 조용히 서 있다
  const sq = unit(T, 0, 'tank', 32.5, 10.5); const M = g(T, 'amMax')(sq); sq.am = M * .1; sq.cd = 0;
  g(T, 'supSend')(tr, sq);
  let maxTr = 0, came = false, served = false;
  for (let i = 0; i < 900 && !served; i++) { T.rtTick(.1); maxTr = Math.max(maxTr, tr.x); if (sq._lrp) came = true; if (g(T, 'amFrac')(sq) >= .9) served = true; }
  assert.ok(maxTr < 28.2, `트럭은 전방에 들어가지 않는다 (최대 x=${maxTr.toFixed(1)})`);
  assert.ok(came, `부대가 받으러 온다 (트럭 x=${tr.x.toFixed(1)} 길 ${tr.path.length} lj ${JSON.stringify(tr.lj)} 대기 ${JSON.stringify(tr._lrpW)} / 부대 x=${sq.x.toFixed(1)} 탄 ${g(T, 'amFrac')(sq).toFixed(2)} 사격 ${sq.firedT} 제압 ${sq.supp} 맞음 ${sq._hitT} job ${JSON.stringify(sq.job)} t=${G.time.toFixed(1)})`);
  assert.ok(served, `탄약을 받는다 (${(g(T, 'amFrac')(sq) * 100).toFixed(0)}%)`);
  tick(T, 20);
  assert.ok(sq.x > 29, `받은 뒤 제자리로 돌아간다 (x=${sq.x.toFixed(1)})`);
  assert.equal((G.errs || []).length, 0);
});

test('M1-4: 구난차는 회수하러 갈 때만 전방에 들어가고, 일이 없으면 전방 밖으로 빠진다', () => {
  const T = loadGame(); const G = flat(T); seedRandom(T, 5);
  const r = unit(T, 0, 'rec', 8.5, 10.5), v = unit(T, 0, 'tank', 33.5, 10.5); g(T, 'vdOf')(v).mob = 1;
  g(T, 'recSend')(r, v);
  assert.equal(r.lj && r.lj.k, 'fix');
  let maxX = 0; for (let i = 0; i < 400 && v.vd.mob; i++) { T.rtTick(.1); G.units = G.units.filter(u => u.nat === 0); maxX = Math.max(maxX, r.x); }   // 상대 AI가 사서 들이는 부대가 운에 따라 구난차를 쫓아내지 않게
  assert.ok(maxX > 29, `회수하러 전방에 들어간다 (최대 x=${maxX.toFixed(1)})`);
  const T2 = loadGame(); flat(T2); seedRandom(T2, 6);
  const idle = unit(T2, 0, 'rec', 33.5, 14.5);   // 고칠 차가 없는 판
  tick(T2, 25);
  assert.ok(g(T2, 'zoneAt')(0, idle.x, idle.z) !== 'front', `일 없는 구난차 x=${idle.x.toFixed(1)}`);
});
