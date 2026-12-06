// 묶음 J: 전차 사각(05q-tankarc) · 신관(05q2-fuze) · 건물 붕괴 방향과 연쇄(05q3-fall)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.craters = []; G.fellZ = []; G.debris = []; G.fires = []; G.shells = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[0].cp = 0; G.nats[1].cp = 0; G.nats[0].auto = false; G.nats[1].auto = false;
  G.navV = (G.navV || 0) + 1; T.bump(); seedRandom(T, 5); return G;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; return u; };
const G0 = T => T.G;
const bldg = (G, r, c, f, ks, blk) => { G.map[r][c] = { t: 'bldg', f, bmax: 8 + f * 3, bhp: 8 + f * 3, owner: null, obj: null, smoke: 0, blk: blk ?? r * 100 + c, ks }; G.navV++; };
const inB = (T, u, r, c, fl) => { u.r = r; u.c = c; u.x = c + .5; u.z = r + .5; u.fl = fl; u.flK = T.key(r, c); u.flT = fl; };
// 전차를 동쪽(0°)으로 세운다
const tank = (T, n, x, z) => { const u = put(T, n, 'tank', x, z); u.face = 0; u.hd = 0; u.tf = 0; u.path = []; return u; };

test('주포 부각: 서방(−10°)은 약 6 m, 동구권(−6°)은 약 7 m 안의 쪼그린 보병을 못 쏜다. 뒤쪽(엔진 갑판)은 훨씬 멀다', () => {
  const T = loadGame(); setup(T); const R = F(T, 'tkDeadR');
  const w = tank(T, 0, 5.5, 5.5), e = tank(T, 1, 5.5, 9.5);
  const rw = R(w, 0, .9), re = R(e, 0, .9), rr = R(w, 180, .9);
  assert.ok(rw > .45 && rw < .55, `서방 앞 ${(rw * 12).toFixed(1)} m`);
  assert.ok(re > .55 && re < .65, `동구권 앞 ${(re * 12).toFixed(1)} m`);
  assert.ok(rr > 1.5, `엔진 갑판 위 ${(rr * 12).toFixed(1)} m`);
  assert.ok(R(w, 0, .3) > rw, '엎드린 보병은 더 멀리까지 사각');
});

test('사각 안 보병은 주포·동축이 못 쏘지만 지붕 원격 기관총은 쏜다', () => {
  const T = loadGame(); setup(T); const w = tank(T, 0, 5.5, 5.5);
  const near = put(T, 1, 'rifle', 5.5 + .45, 5.5), far = put(T, 1, 'rifle', 5.5 + 1.2, 5.5), back = put(T, 1, 'rifle', 5.5 - 1.2, 5.5);
  const ok = F(T, 'tkGunOK'), sec = F(T, 'secArcOK');
  assert.equal(ok(w, near, w.x, w.z), false, '바로 앞 5.4 m');
  assert.equal(ok(w, far, w.x, w.z), true, '앞 14 m');
  assert.equal(ok(w, back, w.x, w.z), false, '뒤 14 m: 엔진 갑판 위라 못 숙임');
  assert.equal(T.canHit(w, near), false, '엔진 판정(canHit)도 같다');
  assert.equal(sec(w, { tur: 1 }, near), false, '동축 기관총도 사각');
  assert.equal(sec(w, { id: 'cmd' }, near), true, '차장 원격 기관총은 쏜다');
});

test('위층: 6층 건물 5층의 적은 서방 전차가 3칸에서 쏘지만 동구권(+14°)은 못 쏜다. 1칸에서는 둘 다 못 쏜다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 10, 6, 'panel');
  const foe = put(T, 1, 'rifle', 10.5, 5.5); inB(T, foe, 5, 10, 4);
  const ok = F(T, 'tkGunOK');
  const w4 = tank(T, 0, 7.5, 5.5), e4 = tank(T, 1, 7.5, 5.6), w1 = tank(T, 0, 9.5, 5.5);
  assert.equal(ok(w4, foe, w4.x, w4.z), true, '서방 3칸');
  assert.equal(ok(e4, foe, e4.x, e4.z), false, '동구권 3칸');
  assert.equal(ok(w1, foe, w1.x, w1.z), false, '1칸: 앙각 밖');
});

