// 드론 상시 관측·대드론(06za-cuas): 공중 감시병 탐지, 드론 노출 시 자리 옮김, 위장망, 전투 훈련 10, 대드론 사격, 광섬유 FPV, 분대 드론
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T, seed = 5) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 'm', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.wx = 'clear';
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].ctrl = 'human'; }
  T.bump(); seedRandom(T, seed); return G;
}
const get = (T, k) => T.__get(k) ?? T.__eval(k);
function withRandom(T, v, fn) { const M = Object.create(Math); M.random = () => v; const old = T.__eval('Math'); T.__set('Math', M); try { return fn(); } finally { T.__set('Math', old); } }

test('공중 감시병: 멈춘 부대는 8칸 안 드론 소리를 듣고, 달리는 차량은 2.5칸만', () => {
  const T = loadGame(); const G = setup(T); G.fog = true;
  const a = T.mkUnit(0, 'rifle', 20, 20); a.hold = true;
  const d = T.mkUnit(1, 'drone', 20, 27); d.x = 27.5; d.z = 20.5; d.hold = true;   // 7칸
  T.rtRun(.6);
  assert.ok(a._uasT != null, '7칸 드론을 알아챔');
  assert.ok(G.log.some(s => /공중 감시: 적 정찰드론 발견/.test(s)), '세력에 보고');
  const T2 = loadGame(); const G2 = setup(T2); G2.fog = true;
  const v = T2.mkUnit(0, 'hmv', 20, 20); v.path = [[40.5, 20.5]];
  const d2 = T2.mkUnit(1, 'drone', 24, 20); d2.x = 20.5; d2.z = 24.5; d2.hold = true;   // 4칸 뒤
  const hr = get(T2, 'cuHearR');
  assert.equal(hr(v), 2.5, '달리는 차량은 엔진 소리에 묻혀 2.5칸만 듣는다');
  v.path = []; assert.equal(hr(v), 8, '멈추면(엔진 끄고) 8칸');
});

test('위장망: 25초 움직이지도 쏘지도 않은 차량은 위장망을 덮고 숨는다, 움직이면 걷힌다', () => {
  const T = loadGame(); const G = setup(T);
  const v = T.mkUnit(0, 'tank', 20, 20); v.hold = true;
  T.rtRun(10); assert.ok(!v.net, '10초는 아직');
  T.rtRun(17); assert.equal(v.net, 1, '25초 넘으면 위장망');
  assert.ok(T.__get('concealed')(v), '숨은 것으로 친다');
  v.hold = false; T.orderMoveTo(v, 30.5, 20.5); T.rtRun(1);
  assert.ok(!v.net, '움직이면 걷힌다');
});

test('상시 관측: 적 정찰 드론이 내려다보는 멈춘 차량은 숲으로 자리를 옮긴다', () => {
  const T = loadGame(); const G = setup(T);
  for (let r = 18; r <= 23; r++) for (let c = 23; c <= 25; c++) G.map[r][c] = { t: 'park', owner: null, obj: null, smoke: 0 };
  T.bump();
  const v = T.mkUnit(0, 'ifv', 20, 20); v.x = 20.5; v.z = 20.5;
  const d = T.mkUnit(1, 'drone', 20, 18); d.x = 18.5; d.z = 20.5; d.hold = true;
  let moved = false; for (let i = 0; i < 120 && !moved; i++) { T.rtRun(.1); if (v.path && v.path.length) moved = true; }
  assert.ok(moved, '자리를 옮긴다');
  const e = v.dest; assert.ok(e && G.map[Math.floor(e[1])][Math.floor(e[0])].t === 'park', `숲으로 ${e}`);
  assert.ok(G.log.some(s => /적 드론에 노출, 자리 옮김/.test(s)));
});

test('자리 고수·거점 위 부대는 드론이 봐도 그대로', () => {
  const T = loadGame(); const G = setup(T);
  const v = T.mkUnit(0, 'ifv', 20, 20); v.hold = true;
  const d = T.mkUnit(1, 'drone', 20, 18); d.hold = true;
  T.rtRun(9); assert.ok(!(v.path && v.path.length));
});

test('전투 훈련 10: FPV가 다가오면 맨땅 분대가 엎드리고, 흩어진 분대는 덜 다친다', () => {
  const T = loadGame(); const G = setup(T);
  const a = T.mkUnit(0, 'rifle', 20, 20); a.hold = true; a.cd = 1e9;
  const f = T.mkUnit(1, 'fpv', 20, 24); f.x = 24.5; f.z = 20.5; f.air = { born: 0 }; f.hold = true;
  T.rtRun(.3);
  assert.ok(a._bd10 != null, 'FPV 접근 반응');
  assert.ok(a._men.filter(m => !m.dead).every(m => m.pr > 0), '모두 엎드림');
  const hp0 = a.hp; withRandom(T, .5, () => T.__get('fpvBoom')(f, a));
  const lost = hp0 - a.hp;
  const T2 = loadGame(); const G2 = setup(T2);
  const b = T2.mkUnit(0, 'rifle', 20, 20); b.hold = true; const f2 = T2.mkUnit(1, 'fpv', 20, 21); const hb = b.hp;
  withRandom(T2, .5, () => T2.__get('fpvBoom')(f2, b));
  assert.ok(lost < (hb - b.hp) * .8, `흩어진 분대 피해 ${lost.toFixed(2)} < 모인 분대 ${(hb - b.hp).toFixed(2)}`);
});

