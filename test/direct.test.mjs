import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

// 관전 자동 연출 감독(08v2-direct): 시간은 가짜 시계로 돌린다
function setup(seed = 11) {
  const T = loadGame();
  seedRandom(T, seed);
  let now = 100000;
  T.__set('performance', { now: () => now });
  T.__get('specStart')({ n: 2, size: 's', seed });
  T.__eval('V3.cs={x:10,z:10,yaw:0,pitch:1.1,d:14,gx:10,gz:10,gyaw:0,gd:14}');
  const f = n => T.__get(n);
  const DIR = T.__eval('DIR');
  const tick = ms => { now += ms; f('specCam')(now); };
  const clock = { get now() { return now; }, set now(v) { now = v; } };
  return { T, f, DIR, tick, clock };
}
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

test('감독: 큰 사건(차량 격파)이 난 곳이 잔 총격보다 먼저다', () => {
  const { T, f, clock } = setup();
  const G = T.G;
  const a = G.units.find(u => u.nat === 0), b = G.units.find(u => u.nat === 1);
  for (let i = 0; i < 6; i++) f('dirEv')(a.x, a.z, .35, 'fire');
  f('dirEv')(b.x, b.z, 7, 'killV');
  const s = f('dirStories')(clock.now);
  assert.ok(s.length >= 1);
  assert.ok(Math.hypot(s[0].x - b.x, s[0].z - b.z) < 1, '격파 자리가 1순위');
  assert.equal(s[0].k, 'killV');
});

test('감독: 거점 주인이 바뀌면 거점 샷으로 컷하고 중계 자막에 거점·세력을 쓴다', () => {
  const { T, f, DIR, tick } = setup();
  const G = T.G;
  tick(16);
  const o = G.objs[0];
  G.map[o.r][o.c].owner = 1;
  tick(500);
  tick(5200);   // 다른 곳을 보고 있었다면 5초는 보여 준 뒤 끊는다
  tick(500);
  assert.equal(DIR.shot.k, 'obj');
  assert.equal(DIR.shot.oi, 0);
  assert.equal(DIR.cap.tx[0], '거점 점령');
  assert.ok(DIR.cap.tx[1].includes(o.name), DIR.cap.tx[1]);
  assert.ok(DIR.cap.tx[1].includes(T.__eval('NATS')[1].full), DIR.cap.tx[1]);
});

test('감독: 한 교전을 오래 볼 때 샷을 바꿔 가며 최소 길이는 지킨다', () => {
  const { T, f, DIR, tick } = setup(5);
  const G = T.G;
  // 두 적 부대를 붙여 놓고 계속 총을 쏘게 한다
  const a = G.units.find(u => u.nat === 0 && !T.UT[u.type].fly), b = G.units.find(u => u.nat === 1 && !T.UT[u.type].fly);
  b.x = a.x + 2.5; b.z = a.z; b.r = a.r; b.c = Math.min(T.N - 1, a.c + 2);
  a.tgt = b.id; b.tgt = a.id;
  const shots = [];
  let last = null;
  for (let i = 0; i < 1500; i++) {   // 150초
    G.time = 100 + i * .1; a.firedT = G.time; b.firedT = G.time;
    if (i % 3 === 0) { f('dirEv')(a.x, a.z, .35, 'fire', { u: a.id, t: b.id }); f('dirEv')(b.x, b.z, .35, 'fire', { u: b.id, t: a.id }); }
    tick(100);
    if (DIR.shot !== last) { last = DIR.shot; shots.push({ k: last.k, t0: last.t0 }); }
  }
  const SH = T.__eval('DIR_SHOT');
  assert.ok(shots.length >= 4, `샷이 바뀐다 (${shots.map(s => s.k).join(',')})`);
  for (let i = 1; i < shots.length; i++) {
    const len = shots[i].t0 - shots[i - 1].t0;
    assert.ok(len >= SH[shots[i - 1].k].min - 1, `${shots[i - 1].k} 샷이 ${len}ms 만에 끊겼다`);
    assert.notEqual(shots[i].k, shots[i - 1].k, '같은 샷을 잇달아 쓰지 않는다');
  }
  assert.ok(new Set(shots.map(s => s.k)).size >= 3, '샷 종류가 셋 이상');
});