test('전차는 사각에 붙은 적 보병을 보면 정면을 둔 채 스스로 물러난다', () => {
  const T = loadGame(); const G = setup(T); const w = tank(T, 0, 8.5, 8.5); const foe = put(T, 1, 'rifle', 8.9, 8.5); G.time = 10;
  F(T, 'tkThink')(w, .1);
  assert.ok(w.path.length === 1, '뒤로 가는 길');
  assert.ok(w.path[0][0] < w.x - .5, `적 반대쪽(서쪽)으로 ${w.path[0][0]}`);
  assert.ok(w.rev > G.time, '정면 고정(후진)');
  assert.equal(w._tkDead, foe.id);
});

test('뒤쪽 적을 엔진 갑판 때문에 못 쏘면 멈춘 전차가 차체를 돌린다', () => {
  const T = loadGame(); const G = setup(T); const w = tank(T, 0, 8.5, 8.5); put(T, 1, 'rifle', 7.2, 8.5); G.time = 10;
  const tk = F(T, 'tkThink'); w._tkBk = 0;
  // 사각(1.7칸 안)이라 먼저 물러나니, 물러날 수 없게 막는다
  for (let r = 0; r < T.N; r++) for (let c = 9; c < T.N; c++) G.map[r][c] = { t: 'water', owner: null, obj: null, smoke: 0 };
  G.navV++; T.bump(); const h0 = w.hd;
  for (let i = 0; i < 10; i++) tk(w, .1);
  assert.ok(Math.abs(w.hd - h0) > 10, `차체가 돌았다 ${h0}→${w.hd}`);
});

test('신관: 건물 안 표적은 지연, 개활지 보병은 근접 공중폭발, 동구권 박격포는 근접 신관이 없다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 10, 4, 'panel');
  const a = put(T, 0, 'mortar', 3.5, 5.5), b = put(T, 1, 'mortar', 3.5, 12.5);
  const inside = put(T, 1, 'rifle', 10.5, 5.5); inB(T, inside, 5, 10, 1);
  const open = put(T, 1, 'rifle', 10.5, 12.5), open0 = put(T, 0, 'rifle', 12.5, 14.5);
  const s1 = T.shellLaunch({ x0: 3.5, z0: 5.5, tx: 10.5, tz: 5.5, n: 0, src: a.id, type: 'mortar' });
  const s2 = T.shellLaunch({ x0: 3.5, z0: 5.5, tx: 10.5, tz: 12.5, n: 0, src: a.id, type: 'mortar' });
  const s3 = T.shellLaunch({ x0: 3.5, z0: 12.5, tx: 12.5, tz: 14.5, n: 1, src: b.id, type: 'mortar' });
  assert.equal(s1.fz, 'dly'); assert.equal(s2.fz, 'prx'); assert.equal(s3.fz, 'pd');
  assert.ok(s2.hi && s2.ap > 8, `박격포는 가파르게 (${s2.ap})`);
});

test('근접 공중폭발은 참호 속 보병을 충격 신관보다 훨씬 많이 다치게 한다', () => {
  const casualties = fz => { let n = 0; for (let k = 0; k < 40; k++) {
    const T = loadGame(); const G = setup(T); seedRandom(T, 100 + k); F(T, 'FZ').dud = { pd: 0, dly: 0, prx: 0 };
    T.__eval('trenchAt=()=>true;');
    const u = put(T, 1, 'rifle', 10.5, 10.5); const before = T.__eval(`menOf(G.units[0]).filter(m=>!m.dead&&!m.down).length`);
    const s = { id: 1, x0: 0, z0: 0, h0: 0, x1: 10.7, z1: 10.5, t0: 0, T: 1, ap: 3, n: 0, src: null, type: 'mortar', pw: 1, fz };
    T.__eval('shellBoom')(s, 10.7, 10.5, 0, null, null);
    const after = G.units.includes(u) ? T.__eval(`menOf(G.units[0]).filter(m=>!m.dead&&!m.down).length`) : 0; n += before - after; }
    return n; };
  const pd = casualties('pd'), prx = casualties('prx');
  assert.ok(prx > pd * 1.3, `공중폭발 ${prx} vs 충격 ${pd}`);
});

