// 공병 장비: 교량 전차·지뢰 개척 차량 (05c5-engr.js, 09e2-engr.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const E = (T, s) => T.__eval(s);
const g = (T, n) => T.__get(n);
// 빈 찻길 지도. river: 열 6이 강, bridges: 그 강의 다리 행
function setup(T, { river = false, bridges = [] } = {}) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.forts = []; G.craters = []; G.fellZ = []; G.debris = []; G.demo = []; G.objs = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  if (river) for (let r = 0; r < T.N; r++) G.map[r][6] = { t: 'water', rv: 1, owner: null, obj: null, smoke: 0 };
  for (const r of bridges) G.map[r][6] = { t: 'road', ro: 'h', rw: 1, br: 2, rv: 1, owner: null, obj: null, smoke: 0 };
  G.navV = (G.navV || 0) + 1; G.fortNV = (G.fortNV || 0) + 1; T.bump();
  for (const n of G.order) { G.nats[n].cp = 50; G.nats[n].ctrl = 'human'; G.nats[n].auto = false; }
  return G;
}
const unit = (T, n, type, x, z) => { const u = T.mkUnit(n, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; return u; };
const calm = e => { e.cd = 1e9; e.nocas = 1; e.hold = true; };
const run = (T, sec, f) => { for (let i = 0; i < sec * 10; i++) { T.rtTick(0.1); if (f && f()) break; } };
let FID = 9000;
const fort = (T, k, nat, x, z, o = {}) => { const f = { id: FID++, k, nat, x, z, ry: 0, hp: 200, prog: 1, ...o }; T.G.forts.push(f); T.G.fortNV = (T.G.fortNV || 0) + 1; return f; };

test('공병 장비: 교량 전차·지뢰 개척 차량은 표·병과·모형을 모두 가진다', () => {
  const T = loadGame();
  for (const t of ['avlb', 'mclv']) {
    assert.ok(T.UT[t] && T.TYPES.includes(t), t);
    assert.equal(E(T, `branchOf('${t}')`), 'engr');
    assert.equal(E(T, `navCls({type:'${t}'})`), 'trk');
    assert.ok(E(T, `VEH.${t}.hl`) > 0); assert.equal(E(T, `ARM.${t}.length`), 4);
    assert.ok(E(T, `!!VX_BUILD.${t}`) && E(T, `!!MNT.${t}`));
    assert.ok(E(T, `!!SELF_RUN.${t}`), '스스로 일한다');
    assert.ok(E(T, `fleetReal('${t}',0)`) && E(T, `fleetReal('${t}',1)`));
  }
  assert.equal(E(T, `branchOf('cev')`), 'engr', '공병전차도 공병 장비 병과');
  assert.equal(E(T, `fleetReal('mclv',1)`), 'UR-77 메테오리트');
});

test('교량 전차: 끊긴 다리 경간에 알아서 가서 다리를 펼친다', () => {
  const T = loadGame(); seedRandom(T, 3); const G = setup(T, { river: true, bridges: [2, 9] });
  g(T, 'brFall')(2, 6);
  assert.equal(G.map[2][6].t, 'water');
  const av = unit(T, 0, 'avlb', 2.5, 2.5);
  const tk = unit(T, 0, 'tank', 4.5, 3.5); calm(tk);
  run(T, 60, () => G.map[2][6].t === 'road');
  const x = G.map[2][6];
  assert.equal(x.t, 'road', '다리가 놓였다'); assert.ok(x.avlb && x.br && !x.brX);
  assert.equal(av.brg, 0, '싣던 다리를 썼다');
  assert.equal((G.errs || []).length, 0, String(G.errs));
  // 그 다리로 전차가 건너간다
  tk.hold = false; T.orderMoveTo(tk, 10.5, 2.5); T.rtTick(.1);
  assert.ok(tk.path.every(p => p[1] < 5), '가까운 새 다리로 간다');
});

test('교량 전차: 다리가 하나도 없는 좁은 물길(한 칸)을 잇는다. 두 칸 넓이는 못 잇는다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T, { river: true });
  // 3~5행은 강이 두 칸(열 6·7)
  for (const r of [3, 4, 5]) G.map[r][7] = { t: 'water', rv: 1, owner: null, obj: null, smoke: 0 };
  G.navV++;
  const av = unit(T, 0, 'avlb', 2.5, 4.5);
  run(T, 80, () => av.brg === 0);
  let laid = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) if (G.map[r][c].avlb) laid.push([r, c]);
  assert.equal(laid.length, 1, '다리 하나');
  assert.equal(laid[0][1], 6); assert.ok(laid[0][0] < 3 || laid[0][0] > 5, '두 칸 넓은 곳은 아니다');
});