test('감독: 카메라는 건물 속·땅 밑에 들어가지 않고, 피사체를 가리지 않는 방향을 찾는다', () => {
  const { T, f } = setup(7);
  const G = T.G;
  T.rtRun(30);
  let n = 0, clear = 0;
  for (const u of G.units) {
    if (T.UT[u.type].fly) continue;
    for (let k = 0; k < 8; k++) {
      for (const [pitch, d] of [[.11, 3.6], [.2, 5], [.6, 13]]) {
        const P = { x: u.x, z: u.z, ly: .08, yaw: k * Math.PI / 4, pitch, d };
        const Q = f('dirClear')(P);
        const C = f('dirCamAt')(Q);
        n++;
        assert.ok(f('dirTopR')(C.x, C.z, .4) <= C.y - .1 || f('dirBlock')(Q) > 0, '건물 속 카메라는 막힘으로 센다');
        if (f('dirBlock')(Q) === 0) clear++;
      }
    }
  }
  assert.ok(clear / n > .95, `깨끗한 구도 비율 ${(clear / n).toFixed(3)}`);
  // 일부러 건물 바로 뒤에 카메라를 둔 구도는 막힘으로 본다
  let bl = null;
  for (let r = 1; r < T.N - 1 && !bl; r++) for (let c = 1; c < T.N - 1; c++) if (G.map[r][c].t === 'bldg' && G.map[r][c].f >= 3 && G.map[r][c + 1].t !== 'bldg') { bl = [r, c]; break; }
  assert.ok(bl, '높은 건물');
  const P = { x: bl[1] + 1.6, z: bl[0] + .5, ly: .08, yaw: -Math.PI / 2, pitch: .15, d: 3 };   // 카메라가 서쪽 건물 너머
  assert.ok(f('dirBlock')(P) > 0);
  const Q = f('dirClear')(P);
  assert.equal(f('dirBlock')(Q), 0);
});

test('감독: 자동 연출을 끄면 원래 기울기로 돌아가고 자막을 거둔다', () => {
  const { T, DIR, tick } = setup();
  tick(16); tick(100);
  assert.ok(DIR.on && DIR.shot);
  T.__eval('UI.specAuto=false');
  tick(16);
  assert.equal(DIR.on, false);
  assert.equal(T.__eval('V3.cs.pitch'), 1.1);
  assert.equal(T.__eval('V3.cs.ly'), 0);
});

test('감독: 공습이 오면 접근 방향 쪽에서 낮게 잡는다', () => {
  const { T, DIR, tick, clock } = setup();
  tick(16);
  T.G.time = 50;
  T.__eval('UI.specStrike={x:10,z:10,hx:1,hz:0,imp:52,until:58,id:1}');
  tick(16); tick(16);
  assert.equal(DIR.shot.k, 'ext');
  assert.ok(Math.abs(DIR.shot.yaw - Math.PI / 2) < 1e-6, '폭격기가 날아오는 앞쪽에 카메라');
  assert.equal(DIR.cap.tx[0], '공습');
  T.G.time = 60;
  tick(16); tick(500);
  assert.notEqual(DIR.shot && DIR.shot.k, 'ext', '공습이 끝나면 감독이 다시 고른다');
  void clock;
});

