import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

// 카메라 연출(08v5-cine): 관전 감독 위에 얹은 샷들과 직접 플레이 카메라
function setup(seed = 31) {
  const T = loadGame();
  seedRandom(T, seed);
  let now = 100000;
  T.__set('performance', { now: () => now });
  T.__get('specStart')({ n: 2, size: 's', seed });
  T.__eval('V3.cs={x:10,z:10,yaw:0,pitch:1.1,d:14,gx:10,gz:10,gyaw:0,gd:14}');
  const f = n => T.__get(n);
  const DIR = T.__eval('DIR'), CINE = T.__eval('CINE');
  const tick = ms => { now += ms; f('specCam')(now); };
  const clock = { get now() { return now; }, set now(v) { now = v; } };
  const G = T.G;
  const a = G.units.find(u => u.nat === 0 && !T.UT[u.type].fly && T.UT[u.type].cls === 'inf');
  const b = G.units.find(u => u.nat === 1 && !T.UT[u.type].fly && T.UT[u.type].cls === 'inf');
  const c = Math.floor(T.N / 2);
  for (const [u, dx] of [[a, 0], [b, 7]]) { u.x = c + dx + .5; u.z = c + .5; u.r = c; u.c = c + dx; }
  return { T, f, DIR, CINE, tick, clock, G, a, b, c };
}
function inFrame(T, P, pt, fovDeg, asp) {
  const C = T.__get('dirCamAt')(P);
  let fx = P.x - C.x, fy = P.ly - C.y, fz = P.z - C.z; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  let rx = fz, rz = -fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const vx = pt.x - C.x, vy = pt.y - C.y, vz = pt.z - C.z;
  const w = vx * fx + vy * fy + vz * fz; if (w <= 0) return false;
  const sx = (vx * rx + vz * rz) / w, sy = (vx * ux + vy * uy + vz * uz) / w, t = Math.tan(fovDeg * Math.PI / 360);
  return Math.abs(sx) < t * asp && Math.abs(sy) < t;
}

test('A1·A6: 뉴스가 아닐 때도 넓은 샷에 쏘는 쪽·맞는 쪽이 둘 다 들어오고, 먼 교전은 망원으로 당긴다', () => {
  const { T, f, a, b, tick } = setup(32);
  tick(16);
  for (const k of ['est', 'heli']) for (const dist of [3, 7, 12]) {
    b.x = a.x + dist; b.c = Math.floor(b.x);
    const sh = { k, t0: 0, x: a.x, z: a.z, uid: a.id, tid: b.id, yaw: .4, dir: 1, h: 0, yo: 0, po: 0 };
    const P = f('dirPose')(sh, 0);
    assert.ok(P.pair, '두 부대를 가림 검사에 넣는다');
    if (dist > 7) assert.ok(sh.zk > 1.2, `먼 교전 망원 ${sh.zk}`); else assert.equal(sh.zk, 1);
    const fov = 2 * Math.atan(Math.tan(38 * Math.PI / 360) / sh.zk) * 180 / Math.PI;
    for (const u of [a, b]) assert.ok(inFrame(T, P, { x: u.x, y: .1, z: u.z }, fov, 1.6), `${k} 거리 ${dist}`);
  }
});

test('A2: 보고 있는 곳에서 차량이 격파되면 짧게 느려지고, 40초 안에는 다시 느려지지 않는다', async () => {
  const { T, f, DIR, a, tick, G, clock } = setup(33);
  tick(16); tick(500);
  G.spd = 4;
  const C = DIR.cam;
  f('dirEv')(C.x, C.z, 7, 'killV');
  assert.ok(Math.abs(G.spd - 4 * .35) < 1e-9, `느려짐 ${G.spd}`);
  await new Promise(r => setTimeout(r, 1300));
  assert.equal(G.spd, 4, '1.2초 뒤 원래 배속');
  clock.now += 10000;
  f('dirEv')(C.x, C.z, 7, 'killV');
  assert.equal(G.spd, 4, '40초 안에는 한 번만');
  // 멀리서 난 격파는 느리게 하지 않는다
  clock.now += 60000;
  f('dirEv')(C.x + 30, C.z + 30, 7, 'killV');
  assert.equal(G.spd, 4);
});

test('A3: 여러 발 포탄이 부대 곁에 떨어질 참이면 그 자리를 미리 잡는다', () => {
  const { T, f, DIR, a, b, tick, G } = setup(34);
  tick(16); tick(500);
  const far = DIR.cam.x < T.N / 2 ? T.N - 4 : 4;
  const u = G.units.find(o => o.nat === 1 && !T.UT[o.type].fly);
  u.x = far + .5; u.z = far + .5; u.r = far; u.c = far;
  G.shells = [];
  for (let i = 0; i < 4; i++) G.shells.push({ id: 900 + i, x0: 1, z0: 1, h0: .6, x1: far + .3 * i, z1: far, t0: G.time - .5, T: 3, ap: 3, n: 0, type: 'spg', pw: 1, k: 0 });
  tick(500);
  assert.ok(Math.hypot(DIR.story.x - far, DIR.story.z - far) < 2, `탄착 예상 지점 ${DIR.story.x},${DIR.story.z}`);
  assert.equal(DIR.story.k, 'incoming');
  assert.equal(f('dirCapText')(DIR.story)[0], '포탄 접근');
});

