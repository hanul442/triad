// 맞은 대로 부서지는 외벽 (05o5-break.js 시뮬, 07zw5-break.js 계획)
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
const recBays = T => { T.__eval('globalThis.__bays=[];FXH.bay=(r,c,b)=>__bays.push(JSON.parse(JSON.stringify(b)))'); return () => T.__eval('__bays'); };
const hit = (T, r, c, amt, ctx) => g(T, 'scAs')(ctx, () => T.damageBldg(r, c, amt));

test('구멍마다 맞힌 방식을 적는다: 직사(쏜 쪽으로 비스듬함)·위에서·바깥 폭발', () => {
  const T = loadGame(); seedRandom(T, 1); const G = setup(T); bldg(G, 5, 5, 6, 'office');
  const x = G.map[5][5]; T.__eval('BRK').off = 1;
  hit(T, 5, 5, 2, { ax: 7.5, az: 10, fl: 2, kg: 3.2 });   // 남동쪽에서 남쪽 벽을 비스듬히
  const q = x.scar[0]; assert.equal(q.v, 'd'); assert.equal(q.s, 2); assert.ok(q.a > .3, `동쪽에서 비스듬히 a=${q.a}`);
  hit(T, 5, 5, 2, { x: 5.5, z: 5.5, h: 6, top: 1, kg: 7 });
  assert.ok(x.scar.some(s => s.v === 't'), '위에서 떨어진 포탄');
  hit(T, 5, 5, 2, { x: 4.6, z: 5.5, kg: 20 });
  assert.ok(x.scar.some(s => s.v === 'b' && s.s === 3), '서쪽 벽 앞 폭발');
});

test('큰 구멍이 그 벽 기둥 줄을 끊으면 구멍 위 외벽이 지붕까지 길로 떨어진다(부분 붕괴), 위층 그 벽은 약해진다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T); bldg(G, 5, 5, 6, 'panel');
  const x = G.map[5][5]; x.bhp = x.bmax = 1e4;
  const bays = recBays(T); const st = g(T, 'stOf')(x);
  let before = null;
  for (let i = 0; i < 20 && !bays().length; i++) { before = st.o.map(o => o[2]); hit(T, 5, 5, 2, { ax: 5.45 + (i % 3) * .04, az: 10, fl: 2, kg: 15 }); }
  assert.ok(bays().length >= 1, '외벽이 떨어졌다');
  const b = bays()[0]; assert.equal(b.s, 2, '맞은 남쪽 벽'); assert.ok(b.fl >= 2 && b.fl <= 3, `맞은 층부터 위 fl=${b.fl}`); assert.ok(b.t1 > b.t0);
  if (x.t === 'bldg' && !x.lost) assert.ok(st.o[b.fl + 1][2] < before[b.fl + 1], '떨어진 외벽 위층 그 벽 힘이 줄었다');
  assert.ok(G.debris.some(d => d.r === 5 && d.c === 5 && d.dr === 1), '남쪽 길에 잔해');
});

test('모서리 기둥이 끊기면 옆 면 그 모서리도 함께 떨어진다', () => {
  const T = loadGame(); seedRandom(T, 7); const G = setup(T); bldg(G, 5, 5, 5, 'panel');
  const x = G.map[5][5]; x.bhp = x.bmax = 1e4;
  const bays = recBays(T);
  for (let i = 0; i < 20 && x.t === 'bldg' && !bays().some(b => b.s === 1); i++) hit(T, 5, 5, 2, { ax: 5.97, az: 10, fl: 1, kg: 20 });
  assert.ok(bays().some(b => b.s === 2 && b.t1 === 1), `남쪽 면 동쪽 끝까지 ${JSON.stringify(bays())}`);
  assert.ok(bays().some(b => b.s === 1 && b.t1 === 1), '동쪽 면의 남쪽 끝도');
});

test('외벽이 떨어진 벽을 계속 맞히면 그 층이 꺾여 무너진다(05o4 뼈대 판정으로 이어짐)', () => {
  const T = loadGame(); seedRandom(T, 9); const G = setup(T); bldg(G, 5, 5, 5, 'apt');
  const x = G.map[5][5]; x.bhp = x.bmax = 1e4;
  const bays = recBays(T);
  for (let i = 0; i < 200 && x.t === 'bldg' && !x.lost; i++) hit(T, 5, 5, 2, { ax: 5.2 + (i % 7) * .1, az: 10, fl: i % 2, kg: 15 });
  assert.ok(bays().length >= 1, '먼저 외벽이 떨어진다');
  assert.ok(x.t === 'rubble' || x.lost >= 1, `결국 무너진다 t=${x.t} lost=${x.lost}`);
});

test('BRK.off면 외벽이 떨어지지 않는다(측정용)', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T); bldg(G, 5, 5, 6, 'panel');
  const x = G.map[5][5]; x.bhp = x.bmax = 1e4; T.__eval('BRK').off = 1;
  for (let i = 0; i < 12; i++) hit(T, 5, 5, 2, { ax: 5.45 + (i % 3) * .04, az: 10, fl: 2, kg: 15 });
  assert.ok(!x.bay);
});

test('화면 계획: 구멍 자리는 높이 띠마다 뚫린 구간이 생기고, 그 자리 장식은 걸러진다', () => {
  const T = loadGame(); seedRandom(T, 1); const G = setup(T); bldg(G, 5, 5, 6, 'panel');
  const x = G.map[5][5]; x.scar = [{ s: 2, t: .5, u: .5, fl: 2, R: .1, kg: 3.2, v: 'd', a: 0 }];
  const P = g(T, 'brkPlanTile')(5, 5);
  assert.ok(P && P.sides[2], '남쪽 면 계획');
  const S = P.sides[2]; assert.ok(S.rows.length >= 4, `띠 ${S.rows.length}`);
  const yc = .06 + 2.45 * .32; const mid = S.rows.find(R => R.y0 <= yc && R.y1 >= yc);
  assert.ok(mid && mid.sp.length === 1 && mid.iv[0][0] < 5.5 && mid.iv[0][1] > 5.5, '구멍 가운데가 뚫렸다');
  assert.ok(!P.sides[0] && !P.sides[1] && !P.sides[3], '다른 면은 그대로');
  T.__eval(`BRKP=new Map([[${P.k},brkPlanTile(5,5)]])`);
  const inCut = g(T, 'brkInCut');
  assert.equal(inCut(P.k, 5.5, yc, S.plane + .03), true, '구멍 앞 장식은 거른다');
  assert.equal(inCut(P.k, 5.12, .1, S.plane + .03), false, '구멍 밖은 그대로');
  // 떨어진 외벽: 지붕까지 뚫림
  x.bay = [{ s: 2, t0: .2, t1: .6, fl: 3, v: 'd' }];
  const P2 = g(T, 'brkPlanTile')(5, 5); const top = P2.top;
  const last = P2.sides[2].rows.at(-1); assert.ok(Math.abs(last.y1 - top) < 1e-6 && last.sp.some(o => o.a0 < 5.4 && o.b0 > 5.4), '지붕 밑까지 외벽이 없다');
});
