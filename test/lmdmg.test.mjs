// 거점 시설 피해·파괴 (05o5-lmdmg): 빈터 시설 단지도 폭발에 부서지고, 다 부서지면 기능만 꺼지고 점령은 그대로
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const F = (T, n) => T.__get(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.forts = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.objs = []; G.navV = (G.navV || 0) + 1; T.bump();
  return G;
}
const plaza = (G, r, c, owner, name) => {
  for (let a = r; a <= r + 1; a++) for (let b = c; b <= c + 1; b++) G.map[a][b] = { t: 'plaza', owner: a === r && b === c ? owner : null, obj: G.objs.length, smoke: 0 };
  const o = { r, c, name, fp: { r0: r, r1: r + 1, c0: c, c1: c + 1, n: 4 } }; G.objs.push(o); return o;
};
const put = (T, n, type, x, z) => { const u = T.mkUnit(n, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; return u; };

test('스타디움: 폭탄 한 발에 4분의 1쯤 부서지고, 네 발이면 시설 파괴 — 맞은 자리와 잔해 엄폐가 남는다', () => {
  const T = loadGame(); const G = setup(T); const o = plaza(G, 10, 10, 0, '스타디움');
  const bomb = F(T, 'bombHit');
  bomb({ r: 10, c: 10, x: 10.4, z: 10.5, main: true });
  assert.ok(o.lmd && o.lmd.hp > .6 && o.lmd.hp < .85, JSON.stringify(o.lmd));
  assert.equal(o.lmd.h.length, 1, '맞은 자리');
  assert.ok(G.covers.some(c => c.lmd === '스타디움' && c.kind === 'rubble'), '잔해 엄폐');
  for (const [x, z] of [[11.6, 10.4], [10.5, 11.6], [11.5, 11.5]]) bomb({ r: Math.floor(z), c: Math.floor(x), x, z, main: true });
  assert.equal(o.ruin, 1, '파괴됨'); assert.equal(o.lmd.hp, 0);
  assert.ok(F(T, 'objLabel')(o).includes('파괴됨'));
  assert.ok(F(T, 'lmdLevel')(o) >= .999);
});

test('먼 폭발·작은 포탄은 시설을 거의 못 부순다', () => {
  const T = loadGame(); const G = setup(T); const o = plaza(G, 10, 10, 0, '발전소');
  const wb = F(T, 'wrkBlast');
  wb(16, 16, 90);                       // 4칸 넘게 떨어진 폭탄
  assert.ok(!o.lmd, '멀면 피해 없음');
  wb(11, 11, 3.2);                      // 전차 고폭탄 한 발
  assert.ok(o.lmd.hp > .98, '전차 고폭탄 한 발은 1% 남짓');
});

test('다 부서진 발전소는 전력망을 끊고(암전), 거점은 여전히 점령·승점에 든다', () => {
  const T = loadGame(); const G = setup(T); const o = plaza(G, 10, 10, 1, '발전소');
  assert.equal(T.__eval('objGrid()'), true);
  const wb = F(T, 'wrkBlast'); for (let i = 0; i < 6; i++) wb(11, 11, 90);
  assert.equal(o.ruin, 1); assert.equal(T.__eval('objGrid()'), false, '암전');
  assert.equal(F(T, 'objsOf')(1, 'power').length, 0, '기능 꺼짐');
  assert.equal(T.objCount(1), 1, '승점·거점 수에는 그대로');
  // 점령은 된다
  const cap = F(T, 'capTick'), tick = s => { for (let i = 0; i < s * 10; i++) cap(0.1); };
  put(T, 0, 'rifle', 10.5, 10.5); tick(16);
  assert.equal(G.map[10][10].owner, 0, '폐허도 점령');
});

test('무너진 거점 건물(잔해)도 점령할 수 있다', () => {
  const T = loadGame(); const G = setup(T);
  G.map[10][10] = { t: 'rubble', owner: 1, obj: 0, smoke: 0, f: 0, bhp: 0, bmax: 20 };
  const o = { r: 10, c: 10, name: '시청', fp: { r0: 10, r1: 10, c0: 10, c1: 10, n: 1 } }; G.objs.push(o);
  const cap = F(T, 'capTick'), tick = s => { for (let i = 0; i < s * 10; i++) cap(0.1); };
  put(T, 0, 'rifle', 10.5, 10.5); tick(16);
  assert.equal(G.map[10][10].owner, 0);
});

test('다 부서진 시장은 보급을 못 한다', () => {
  const T = loadGame(); const G = setup(T); const o = plaza(G, 10, 10, 0, '중앙시장');
  const u = put(T, 0, 'rifle', 10.5, 10.5); const M = T.__eval('amMax')(u); u.am = M * .2;
  o.ruin = 1; F(T, 'objTick')(1);
  assert.ok(u.am <= M * .2 + 1e-9, '탄약 보충 안 됨');
  o.ruin = 0; F(T, 'objTick')(1);
  assert.ok(u.am > M * .2, '살아 있으면 보충');
});