test('불발탄은 그 자리에 남고, 가까운 공병이 다가가 표시하고 치운다', () => {
  const T = loadGame(); const G = setup(T); const FZ = F(T, 'FZ'); FZ.dud = { pd: 1, dly: 1, prx: 1 };
  const s = { id: 1, x0: 0, z0: 0, h0: 0, x1: 8.5, z1: 8.5, t0: 0, T: 1, ap: 3, n: 1, src: null, type: 'mortar', pw: 1, fz: 'pd' };
  T.__eval('shellBoom')(s, 8.5, 8.5, 0, null, null);
  assert.equal(G.uxo.length, 1, '불발탄 하나'); assert.equal(G.craters.length, 0, '터지지 않았다');
  FZ.dud = { pd: 0, dly: 0, prx: 0 };
  const eng = put(T, 0, 'eng', 10.5, 8.5); G.time = 5;
  for (let i = 0; i < 400 && G.uxo.length; i++) T.rtTick(.1);
  assert.equal(G.uxo.length, 0, '공병이 치웠다');
  assert.ok(Math.hypot(eng.x - 8.5, eng.z - 8.5) < .6, '불발탄 곁까지 갔다');
});

test('길 쪽 벽을 맞아 무너지면 그 길 쪽으로 쓰러지고 잔해도 그쪽에 많다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 8, 8, 6, 'panel'); const x = G.map[8][8];
  const hit = (amt, ctx) => F(T, 'scAs')(ctx, () => T.damageBldg(8, 8, amt));
  for (let i = 0; i < 4; i++) hit(3, { ax: 8.5, az: 12, fl: 0, kg: 3.2 });   // 남쪽 길에서 1층 벽
  hit(x.bhp + x.bmax, { ax: 8.5, az: 12, fl: 0, kg: 3.2 });
  assert.equal(x.t, 'rubble'); assert.equal(x.cdir, 2, '남쪽으로');
  assert.ok(x.ctilt >= 35 && x.ctilt <= 65, `기울기 ${x.ctilt}`);
  const dep = (dr, dc) => G.debris.filter(d => d.r === 8 && d.c === 8 && d.dr === dr && d.dc === dc).reduce((a, d) => a + d.d, 0);
  assert.ok(dep(1, 0) > dep(0, 1) && dep(1, 0) > dep(0, -1), '남쪽 잔해가 가장 깊다');
  assert.equal(dep(-1, 0), 0, '반대쪽(북)은 없다');
});

test('위에서 맞아 무너지면 제자리 팬케이크 붕괴: 사방에 잔해', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 8, 8, 5, 'office'); const x = G.map[8][8];
  F(T, 'scAs')({ x: 8.5, z: 8.5, top: 1, kg: 90 }, () => T.damageBldg(8, 8, x.bhp + x.bmax));
  assert.equal(x.t, 'rubble'); assert.equal(x.cdir, -1);
  const sides = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([a, b]) => G.debris.some(d => d.r === 8 && d.c === 8 && d.dr === a && d.dc === b));
  assert.equal(sides.length, 4);
});

test('같은 블록 옆 칸은 지지를 잃어 연쇄로 무너질 수 있고, 무너진 쪽으로 기운다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 8, 8, 5, 'panel', 7); bldg(G, 8, 9, 5, 'panel', 7); bldg(G, 8, 10, 5, 'panel', 7);
  T.__set('Math', Object.assign(Object.create(Math), { random: () => .01 }));
  F(T, 'scAs')({ x: 8.5, z: 8.5, top: 1, kg: 90 }, () => T.damageBldg(8, 8, 999));
  assert.ok(G._cfq.length >= 1, '옆 칸 차례');
  G.time = (G.time || 0) + 3; F(T, 'cfTick')();
  const y = G.map[8][9]; assert.equal(y.t, 'rubble', '옆 동도 무너짐'); assert.equal(y.cdir, 3, '무너진 칸(서쪽)으로 기움');
});

test('입사각: 측면 장갑에 똑바로 맞으면 평균보다 얇고, 비스듬하면 두껍다', () => {
  const T = loadGame(); setup(T); const v = tank(T, 1, 8.5, 8.5); const obl = F(T, 'pvObl');
  const a = put(T, 0, 'at', 8.5, 11.5), b = put(T, 0, 'at', 10.5, 9.4);
  const r1 = obl(v, a, {}, 'side'), r2 = obl(v, b, {}, 'side');
  assert.ok(r1.k < 1, `수직 ${r1.k}`); assert.ok(r2.k > r1.k, `비스듬 ${r2.k}`);
});