test('A4: 대전차 미사일이 날아가면 미사일 뒤를 따라가다, 맞으면 곧 다음 샷으로 간다', () => {
  const { T, f, DIR, a, tick, G } = setup(35);
  const tank = G.units.find(u => u.nat === 1 && T.UT[u.type].cls === 'veh' && !T.UT[u.type].fly) || G.units.find(u => u.nat === 1 && u !== a);
  if (T.UT[tank.type].cls !== 'veh') tank.type = 'tank';
  tank.x = a.x + 6; tank.z = a.z; tank.r = Math.floor(tank.z); tank.c = Math.floor(tank.x);
  tick(16);
  for (let i = 0; i < 8; i++) { f('dirEv')(a.x, a.z, .35, 'fire', { u: a.id }); tick(500); }
  const m = { id: 7001, x: a.x + .2, z: a.z, h: .6, tgt: tank.id, tx: tank.x, tz: tank.z, n: a.nat, src: a.id, born: G.time, lock: 1 };
  G.missiles = [m];
  tick(100);
  assert.equal(DIR.shot.k, 'trk');
  for (let i = 0; i < 5; i++) { m.x += .8; tick(100); }
  const P = f('dirPose')(DIR.shot, 0);
  assert.ok(Math.abs(P.x - m.x) < 1e-6, '미사일을 본다');
  assert.ok(f('dirCamAt')(P).x < m.x, '미사일 뒤에서');
  G.missiles = [];
  for (let i = 0; i < 30; i++) tick(100);   // 3초
  assert.notEqual(DIR.shot.k, 'trk', '명중 뒤 다음 샷');
});

test('A5: 큰 폭발 직후 근처 병사를 낮은 앵글로 한 번 잡는다', () => {
  const { T, f, DIR, a, b, tick, G, clock } = setup(36);
  tick(16); f('dirShot')({ x: a.x, z: a.z, s: 3, k: 'fire', kw: {}, uid: a.id }, clock.now);   // 전선 샷은 교전이 붙으면 바로 넘어가므로 보통 샷에서 본다
  for (let i = 0; i < 8; i++) tick(400);   // 막 바꾼 화면은 4초까지 그대로 둔다
  const C = DIR.cam;
  a.x = C.x + 1; a.z = C.z; a.r = Math.floor(a.z); a.c = Math.floor(a.x);
  f('dirEv')(C.x, C.z, 3.5, 'boom');
  tick(1000);
  assert.equal(DIR.shot.k, 'low');
  assert.ok(DIR.shot.react);
});

test('A7: 교전이 끝나 조용해지면 그 자리 위를 천천히 미는 숨 고르기 샷을 한 번 넣는다', () => {
  const { T, f, CINE, tick, clock } = setup(37);
  tick(16);
  CINE.hot = { x: 20, z: 20, t: clock.now - 8000, calmed: false };
  T.__set('specHot', () => null);
  const q = f('dirQuiet')();
  assert.equal(q.k, 'calm');
  const q2 = f('dirQuiet')();
  assert.notEqual(q2.k, 'calm', '한 번만');
  const sh = { k: 'calm', t0: 0, x: 20, z: 20, yaw: .3, dir: 1, yo: 0, po: 0 };
  const P1 = f('dirPose')(sh, 1000), P2 = f('dirPose')(sh, 8000);
  assert.equal(P1.yaw, P2.yaw, '돌지 않는다');
  assert.ok(Math.hypot(P2.x - P1.x, P2.z - P1.z) > .5, '옆으로 민다');
});

test('B3: 폭발 흔들림은 폭발 반대쪽으로 밀렸다 제자리로 돌아온다', () => {
  const { T, f, CINE } = setup(38);
  T.__eval('V3.on=true;V3.cs={x:10,z:10,yaw:0,pitch:1.1,d:12,gx:10,gz:10,gyaw:0,gd:12}');
  f('cinePush')(7, 10, .1);   // 왼쪽(서쪽)에서 폭발
  let mx = 0;
  for (let i = 0; i < 6; i++) { const K = f('v3Kick')(1 / 60); mx = Math.max(mx, K.x); }
  assert.ok(mx > 0, '폭발 반대쪽(+x)으로');
  let K = null;
  for (let i = 0; i < 300; i++) K = f('v3Kick')(1 / 60);
  assert.equal(K, null, '멈춘다');
  T.__eval('V3.on=false');
});

test('B4: 가까이 확대할수록 낮게 보고, 멀리서는 그대로다', () => {
  const { T, f } = setup(39);
  T.__eval('DIR.on=false;V3.cine=false;V3.press=false');
  assert.ok(f('v3TiltOff')({ d: 4 }) > .25);
  assert.equal(f('v3TiltOff')({ d: 14 }), 0);
  T.__eval('V3.cine=true');
  assert.equal(f('v3TiltOff')({ d: 4 }), 0, '낮은 시점은 따로');
});

test('B1: 낮은 시점은 고른 부대 뒤에서 표적 쪽을 본다', () => {
  const { T, f, CINE, a, b } = setup(40);
  T.__eval('V3.cine=true');
  CINE.peek = a.id; CINE.peekYaw = null; a.tgt = b.id;
  f('cinePeek')(1 / 60);
  const s = T.__eval('V3.cs');
  const C = T.__get('dirCamAt')({ x: s.gx, z: s.gz, ly: 0, yaw: s.gyaw, pitch: s.pitch, d: s.gd });
  assert.ok(C.x < a.x && b.x > a.x, '표적(동쪽) 반대편 뒤에서');
  assert.ok(s.gx > a.x, '부대 앞쪽을 바라본다');
  T.__eval('V3.cine=false');
});
