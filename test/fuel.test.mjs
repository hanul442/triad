import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n);
const E = (T, s) => T.__eval(s);
function setup(T) {
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) { G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 }; }
  G.depot = null; G.base = null; T.bump();
  return G;
}
const run = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(0.1); };

test('연료: 달리면 줄고, 무거운 차가 리터로 훨씬 많이 쓴다', () => {
  const T = loadGame(); seedRandom(T, 2); const G = setup(T); G.nats[1].ctrl = 'human';
  const tk = T.mkUnit(0, 'tank', 6, 6), hv = T.mkUnit(0, 'hmv', 8, 6);
  T.orderMoveTo(tk, 6, 20); T.orderMoveTo(hv, 8, 20); run(T, 20);
  const cap = E(T, 'fuCap');
  const lt = cap(tk) - tk.fu, lh = cap(hv) - hv.fu;
  assert.ok(lt > 0 && lh > 0, `줄어듦 ${lt} ${lh}`);
  assert.ok(lt > lh * 5, `전차가 리터로 훨씬 많이 씀 ${lt.toFixed(1)} > ${lh.toFixed(1)}×5`);
  assert.equal(E(T, 'UT').tank.n, '전차');
});

test('연료: 바닥나면 움직이지 못하지만, 보급소 곁에 서면 찬다', () => {
  const T = loadGame(); seedRandom(T, 3); const G = setup(T); G.nats[1].ctrl = 'human';
  const v = T.mkUnit(0, 'ifv', 10, 10); E(T, 'fuOf')(v); v.fu = 0;
  const x0 = v.x, z0 = v.z; T.orderMoveTo(v, 10, 20); run(T, 5);
  assert.ok(Math.hypot(v.x - x0, v.z - z0) < .05, '연료가 없으면 서 있음');
  const d = F(T, 'depotOf')(0); v.x = d.x; v.z = d.z; v.path = []; T.bump(); run(T, 4);
  assert.ok(v.fu > 200, `보급소에서 채움 ${v.fu}`);
});

test('유조차: 연료가 모자란 멈춘 차량을 찾아가 넣고, 둘을 동시에 넣는다', () => {
  const T = loadGame(); seedRandom(T, 4); const G = setup(T); G.nats[1].ctrl = 'human';
  const a = T.mkUnit(0, 'tank', 14, 12), b = T.mkUnit(0, 'bmp', 14, 12); b.x = a.x; b.z = a.z + .8; T.bump();
  const fo = E(T, 'fuOf'); fo(a); fo(b); a.fu = 200; b.fu = 100;
  const f = T.mkUnit(0, 'fuel', 14, 6);
  let both = 0;
  for (let i = 0; i < 900 && (a.fu < 1590 || b.fu < 640); i++) { T.rtTick(0.1); if (f._srv && f._srv.length === 2) both = 1; }
  assert.ok(a.fu > 1500, `전차 채움 ${a.fu}`); assert.ok(b.fu > 600, `보병전투차 채움 ${b.fu}`);
  assert.equal(both, 1, '노즐 둘로 동시에');
  assert.ok(f.fcar < 9460 - 1500, `짐 탱크 줄어듦 ${f.fcar}`);
});

test('유조차: 짐 탱크가 비면 보급소로 돌아가 다시 채운다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T); G.nats[1].ctrl = 'human';
  const f = T.mkUnit(0, 'fuel', 14, 14); f.fcar = 100; run(T, 3);
  const d = F(T, 'depotOf')(0);
  let near = 99, full = 0;
  for (let i = 0; i < 1200; i++) { T.rtTick(0.1); near = Math.min(near, Math.hypot(f.x - d.x, f.z - d.z)); full = Math.max(full, f.fcar); }
  assert.ok(near < 2, '보급소 도착'); assert.ok(full > 9000, `다시 채움 ${full}`);
});

test('AI 차량: 연료가 25% 아래면 유조차가 있으면 서서 기다려 받고, 다 차면 풀린다', () => {
  const T = loadGame(); seedRandom(T, 6); const G = setup(T); G.nats[0].ctrl = 'ai';
  const v = T.mkUnit(0, 'tank', 16, 14); E(T, 'fuOf')(v); v.fu = 200;
  const f = T.mkUnit(0, 'fuel', 16, 8);
  for (let i = 0; i < 20; i++) T.rtTick(0.1);
  assert.equal(v.refuel, 1, '유조차를 기다림');
  for (let i = 0; i < 900 && v.refuel; i++) T.rtTick(0.1);
  assert.ok(v.fu > 1400, `받음 ${v.fu}`); assert.ok(!v.refuel, '다 차면 풀림');
});

test('AI 차량: 유조차가 없으면 보급소로 물러난다. AI는 유조차를 산다', () => {
  const T = loadGame(); seedRandom(T, 7); const G = setup(T); G.nats[0].ctrl = 'ai';
  const v = T.mkUnit(0, 'tank', 16, 14), w = T.mkUnit(0, 'ifv', 17, 14);
  const fo = E(T, 'fuOf'); fo(v); fo(w); v.fu = 150; w.fu = 30;
  for (let i = 0; i < 15; i++) T.rtTick(0.1);
  assert.equal(v.refuel, 2, '보급소로');
  const d = F(T, 'depotOf')(0);
  assert.ok(v.path.length && Math.hypot(v.path.at(-1)[0] - d.x, v.path.at(-1)[1] - d.z) < 2, '보급소로 가는 길');
  G.nats[0].cp = 20; T.aiThink(0);
  assert.ok(G.units.some(u => u.type === 'fuel' && u.nat === 0), '유조차 삼');
});

test('유조차: 받을 차 둘레에 적이 있으면 가지 않는다', () => {
  const T = loadGame(); seedRandom(T, 8); const G = setup(T); G.nats[1].ctrl = 'human';
  const v = T.mkUnit(0, 'tank', 14, 16); E(T, 'fuOf')(v); v.fu = 100;
  const e = T.mkUnit(1, 'rifle', 14, 18); e.cd = 9999; e.nocas = 1; e.am = 0;
  const f = T.mkUnit(0, 'fuel', 14, 6); run(T, 6);
  assert.ok(!(f.lj && f.lj.k === 'fuel'), '가지 않음');
});