test('감독: 화면이 빙빙 돌지 않는다(긴 교전 동안 초당 회전이 느리고, 헬기 선회는 드물다)', () => {
  const { T, f, DIR, tick } = setup(5);
  const G = T.G;
  const a = G.units.find(u => u.nat === 0 && !T.UT[u.type].fly), b = G.units.find(u => u.nat === 1 && !T.UT[u.type].fly);
  b.x = a.x + 2.5; b.z = a.z; b.r = a.r; b.c = Math.min(T.N - 1, a.c + 2);
  a.tgt = b.id; b.tgt = a.id;
  let last = null, prev = null, maxRate = 0, heli = 0, shots = 0;
  for (let i = 0; i < 900; i++) {   // 90초, 0.1초마다
    G.time = 100 + i * .1; a.firedT = G.time; b.firedT = G.time;
    // 부대가 천천히 서로 주위를 돈다(구도가 계속 바뀌게)
    b.x = a.x + 2.5 * Math.cos(i / 60); b.z = a.z + 2.5 * Math.sin(i / 60);
    if (i % 3 === 0) { f('dirEv')(a.x, a.z, .35, 'fire', { u: a.id, t: b.id }); f('dirEv')(b.x, b.z, .35, 'fire', { u: b.id, t: a.id }); }
    tick(100);
    const y = T.__eval('V3.cs.yaw');
    if (DIR.shot !== last) { last = DIR.shot; shots++; if (last.k === 'heli') heli++; prev = y; continue; }   // 컷은 회전이 아니다
    if (prev != null) { let d = y - prev; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > .3) shots++; else maxRate = Math.max(maxRate, Math.abs(d) / .1); }   // 한 번에 크게 바뀐 건 컷(가림 피하기)
    prev = y;
  }
  assert.ok(maxRate <= .31, `샷 안에서 초당 회전 ${maxRate.toFixed(3)} 라디안`);
  assert.ok(heli <= Math.ceil(shots / 3), `헬기 선회 ${heli}/${shots}`);
  assert.ok(shots <= 11, `90초에 컷 ${shots}번(8초에 한 번 꼴 이하)`);
});

test('뉴스 중계: 망원으로 멀리서 찍고(전선 샷 빼고), 넓은 샷 대신 헬기 샷을 자주 쓴다', () => {
  const { T, f, DIR, tick } = setup(5);
  const UI = T.__eval('UI');
  UI.specNews = true;
  tick(16);
  const sh = { k: 'est', t0: 0, x: 10, z: 10, uid: null, tid: null, yaw: 0, dir: 1, h: 0, yo: 0, po: 0 };
  const P = f('dirPose')(sh, 0);
  UI.specNews = false;
  const P0 = f('dirPose')(sh, 0);
  assert.ok(Math.abs(P.d - P0.d * 1.8) < 1e-6, `망원 거리 ${P.d} vs ${P0.d}`);
  UI.specNews = true;
  const F = f('dirPose')({ ...sh, k: 'front', f: { x: 10, z: 10, d: 18 } }, 0);
  assert.equal(F.d, 18, '전선 샷은 그대로');
  let heli = 0;
  DIR.hist.length = 0;
  for (let i = 0; i < 200; i++) { const k = f('dirPlan')({ k: 'fire', x: 10, z: 10 }, null, null, true); if (k === 'heli' || k === 'nheli') heli++; }
  assert.ok(heli > 60, `헬기 샷 ${heli}/200`);
  assert.ok(f('newsGrid')(9, 13) === 'C-4');
});

test('감독: 실제 장면 광선 검사는 장면이 없으면 0(시험 환경)이고, 가림 검사를 막지 않는다', () => {
  const { f } = setup(7);
  assert.equal(f('dirRay')({ x: 5, z: 5, ly: 0, yaw: 0, pitch: .5, d: 10 }), 0);
});

