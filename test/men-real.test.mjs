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

test('2단계: 분대 점이 건물 뒤에 가려도 밖으로 드러난 병사가 보이면 분대가 보이고 쏠 수 있다', () => {
  const { T, G, a, d } = scene();
  // 분대 점을 건물 뒤(가려진 줄)로, 병사 둘만 트인 줄로
  d.x = 10.5; d.z = 12.3; d.r = 12; d.c = 10;
  d._men.forEach((m, i) => { m.x = 10 + (i % 5) * .2; m.z = i < 2 ? 10.3 : 12.3; m.sp = [m.x, m.z]; });
  G._cvc = null; G.fog = true; T.bump();
  const canHit = g(T, 'canHit'), seen = g(T, 'seen');
  assert.ok(canHit(a, d), '드러난 병사를 쏠 수 있다');
  assert.ok(seen(d, a.nat), '드러난 병사 때문에 분대가 보인다');
  const s = g(T, 'cvSquad')(d, a);
  assert.equal([...s.vis].sort().join(','), '0,1', '보이는 병사는 드러난 둘');
  // 모두 숨으면 못 쏜다
  for (const m of d._men) { m.z = 12.3; m.sp = [m.x, m.z]; }
  d._mOutC = null; G._sc = null;
  T.__eval('G.time+=1');
  assert.ok(!canHit(a, d), '모두 숨으면 못 쏜다');
});

test('2단계: 멀리 떨어진 병사는 순간 이동하지 않고 달려서 분대로 돌아온다', () => {
  const { T, G, a, d } = scene();
  G.units = [d];
  const m = d._men[3]; m.x = 10.5 + 3.4; m.z = 10.3; m.sp = null;
  let px = m.x, pz = m.z, jump = 0;
  for (let i = 0; i < 80; i++) { T.rtTick(0.1); G.units = [d]; if (Math.hypot(m.x - px, m.z - pz) > .45) jump++; px = m.x; pz = m.z; }
  assert.equal(jump, 0, '한 틱에 크게 튄 적 없음');
  assert.ok(Math.hypot(m.x - d.x, m.z - d.z) < 1.6, `돌아옴 ${Math.hypot(m.x - d.x, m.z - d.z).toFixed(2)}`);
});

function scene3() {
  const { T, G, a, d } = scene();
  const e = unit(T, 0, 'rifle', 10.5, 13.5); for (let i = 0; i < 3; i++) T.rtTick(0.1);
  G.units = [a, d, e];
  e._men.forEach(m => { m.x = 10.3 + (m.i % 3) * .2; m.z = 13.5; m.sp = [m.x, m.z]; });
  d._men.forEach(m => { m.z = 10.3; m.sp = [m.x, m.z]; });
  // 사수 분대: 넷은 분대 점 곁(건물 위쪽 줄), 한 명만 건물 아래 줄로 내려가 e가 보이는 자리
  a._men.forEach((m, i) => { m.x = 16.3 + (i % 3) * .1; m.z = 10.4; m.rl = 0; m.lag = 0; m.mag = 9; m.pr = 0; m.crawl = 0; m.sp = [m.x, m.z]; });
  a._men[4].x = 14.5; a._men[4].z = 13.6; a._men[4].sp = [14.5, 13.6];
  G._cvc = null; a._mOutC = null; d._mOutC = null; e._mOutC = null;
  return { T, G, a, d, e };
}

test('3단계: 분대 표적이 안 보이는 병사는 자기가 보는 다른 적을 쏜다', () => {
  const { T, a, d, e } = scene3();
  const see = g(T, 'menSees');
  assert.ok(!see(a, d)(a._men[4]) && see(a, e)(a._men[4]), '4번은 d는 못 보고 e는 본다');
  assert.ok(!see(a, e)(a._men[0]), '0번은 e를 못 본다');
  d._thr = null; e._thr = null;
  T.rtShoot(a, d);
  assert.ok(d._thr, 'd에게 쐈다'); assert.ok(e._thr, 'e에게도 쐈다(4번)');
  T.__eval('MEN3.off=1'); e._thr = null; T.rtShoot(a, d);
  assert.ok(!e._thr, '끄면 분대 표적만');
});

test('3단계: 분대 점에서는 아무 적도 안 보여도 병사가 보면 그 적을 겨눈다', () => {
  const { T, G, a, d, e } = scene3();
  G.units = [a, e];
  const pick = g(T, 'rtPick');
  assert.equal(pick(a)?.id, e.id, '4번이 보는 e');
  a._men[4].x = 16.4; a._men[4].z = 10.4; a._m3T = 0; a._mOutC = null;
  assert.equal(pick(a), null, '아무도 못 보면 없음');
});
