// 분대원 개별 병사 1단계: 쏘는 쪽에서 보이는 병사만 엄폐 평균·맞을 사람 후보가 된다 (05zc cvSquad, 05g casPick)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.craters = []; G.debris = []; G.radio = false;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  // 사수와 분대 사이 아래쪽 줄만 가리는 건물 두 칸
  for (const r of [11, 12]) G.map[r][13] = { t: 'bldg', f: 3, bhp: 17, bmax: 17, blk: 1, owner: null, obj: null, smoke: 0 };
  G.elv = null; G.navV = (G.navV || 0) + 1; T.bump(); G.nats[0].auto = false; G.nats[1].auto = false; return G;
}
const g = (T, n) => T.__get(n);
const unit = (T, n, type, x, z) => { const u = T.mkUnit(n, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.cd = 99; return u; };
function scene() {
  const T = loadGame(); const G = setup(T); seedRandom(T, 2);
  const a = unit(T, 1, 'rifle', 16.5, 10.5);
  const d = unit(T, 0, 'rifle', 10.5, 10.5);
  for (let i = 0; i < 5; i++) T.rtTick(0.1);
  G.units = [a, d];
  // 병사 절반은 트인 줄(z 10.3), 절반은 건물 뒤 줄(z 11.6)
  d._men.forEach((m, i) => { m.x = 10 + (i % 5) * .2; m.z = i < 5 ? 10.3 : 12.3; m.pr = 0; m.lay = 0; m.lag = 0; m.sp = [m.x, m.z]; });
  G._cvc = null;
  return { T, G, a, d };
}

test('쏘는 쪽에서 보이는 병사만 표적 후보가 되고, 건물 뒤 병사는 총알에 맞지 않는다', () => {
  const { T, a, d } = scene();
  const s = g(T, 'cvSquad')(d, a);
  const vis = [...s.vis].sort((x, y) => x - y);
  assert.ok(vis.length >= 3 && vis.length < s.n, `보이는 병사 ${vis.join(',')} / ${s.n}`);
  for (const i of vis) assert.ok(d._men[i].z < 11, `보이는 병사 ${i}는 트인 줄`);
  const pick = g(T, 'casPick');
  for (let k = 0; k < 200; k++) { const p = pick(d, 'bullet', a, {}, d._men); assert.ok(vis.includes(p.m.i), `맞은 병사 ${p.m.i}는 보이는 병사`); }
  // 폭발은 보이든 말든 가까운 사람이 다친다
  let hidden = 0;
  for (let k = 0; k < 100; k++) { const p = pick(d, 'blast', a, { x: 10.4, z: 12.3, rad: .5 }, d._men); if (!vis.includes(p.m.i)) hidden++; }
  assert.ok(hidden > 50, `건물 뒤에서 터진 폭발은 뒤쪽 병사가 다침 ${hidden}/100`);
});

test('모두 건물 뒤에 숨으면 분대 점이 보여도 거의 맞지 않는다', () => {
  const { T, G, a, d } = scene();
  const open = g(T, 'hitP')(a, d).p;
  for (const m of d._men) { m.z = 12.3; m.sp = [m.x, m.z]; }
  G._cvc = null;
  const hid = g(T, 'hitP')(a, d).p;
  assert.ok(hid < open * .4, `숨음 ${hid.toFixed(3)} < 반쯤 보임 ${open.toFixed(3)}`);
  T.__eval('CV.mvisOff=1'); G._cvc = null;
  const old = g(T, 'hitP')(a, d).p;
  assert.ok(old > hid * 2, `예전 방식(보이든 말든 평균) ${old.toFixed(3)}`);
});
