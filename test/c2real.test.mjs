// 현실 지휘 옵션 (09m-c2real): 꺼지면 명령이 바로, 켜면 지휘소 거리·생존·분대장·공황만큼 늦거나 거부
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(c2) {
  const T = loadGame(); seedRandom(T, 7);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false, c2 });
  const G = T.G; G.units = []; G.props = []; G.covers = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump(); return T;
}
const put = (T, nat, type, r, c) => { const u = T.mkUnit(nat, type, r, c); u.x = c + .5; u.z = r + .5; T.bump(); return u; };
const send = (T, u, x, z) => T.__get('radioSend')(u.nat, [u], 'move', [x, z]);
const moving = u => !!(u.path && u.path.length);
/* 명령이 닿아 움직이기 시작할 때까지 걸린 게임 시간 */
function startT(T, u, x, z) { const t0 = T.G.time; send(T, u, x, z); for (let i = 0; i < 600 && !moving(u); i++) T.rtTick(0.1); return moving(u) ? T.G.time - t0 : Infinity; }

test('꺼짐(기본): 명령이 그 자리에서 닿는다(지연 0)', () => {
  const T = setup(false); assert.equal(T.G.c2, false);
  const u = put(T, 0, 'rifle', 30, 30);
  send(T, u, 5.5, 30.5);
  assert.ok(moving(u), '보내자마자 길이 생겨야 함');
  assert.equal((T.G.rq || []).length, 0);
});

test('켜짐: 지휘소에서 먼 부대가 가까운 부대보다 늦게 움직인다', () => {
  const T = setup(true); assert.equal(T.G.c2, true);
  const h = T.__get('hqOf')(0);
  const near = put(T, 0, 'rifle', Math.floor(h.z), Math.floor(h.x));
  const tn = startT(T, near, near.x, near.z > 18 ? near.z - 4 : near.z + 4);
  const far = put(T, 0, 'rifle', h.z > 18 ? 2 : T.N - 3, h.x > 18 ? 2 : T.N - 3);
  const tf = startT(T, far, far.x, far.z > 18 ? far.z - 4 : far.z + 4);
  assert.ok(tn > 0 && tn < Infinity, `가까운 부대도 무전 시간만큼은 늦다: ${tn}`);
  assert.ok(tf > tn + .5, `먼 부대가 더 늦어야 함: 가까움 ${tn.toFixed(1)}초, 멂 ${tf.toFixed(1)}초`);
});

test('켜짐: 분대장 승계 중이면 끝난 뒤에, 공황 부대는 명령을 거부한다', () => {
  const T = setup(true);
  const h = T.__get('hqOf')(0);
  const a = put(T, 0, 'rifle', Math.floor(h.z), Math.floor(h.x));
  a._lapse = T.G.time + 6;
  const ta = startT(T, a, a.x, a.z > 18 ? a.z - 4 : a.z + 4);
  assert.ok(ta >= 6, `승계(6초) 전에 받음: ${ta}`);
  const b = put(T, 0, 'rifle', Math.floor(h.z), Math.floor(h.x)); b.brk = 1; b.mor = 0;
  send(T, b, b.x, b.z > 18 ? b.z - 6 : b.z + 6); const dest = b.z > 18 ? b.z - 6 : b.z + 6;
  for (let i = 0; i < 60; i++) T.rtTick(0.1);
  assert.ok(!T.__get('radioPend')(b), '대기열에서 빠졌어야 함');
  assert.ok(Math.abs(b.z - dest) > 3, '공황 부대가 명령대로 갔음');
});

test('켜짐: 지휘소가 부서지고 대체 지휘소가 없으면 전령(지휘 두절)으로만 닿는다', () => {
  const T = setup(true); const G = T.G;
  G.base = { 0: { toc: { id: null, lost: 1, at: 1e9 } } };
  const c2Src = T.__eval('c2Src');
  assert.equal(c2Src(0), null);
  const u = put(T, 0, 'rifle', 15, 15);
  const t = startT(T, u, 15.5, 10.5);
  assert.ok(t >= T.__eval('C2R').runner - .2, `전령 시간보다 빨리 닿음: ${t}`);
});