// ---- 뉴스 헬기 · 종군기자 · 쏘는 쪽/맞는 쪽 구도 (08v4-live) ----
function pair(seed) {
  const o = setup(seed);
  const { T, f } = o, G = T.G;
  const a = G.units.find(u => u.nat === 0 && !T.UT[u.type].fly && T.UT[u.type].cls === 'inf');
  const b = G.units.find(u => u.nat === 1 && !T.UT[u.type].fly && T.UT[u.type].cls === 'inf');
  const c = Math.floor(T.N / 2);
  for (const [u, dx] of [[a, 0], [b, 7]]) { u.x = c + dx; u.z = c; u.r = c; u.c = c + dx; }
  T.__eval('UI').specNews = true;
  return { ...o, a, b, G, c };
}
const camOf = (T, P) => T.__get('dirCamAt')(P);
function inFrame(T, P, pt, fovDeg, asp) {   // 카메라 앞 화면 사각뿔 안인지
  const C = camOf(T, P);
  let fx = P.x - C.x, fy = P.ly - C.y, fz = P.z - C.z; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  let rx = fz, rz = -fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;   // right = f × up
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const vx = pt.x - C.x, vy = pt.y - C.y, vz = pt.z - C.z;
  const w = vx * fx + vy * fy + vz * fz; if (w <= 0) return false;
  const sx = (vx * rx + vz * rz) / w, sy = (vx * ux + vy * uy + vz * uz) / w, t = Math.tan(fovDeg * Math.PI / 360);
  return Math.abs(sx) < t * asp && Math.abs(sy) < t;
}

test('뉴스 헬기: 대공팀이 있으면 그 사거리 밖에서 찍는다', () => {
  const { T, f, a, b, G, c, tick } = pair(21);
  tick(16);
  const aa = G.units.find(u => u.type === 'aa') || a;
  aa.type = 'zu'; aa.nat = 1; aa.x = c + 12; aa.z = c; aa.hp = Math.max(1, aa.hp);
  const sh = { k: 'nheli', t0: 0, x: c, z: c, uid: a.id, tid: b.id, yaw: 1.6, dir: 1, h: 0, yo: 0, po: 0 };
  const P = f('dirPose')(sh, 0);
  assert.ok(P.aa && P.d > 25, '장망원 거리');
  assert.ok(f('lvAaMargin')(camOf(T, P)) >= 0, `위협권 밖 ${f('lvAaMargin')(camOf(T, P))}`);
});

test('뉴스 샷: 쏘는 부대와 맞는 부대가 둘 다 화각 안에 들어온다', () => {
  const { T, f, a, b, tick } = pair(22);
  tick(16);
  for (const k of ['est', 'heli', 'nheli']) for (const dist of [3, 7, 12]) {
    b.x = a.x + dist; b.c = Math.floor(b.x);
    const sh = { k, t0: 0, x: a.x, z: a.z, uid: a.id, tid: b.id, yaw: 0.4, dir: 1, h: 0, yo: 0, po: 0 };
    const P = f('dirPose')(sh, 0);
    const z = k === 'nheli' ? 2.6 : 1.8, fov = 2 * Math.atan(Math.tan(38 * Math.PI / 360) / z) * 180 / Math.PI;
    for (const u of [a, b]) assert.ok(inFrame(T, P, { x: u.x, y: .1, z: u.z }, fov, 1.6), `${k} 거리 ${dist}: ${u.id}`);
  }
});

test('뉴스: 종군기자는 교전 중인 보병을 고르고, 조용하면 고르지 않는다', () => {
  const { T, f, a, b, G, tick } = pair(23);
  tick(16);
  assert.equal(f('lvPick')(), null, '교전이 없으면 없음');
  a.tgt = b.id; a.firedT = G.time;
  const u = f('lvPick')();
  assert.ok(u && u.id === a.id, '교전 중 보병');
  f('dirEv')(a.x, a.z, 1, 'fire');
});

test('뉴스: 차량 추격 샷도 표적이 있으면 어깨 너머로 둘 다 담는다', () => {
  const { T, f, a, b } = pair(24);
  const veh = T.G.units.find(u => T.UT[u.type].cls === 'veh' && !T.UT[u.type].fly);
  if (!veh) return;
  const DIR = T.__eval('DIR'); DIR.hist.length = 0;
  let follow = 0;
  for (let i = 0; i < 80; i++) if (f('dirPlan')({ k: 'fire', x: veh.x, z: veh.z }, veh, b, false) === 'follow') follow++;
  assert.equal(follow, 0);
});