test('교량 전차: 적 대전차호 위에 다리를 걸어 차량이 넘게 한다', () => {
  const T = loadGame(); seedRandom(T, 2); const G = setup(T);
  const f = fort(T, 'ditch', 1, 6.5, 5.5);
  const tk = unit(T, 0, 'tank', 4.5, 5.5); calm(tk);
  const av = unit(T, 0, 'avlb', 1.5, 5.5);
  run(T, 50, () => !G.forts.includes(f));
  assert.ok(!G.forts.includes(f), '호가 더는 막지 않는다');
  assert.equal((G.avBr || []).length, 1, '호 위 다리 그림');
  assert.equal(av.brg, 0);
});

test('교량 전차: 다리 둘레에 적 대전차 화기가 보이면 가지 않는다', () => {
  const T = loadGame(); seedRandom(T, 3); const G = setup(T, { river: true, bridges: [2, 9] });
  g(T, 'brFall')(2, 6);
  const av = unit(T, 0, 'avlb', 2.5, 2.5);
  const tk = unit(T, 0, 'tank', 4.5, 3.5); calm(tk);
  const at = unit(T, 1, 'at', 8.5, 2.5); calm(at);
  run(T, 30);
  assert.equal(G.map[2][6].t, 'water');
  assert.equal(av.brg, 1);
});

test('교량 전차: 다리를 놓은 뒤 보급소에서 다음 다리를 싣는다', () => {
  const T = loadGame(); const G = setup(T);
  const av = unit(T, 0, 'avlb', 2.5, 2.5); av.brg = 0;
  const d = g(T, 'depotOf')(0); av.x = d.x; av.z = d.z;
  run(T, 45);
  assert.equal(av.brg, 1);
});

test('지뢰 개척 차량: 아군 앞 지뢰지대에 선형 장약을 쏴 통로의 지뢰를 한꺼번에 없앤다', () => {
  const T = loadGame(); seedRandom(T, 4); const G = setup(T);
  const ms = [6.5, 7.5, 8.5, 9.5].map(x => fort(T, 'mine', 1, x, 5.5, { spot: { 0: 1 } }));
  const off = fort(T, 'mine', 1, 8.5, 9.5, { spot: { 0: 1 } });   // 통로 밖
  const w = fort(T, 'wire', 1, 10.5, 5.5);
  const rf = unit(T, 0, 'rifle', 3.5, 5.5); calm(rf);
  const mc = unit(T, 0, 'mclv', 1.5, 5.5);
  run(T, 40, () => ms.every(f => !G.forts.includes(f)) && mc.lc < 2 && !(G.mcl || []).length);
  assert.ok(ms.every(f => !G.forts.includes(f)), '통로 안 지뢰 모두');
  assert.ok(!G.forts.includes(w), '철조망도');
  assert.ok(G.forts.includes(off), '통로 밖 지뢰는 남는다');
  assert.equal(mc.lc, 1, '장약 한 발 썼다');
  assert.ok(G.units.includes(rf), '뒤에 있던 아군은 무사');
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('지뢰 개척 차량: 아군이 통로에 있으면 쏘지 않는다', () => {
  const T = loadGame(); seedRandom(T, 4); const G = setup(T);
  const ms = [6.5, 7.5].map(x => fort(T, 'mine', 1, x, 5.5, { spot: { 0: 1 } }));
  const rf = unit(T, 0, 'rifle', 10.5, 5.6); calm(rf);
  const mc = unit(T, 0, 'mclv', 1.5, 5.5);
  run(T, 20);
  assert.ok(ms.every(f => G.forts.includes(f)));
  assert.equal(mc.lc, 2);
});

test('지뢰 개척 차량: 롤러는 모르는 지뢰도 밟기 전에 터뜨리고 차는 다치지 않는다', () => {
  const T = loadGame(); seedRandom(T, 1); const G = setup(T);
  const m = fort(T, 'mine', 1, 6.5, 5.5);
  const mc = unit(T, 0, 'mclv', 2.5, 5.5); const hp = mc.hp;
  T.orderMoveTo(mc, 10.5, 5.5);
  run(T, 40, () => !G.forts.includes(m));
  assert.ok(!G.forts.includes(m));
  assert.equal(mc.hp, hp);
});
