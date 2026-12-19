// 후방 배치·대포병·포격 전과·공황 응사·호위 자리 (06z2~06z7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n);
function setup(T) {
  seedRandom(T, 5);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = []; T.G.forts = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.navV = (G.navV || 0) + 1; T.bump();
  return G;
}
const run = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(0.1); };

test('대포병: 우리 부대 곁에 포탄이 떨어지면 쏜 자리를 알고, 쉬는 박격포가 되받아친다', () => {
  const T = loadGame(); const G = setup(T); G.fog = true;
  const foe = T.mkUnit(1, 'mortar', 2, 2); const me = T.mkUnit(0, 'rifle', 20, 20); const mine = T.mkUnit(0, 'mortar', 22, 22); mine.hold = 1;
  T.__eval('LAY.off=1');   // 탐지·반격 판단만 본다(포 돌리고 올리는 시간은 lay.test)
  run(T, .3);
  F(T, 'shellShoot')(foe, me);
  run(T, 6);
  assert.ok((G.nats[0].cbN || 0) >= 1, '쏜 자리를 앎');
  assert.ok((G.nats[0].cbFire || 0) >= 1, '되받아침');
  const shots = (G.shells || []).filter(s => s.n === 0 && Math.hypot(s.x1 - foe.x, s.z1 - foe.z) < 4);
  assert.ok(shots.length >= 1, '적 박격포 쪽으로 쏨');
});

test('포격 전과: 쏜 부대 없는 지원 포격으로 죽어도 부른 세력 전과로 센다', () => {
  const T = loadGame(); const G = setup(T);
  const v = T.mkUnit(1, 'korando', 10, 10); run(T, .2); const k0 = G.nats[0].kills || 0;
  for (let i = 0; i < 6 && G.units.includes(v); i++) { F(T, 'shellBoom')({ src: null, n: 0, type: 'spg', pw: 3, off: 1 }, v.x, v.z, 0); }
  assert.ok(!G.units.includes(v), '부서짐');
  assert.ok((G.nats[0].kills || 0) > k0, '전과');
  assert.ok((G.nats[0].supKills || {}).arty >= 1, '포병 전과');
});

test('지원 차량은 불타는 차 곁에 들이지 않고, 불타는 차 곁 부대는 비켜선다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].cp = 99;
  const sp = T.deploySpots(0, 'sup'); assert.ok(sp.length > 2);
  const r = T.kr(sp[0]), c = T.kc(sp[0]);
  G.cook = [{ t: (G.time || 0) + 30, x: c + .5, z: r + .5, big: 0 }];
  const u = T.buy(0, 'sup', r, c); assert.ok(u, '샀다');
  assert.ok(Math.hypot(u.x - (c + .5), u.z - (r + .5)) >= 1.5, `불타는 차와 떨어짐 ${Math.hypot(u.x - (c + .5), u.z - (r + .5))}`);
  const w = T.mkUnit(0, 'rifle', 12, 12); G.cook.push({ t: (G.time || 0) + 30, x: w.x + .3, z: w.z, big: 0 }); run(T, 4);
  assert.ok(Math.hypot(w.x - (12.8), w.z - 12.5) > 1.3, '비켜섬');
});

test('공황에 빠진 분대도 코앞의 적에게는 응사한다', () => {
  const T = loadGame(); const G = setup(T);
  const u = T.mkUnit(0, 'rifle', 10, 10); const e = T.mkUnit(1, 'rifle', 10, 11); run(T, .2);
  u.brk = 1; u.mor = 5; e.hold = 1; let shot = 0;
  const o = F(T, 'rtShoot'); T.__set('rtShoot', (a, d) => { if (a === u) shot++; return o(a, d); });
  for (let i = 0; i < 60; i++) { u.mor = 5; e.x = u.x + 1.2; e.z = u.z; e.r = Math.floor(e.z); e.c = Math.floor(e.x); T.rtTick(0.1); }   // 적이 계속 붙어 따라온다
  assert.ok(shot > 0, '응사');
});

test('AI끼리 한 판(임무): 오류 없이 돌아간다', () => {
  const T = loadGame();
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'm', seed: 7, fog: true, speed: 0 });
  for (let i = 0; i < 1800 && !T.G.over; i++) T.rtTick(0.1);
  assert.equal((T.G.errs || []).length, 0, (T.G.errs || [])[0]);
});
