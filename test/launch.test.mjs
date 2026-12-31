// 자동 연출의 미사일 발사(08v6-launch)와 큰 지도 시작 멈춤 줄이기(05m3-ccp 색인)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(seed, kind) {
  const T = loadGame(); seedRandom(T, seed);
  let now = 100000; T.__set('performance', { now: () => now });
  T.__get('specStart')({ size: 's', seed });
  T.__eval('V3.cs={x:10,z:10,yaw:0,pitch:1.1,d:14,gx:10,gz:10,gyaw:0,gd:14}');
  const G = T.G, DIR = T.__eval('DIR');
  for (let i = 0; i < 50; i++) T.rtTick(.1);
  const f = T.__get('baseF')(0, 'tel'); assert.ok(f, '발사 차량이 있다'); f.prog = 1;
  const c = Math.floor(T.N / 2), t = G.time;
  f.tl = { st: 'erect', hx: f.x, hz: f.z, am: 2, rl: 0, ang: 0, hd: 0, s: 0, t: t + 8, job: { kind, r: c, c, t0: t } };
  const seen = [];
  const step = (n = 1) => { for (let i = 0; i < n; i++) { now += 100; T.rtTick(.1); T.__get('specCam')(now); const s = DIR.shot; if (s && seen.at(-1) !== s.k) seen.push(s.k); } };
  return { T, G, DIR, f, c, step, seen };
}

for (const kind of ['tbm', 'cruise']) test(`미사일 발사: 쏘기 전에 발사 차량으로 가서, 솟는 미사일을 따라가고, 떨어질 곳으로 넘어간다 (${kind})`, () => {
  const { G, DIR, f, c, step } = setup(41, kind);
  step(20); assert.notEqual(DIR.shot && DIR.shot.k, 'tel', '5초 넘게 남았으면 아직 아니다');
  step(30); assert.equal(DIR.shot.k, 'tel'); assert.equal(f.tl.st, 'erect', '쏘기 전에 도착');
  assert.ok(Math.hypot(DIR.cam.x - f.x, DIR.cam.z - f.z) < .5, '발사 차량을 본다');
  const cam0 = DIR.shot.C;
  let n = 0; while (!DIR.shot.j && n++ < 100) step();
  assert.ok(DIR.shot.j, '발사를 알아챈다');
  const y0 = DIR.cam.ly; step(18);
  assert.equal(DIR.shot.k, 'tel'); assert.equal(DIR.shot.C, cam0, '카메라는 선 자리를 지킨다');
  if (kind === 'tbm') { assert.ok(DIR.cam.ly > y0 + 2, '솟는 미사일을 따라 올려다본다'); assert.ok(DIR.cam.pitch < 0); }
  else assert.ok(Math.hypot(DIR.cam.x - f.x, DIR.cam.z - f.z) > 1, '표적으로 나는 미사일을 따라간다');
  step(16); assert.notEqual(DIR.shot.k, 'tel');
  assert.ok(Math.hypot(DIR.story.x - c - .5, DIR.story.z - c - .5) < 1, '떨어질 곳으로');
});

test('미사일 발사: 쏘기 전에 발사 차량이 부서지면 다른 장면으로 넘어간다', () => {
  const { G, DIR, f, step } = setup(42, 'tbm');
  step(45); assert.equal(DIR.shot.k, 'tel');
  G.forts.splice(G.forts.indexOf(f), 1); step(6);
  assert.notEqual(DIR.shot && DIR.shot.k, 'tel');
});

test('환자집결지: 색인으로 고른 자리는 전부 훑어 고른 자리와 같다', () => {
  for (const seed of [3, 8]) {
    const T = loadGame(); seedRandom(T, seed);
    T.newGame({ slots: ['ai', 'ai'], size: 'm', fog: true, speed: 0, seed });
    for (const n of [0, 1]) {
      const fast = T.__eval(`JSON.stringify(ccpPick(${n}))`), slow = T.__eval(`(CCP.ix=null,JSON.stringify(ccpPickIn(${n})))`);
      assert.equal(fast, slow);
    }
  }
});
