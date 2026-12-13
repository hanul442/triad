// 맞은 자리만 부서지는 건물 (05o3-scar.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.craters = []; G.fellZ = []; G.debris = []; G.fires = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.navV = (G.navV || 0) + 1; T.bump();
  return G;
}
const bldg = (G, r, c, f, ks) => { G.map[r][c] = { t: 'bldg', f, bmax: 8 + f * 3, bhp: 8 + f * 3, owner: null, obj: null, smoke: 0, blk: r * 100 + c, ks }; G.navV++; };
const g = (T, n) => T.__get(n);
const hit = (T, r, c, amt, ctx) => g(T, 'scAs')(ctx, () => T.damageBldg(r, c, amt));

test('불은 안을 태우고 그을리지만 건물을 한 층씩 낮추거나 무너뜨리지 않는다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 6, 'panel');
  const x = G.map[5][5], rf = g(T, 'roofFl'), h0 = rf(x);
  for (let i = 0; i < 200; i++) hit(T, 5, 5, 3, { fire: 1 });
  assert.equal(x.t, 'bldg', '불로는 무너지지 않는다');
  assert.equal(rf(x), h0, '층수 그대로');
  assert.ok(x.bhp >= x.bmax * .4 - 1e-9, '구조는 40%까지만 상한다');
  assert.equal(x.gut, 1, '안은 다 탔다');
});

test('피해가 쌓여도 지붕 높이는 그대로: 예전처럼 내구 비율만큼 키가 줄지 않는다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 6, 'panel');
  const x = G.map[5][5], rf = g(T, 'roofFl');
  hit(T, 5, 5, 14, {}); assert.ok(x.bhp / x.bmax < .6 && x.bhp / x.bmax > .3);
  assert.equal(rf(x), 6);
});

test('전차 직사: 쏜 쪽 벽, 노린 층에 구멍. 건물은 서 있다', () => {
  const T = loadGame(); seedRandom(T, 2); const G = setup(T); bldg(G, 5, 5, 6, 'panel');
  const x = G.map[5][5];
  hit(T, 5, 5, 3, { ax: 5.5, az: 10, fl: 3, kg: 3.2 });
  assert.equal(x.scar.length, 1); const s = x.scar[0];
  assert.equal(s.s, 2, '남쪽(쏜 쪽) 벽'); assert.equal(s.fl, 3, '노린 층');
  assert.ok(s.R > .06 && s.R < .12, `전차 고폭탄 구멍 지름 약 2 m (${s.R})`);
  hit(T, 5, 5, 3, { ax: 1, az: 5.5, fl: 0, kg: 3.2 });
  assert.equal(x.scar[1].s, 3, '서쪽에서 쏘면 서쪽 벽');
  assert.equal(x.t, 'bldg'); assert.ok(!x.lost);
});

test('곡사 포탄은 지붕이나 맨 위층을 뚫는다, 이웃 건물과 맞댄 벽에는 구멍이 안 난다', () => {
  const T = loadGame(); seedRandom(T, 3); const G = setup(T); bldg(G, 5, 5, 5, 'panel'); bldg(G, 5, 6, 5, 'panel');
  const x = G.map[5][5];
  for (let i = 0; i < 8; i++) hit(T, 5, 5, 2, { x: 5.1 + i * .1, z: 5.2 + i * .07, top: 1, h: 5, kg: 7 });
  assert.ok(x.scar.length >= 1);
  for (const s of x.scar) { assert.ok(s.s === 4 || s.fl >= 3, `지붕·위층 (${JSON.stringify(s)})`); assert.notEqual(s.s, 1, '동쪽은 옆 건물과 맞댄 벽'); }
});

test('위층은 그냥 날아가지 않는다: 지붕을 뚫은 폭탄은 기둥이 못 버틸 때만 그 층부터 내려앉고, 피해만 쌓여서는 안 낮아진다 (05o4-struct)', () => {
  const T = loadGame(); seedRandom(T, 4); const G = setup(T); const rf = g(T, 'roofFl');
  // 튼튼한 철골 사무실: 폭탄 한 발은 구멍만, 위층은 그대로
  let lost = 0; for (let i = 0; i < 10; i++) { bldg(G, 3, 3 + i, 8, 'office'); hit(T, 3, 3 + i, 6, { x: 3.5 + i, z: 3.5, top: 1, kg: 90 }); if (G.map[3][3 + i].lost) lost++; }
  assert.equal(lost, 0, `폭탄 한 발에 위층이 날아갔다 ${lost}`);
  // 같은 자리에 또 떨어져 맨 위층 기둥이 끊기면 그 층부터 위만 내려앉는다(아래층은 그대로)
  bldg(G, 6, 3, 4, 'apt'); const a = G.map[6][3];
  for (let i = 0; i < 4 && !a.lost; i++) hit(T, 6, 3, 2, { x: 3.2 + i * .2, z: 6.5, top: 1, kg: 90 });
  assert.ok(a.t === 'bldg' && a.lost >= 1 && rf(a) >= 2, `위층만 내려앉음 lost=${a.lost} t=${a.t}`);
  // 내구가 30% 밑이어도 기둥이 버티면 층은 그대로(예전: 맨 위층이 한 번 내려앉음)
  bldg(G, 8, 8, 6, 'panel'); const y = G.map[8][8];
  hit(T, 8, 8, 14, {}); hit(T, 8, 8, 9, {}); assert.ok(y.bhp / y.bmax < .3);
  assert.equal(rf(y), 6, '피해만 쌓여서는 위층이 내려앉지 않는다');
  hit(T, 8, 8, 99, {}); assert.equal(y.t, 'rubble', '계속 맞으면 결국 통째로 무너진다');
});

