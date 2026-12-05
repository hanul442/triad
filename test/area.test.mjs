// 구역·블록 단위 장악과 고립 (ATP 3-06.11, 계획 v2 묶음 D · 마스터 명세 M3-2)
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
const plaza = (G, r, c, owner, name = '중앙시장') => { G.map[r][c] = { t: 'plaza', owner, obj: G.objs.length, smoke: 0 }; const o = { r, c, name, fp: { r0: r - 1, r1: r + 1, c0: c - 1, c1: c + 1, n: 9 } }; G.objs.push(o); return o; };
const put = (T, n, type, x, z) => { const u = T.mkUnit(n, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; return u; };

test('구역 점령: 거점 칸을 밟지 않아도 구역 안쪽에 버티면 넘어오고, 구역에 적이 남으면 소탕 전까지 멈춘다', () => {
  const T = loadGame(); const G = setup(T); const o = plaza(G, 15, 15, 1);
  const cap = F(T, 'capTick'), tick = s => { for (let i = 0; i < s * 10; i++) cap(0.1); };
  put(T, 0, 'rifle', 14.2, 14.3);   // 광장 귀퉁이(거점 칸은 15,15)
  const d = put(T, 1, 'mg', 18.6, 15.5);   // 구역(광장 + 2.5칸) 안 바깥쪽
  tick(20); assert.equal(G.map[15][15].owner, 1, '구역에 적이 남아 있으면 다툼');
  assert.ok(T.__get('objLabel')(o).includes('다툼'));
  d.hp = 0; G.units = G.units.filter(u => u !== d); tick(13); assert.equal(G.map[15][15].owner, 0, '소탕하고 버티면 넘어옴');
  assert.ok(T.__get('objLabel')(o).startsWith('OBJ ALPHA'), '목표 부호');
});

test('구역 점령: 주인 없는 거점도 구역에 적이 있으면 바로 확보되지 않는다', () => {
  const T = loadGame(); const G = setup(T); plaza(G, 15, 15, null);
  const cap = F(T, 'capTick'), tick = s => { for (let i = 0; i < s * 10; i++) cap(0.1); };
  const e = put(T, 1, 'rifle', 18.5, 18.5);
  const a = T.mkUnit(0, 'rifle', 15, 15); F(T, 'afterMove')(a);
  assert.equal(G.map[15][15].owner, null, '적이 구역에 있음');
  tick(10); assert.equal(G.map[15][15].owner, null);
  G.units = G.units.filter(u => u !== e); tick(7); assert.equal(G.map[15][15].owner, 0, '소탕 뒤 확보');
  // 적이 없으면 들어서는 순간
  plaza(G, 5, 5, null); const b = T.mkUnit(0, 'rifle', 5, 5); F(T, 'afterMove')(b); assert.equal(G.map[5][5].owner, 0);
});

test('고립: 구역 둘레가 적 땅이면 고립되고, 고립된 거점은 더 빨리 떨어진다', () => {
  const T = loadGame(); const G = setup(T); const o = plaza(G, 15, 15, 1);
  // 둘레를 0번 세력이 에워싼다
  for (const [x, z] of [[11, 11], [15, 10.5], [19.5, 11], [19.5, 15], [19.5, 19.5], [15, 19.6], [11, 19.5], [10.6, 15]]) put(T, 0, 'rifle', x, z);
  const frCalc = F(T, 'frCalc'); for (let i = 0; i < 4; i++) frCalc(null);
  assert.ok(F(T, 'objIsoCalc')(o), '고립');
  G.time = (G.time || 0) + 5; F(T, 'objIsoTick')(); assert.ok(F(T, 'objIso')(o));
  const need = F(T, 'capNeed')(o); assert.ok(need < 12 * .7, `고립된 거점 점령 시간 ${need}`);
  assert.ok(T.__get('objLabel')(o).includes('고립'));
  // 둘레에 1번 세력 부대가 있으면 고립이 아니다
  const G2 = setup(T); const o2 = plaza(G2, 15, 15, 1);
  for (const [x, z] of [[11, 11], [19.5, 19.5], [15, 10.5], [10.6, 15]]) put(T, 1, 'rifle', x, z);
  for (let i = 0; i < 4; i++) frCalc(null);
  assert.ok(!F(T, 'objIsoCalc')(o2));
});

test('발전소: 서 있으면 밤에 거점 블록이 밝고, 부서지면 도시 암전', () => {
  const T = loadGame(); const G = setup(T); const p = plaza(G, 5, 5, 0, '발전소'); plaza(G, 20, 20, 1, '시청');
  const gl = F(T, 'objGridLights'); assert.equal(gl().length, 2);
  G.map[5][5].t = 'rubble'; assert.equal(gl().length, 0); assert.ok(G.blackout);
});