test('대드론 사격: 전차 캔니스터·기관총·소총이 가까운 FPV를 떨어뜨린다(알아챈 뒤)', () => {
  const T = loadGame(); const G = setup(T);
  const k = T.mkUnit(0, 'tank', 20, 20); k.hold = true; k.cd = 0;
  const f = T.mkUnit(1, 'fpv', 20, 23); f.x = 23.5; f.z = 20.5; f.air = { born: 0 }; f.hold = true; f.path = [];
  const t0 = G.time || 0; k._uasT = t0 - 1; k._uasL = t0;
  withRandom(T, .01, () => get(T, 'cuFire')(t0));
  assert.ok(!G.units.includes(f), '전차 캔니스터로 격추');
  assert.ok(k.cd >= 7.9, '캔니스터는 한 발 쏘면 8초');
  // 알아채기 전에는 못 쏜다
  const r = T.mkUnit(0, 'rifle', 22, 20); r.hold = true; r.cd = 0; r._uasT = null;
  const f2 = T.mkUnit(1, 'fpv', 22, 22); f2.air = { born: 0 };
  withRandom(T, .01, () => get(T, 'cuFire')(t0));
  assert.ok(G.units.includes(f2), '알아채지 못한 드론은 못 쏜다');
  r._uasT = t0 - 1; r._uasL = t0;
  withRandom(T, .99, () => get(T, 'cuFire')(t0));
  assert.ok(G.units.includes(f2), '대부분 빗나간다');
  assert.ok(r.cd > 0, '쏘기는 했다');
});

test('높이 뜬 정찰 드론은 소총 사거리 밖이다', () => {
  const T = loadGame(); const G = setup(T);
  const r = T.mkUnit(0, 'rifle', 20, 20); r.hold = true; r.cd = 0; const t0 = G.time || 0; r._uasT = t0 - 1;
  const d = T.mkUnit(1, 'drone', 20, 23); d.x = 23.5; d.z = 20.5; d.hold = true;   // 3칸 > 4×0.6
  withRandom(T, .01, () => get(T, 'cuFire')(t0));
  assert.ok(G.units.includes(d) && !(r.cd > 0), '쏘지 않는다');
});

test('광섬유 FPV: 적 재머를 알면 띄우고, 재밍에 걸리지 않으며 더 느리다', () => {
  const T = loadGame(); const G = setup(T);
  const tm = T.mkUnit(0, 'dteam', 20, 20); tm.hold = true;
  const j = T.mkUnit(1, 'ew', 20, 26); j.hold = true; j.hp = 1e6;
  const f = get(T, 'launchFpv')(tm, j);
  assert.equal(f.fo, 1, '광섬유');
  assert.equal(tm.fo, 1, '남은 광섬유 1대');
  assert.ok(G.log.some(s => /광섬유 FPV 이륙/.test(s)));
  f.x = 24.5; f.z = 20.5;   // 재머 반경 안
  assert.equal(T.__get('jammedBy')(f), null, '재밍 면역');
  const x0 = f.x; T.__get('droneTick')(f, .1); const step = f.x - x0;
  const f2 = get(T, 'launchFpv')(tm, j); assert.equal(f2.fo, 1);
  const f3 = get(T, 'launchFpv')(tm, j); assert.ok(!f3.fo, '두 대를 다 쓰면 일반 FPV');
  f3.x = 24.5; f3.z = 20.5; f3.op = null; const x1 = f3.x;
  withRandom(T, .99, () => T.__get('droneTick')(f3, .1));
  const step3 = f3.x - x1;
  assert.ok(step > 0 && step < step3 * .9, `광섬유 ${step.toFixed(3)} < 일반 ${step3.toFixed(3)}`);
});

test('분대 드론: 적 쪽으로 4칸 넘게 이동하는 소총 분대가 앞을 보는 드론을 띄우고 45초 뒤 회수', () => {
  const T = loadGame(); const G = setup(T);
  const b = T.mkUnit(0, 'rifle', 30, 10); T.orderMoveTo(b, 10.5, 40.5);   // 적이 없는 쪽으로 가는 분대는 안 띄운다
  const foe = T.mkUnit(1, 'rifle', 20, 36); foe.hold = true; foe.cd = 1e9;
  const a = T.mkUnit(0, 'rifle', 20, 10); T.orderMoveTo(a, 30.5, 20.5);
  T.rtRun(1.2);
  const d = G.units.find(u => u.sqd === a.id);
  assert.ok(d && d.type === 'drone', '분대 드론');
  assert.ok(!G.units.some(u => u.sqd === b.id), '적이 없는 쪽으로 가는 분대는 안 띄운다');
  T.rtRun(6);
  assert.ok(d.x > a.x + 2, `앞서 난다 drone ${d.x.toFixed(1)} squad ${a.x.toFixed(1)}`);
  const L0 = G.nats[0].losses;
  T.rtRun(45);
  assert.ok(!G.units.includes(d), '회수');
  assert.equal(G.nats[0].losses, L0, '회수는 손실이 아니다');
});