test('한 벽 아래층 기둥이 다 끊기면 그쪽으로 쓰러지고, 위층 붕괴는 아래층을 때려 번질 수 있다 (05o4-struct)', () => {
  const T = loadGame(); seedRandom(T, 2); const G = setup(T);
  bldg(G, 5, 5, 4, 'panel'); const x = G.map[5][5]; x.bhp = x.bmax = 1e4;
  for (let i = 0; i < 60 && x.t === 'bldg'; i++) hit(T, 5, 5, 1, { ax: 5.1 + (i % 9) * .1, az: 9, fl: 0, kg: 20 });
  assert.equal(x.t, 'rubble', '아래층 남쪽 벽이 다 끊겨 무너진다');
  assert.equal(x.cdir, 2, '남쪽(맞은 쪽)으로 쓰러진다');
  // 진행성 붕괴: 위층이 떨어져 이미 약한 아래층이 못 버티면 땅까지
  bldg(G, 9, 9, 5, 'apt'); const y = G.map[9][9]; const st = g(T, 'stOf')(y);
  for (let f = 0; f < 5; f++) { st.i[f] = .45; st.o[f] = [.5, .5, .5, .5]; }
  st.i[3] = 0; st.o[3] = [.05, .05, .05, .05]; g(T, 'stCheck')(9, 9);
  assert.equal(y.t, 'rubble', '4층이 꺾여 떨어진 무게에 약한 아래층이 차례로 무너진다');
  bldg(G, 11, 11, 5, 'apt'); const z = G.map[11][11]; const s2 = g(T, 'stOf')(z);
  s2.i[4] = 0; s2.o[4] = [.05, .05, .05, .05]; g(T, 'stCheck')(11, 11);
  assert.ok(z.t === 'bldg' && z.lost === 1, '튼튼한 아래층은 버티고 맨 위층만 내려앉는다');
});

test('불은 맞은 층에서 시작해 위로 번지고, 목조 주택은 타다 내려앉기도 한다 (05o4-struct)', () => {
  const T = loadGame(); seedRandom(T, 9); const G = setup(T);
  bldg(G, 4, 4, 6, 'panel'); g(T, 'scAs')({ ax: 4.5, az: 8, fl: 3, kg: 3 }, () => T.ignite(4, 4, 1)); const x = G.map[4][4];
  assert.equal(x.fireFl, 3); assert.equal(x.fireLo, 3);
  for (let t = 0; t < 30; t++) T.fireTick(1);
  assert.ok(x.fireFl > 3 && x.fireLo > 2 && x.fireLo <= 3, `위로 빨리 아래로 느리게 ${x.fireLo}~${x.fireFl}`);
  let down = 0; for (let i = 0; i < 12; i++) { bldg(G, 8 + (i / 6 | 0) * 2, 1 + i % 6 * 2, 2, 'house'); T.ignite(8 + (i / 6 | 0) * 2, 1 + i % 6 * 2, 1); }
  for (let t = 0; t < 900 && G.fires.length; t++) T.fireTick(.2);
  for (let i = 0; i < 12; i++) { const y = G.map[8 + (i / 6 | 0) * 2][1 + i % 6 * 2]; if (y.t !== 'bldg' || y.lost) down++; }
  assert.ok(down >= 1 && down <= 11, `목조 주택 12채 중 내려앉음 ${down}`);
});

test('다 탄 건물은 드물게 지붕이 내려앉는다(대부분은 그을린 채 서 있다)', () => {
  const T = loadGame(); seedRandom(T, 6); const G = setup(T); const rf = g(T, 'roofFl');
  for (let i = 0; i < 20; i++) bldg(G, 2 + (i / 10 | 0) * 3, 1 + i % 10 * 2, 4, 'office');
  for (let i = 0; i < 20; i++) T.__get('ignite')(2 + (i / 10 | 0) * 3, 1 + i % 10 * 2, 1);
  for (let t = 0; t < 400 && G.fires.length; t++) T.__get('fireTick')(1);
  let stand = 0, burnt = 0; for (let i = 0; i < 20; i++) { const x = G.map[2 + (i / 10 | 0) * 3][1 + i % 10 * 2]; if (x.t === 'bldg' && rf(x) === 4) stand++; if (x.burnt) burnt++; }
  assert.ok(burnt >= 18, `다 탔다 ${burnt}`);
  assert.ok(stand >= 15, `대부분 4층 그대로 서 있다 ${stand}/20`);
});
