// 포·총을 표적 쪽으로 돌리고 올린 뒤에만 쏜다(06zt-lay)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, seed = 3) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed, fog: false });
  const G = T.G; for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1); G.units = []; T.bump(); return G;
}
// 둘레가 트인 빈 땅 한 칸과 그 서쪽 D칸 빈 땅
function openPair(T, D) {
  const G = T.G, N = T.N;
  for (let r = 3; r < N - 3; r++) for (let c = D + 2; c < N - 3; c++) {
    const x0 = G.map[r][c]; const ok = x0.t !== 'bldg' && x0.t !== 'water';
    const e = G.map[r][c - D]; if (!ok || e.t === 'bldg' || e.t === 'water') continue;
    if (F(T, 'maskHit')('spg', c + .5, r + .5, .3, c - D + .5, r + .5)) continue;
    return [r, c];
  }
  return null;
}

test('자주포: 등 뒤 표적은 포탑을 돌리고 포신을 올린 뒤에 쏜다', () => {
  const T = loadGame(); const G = setup(T); const D = F(T, 'UT').spg.rng[0] + 2; const p = openPair(T, D); assert.ok(p, '시험 자리');
  const [r, c] = p; const g = T.mkUnit(0, 'spg', r, c); g.path = []; g.man = 0; g.hd = g.tf = g.face = 0; /* 동쪽을 본다 */
  const e = T.mkUnit(1, 'rifle', r, c - D); e.path = []; e.hold = true; T.bump();
  const s0 = (G.shells || []).length; T.rtShoot(g, e);
  assert.equal((G.shells || []).length, s0, '바로 쏘지 않는다');
  let tFire = null; const t0 = G.time;
  for (let i = 0; i < 400 && tFire == null; i++) { T.rtTick(.1); G.units = G.units.filter(u => u === g || u === e); e.hp = Math.max(e.hp, 1); e.path = [];
    if ((G.shells || []).some(s => s.src === g.id)) tFire = G.time - t0; }
  assert.ok(tFire != null, '결국 쏜다');
  assert.ok(Math.abs(F(T, 'vDiff')(g.tf, 180)) <= 8, '포탑이 서쪽으로 돌았다: ' + g.tf);
  assert.ok(g._ly.el > 10, '포신을 올렸다: ' + g._ly.el);
  assert.ok(tFire >= 180 / F(T, 'VEH').spg.trav, '돌리는 시간만큼 늦게: ' + tFire);
});

test('대포병·표적 사격 두 발은 한꺼번에가 아니라 장전 간격을 두고 나간다', () => {
  const T = loadGame(); const G = setup(T); const D = F(T, 'UT').spg.rng[0] + 2; const p = openPair(T, D); assert.ok(p);
  const [r, c] = p; const g = T.mkUnit(0, 'spg', r, c); g.path = []; g.man = 0; g.hold = true; g.hd = g.tf = g.face = 180;
  const d = { x: c - D + .5, z: r + .5, r, c: c - D, id: null, nat: 1, type: 'fort' };
  T.__get('shellShoot')(g, d); T.__get('shellShoot')(g, d);
  const times = []; const seen = new Set();
  for (let i = 0; i < 400 && times.length < 2; i++) { T.rtTick(.1); G.units = G.units.filter(u => u === g);
    for (const s of G.shells || []) if (s.src === g.id && !seen.has(s.id)) { seen.add(s.id); times.push(G.time); } }
  assert.equal(times.length, 2, '두 발 다 나간다');
  assert.ok(times[1] - times[0] >= F(T, 'LAY').gun.spg.gap - .15, '간격: ' + (times[1] - times[0]));
});

test('소총분대: 등 뒤 적은 돌아선 뒤에 쏘고, 그동안 병사들이 몸을 돌린다', () => {
  const T = loadGame(); const G = setup(T); const p = openPair(T, 3); assert.ok(p);
  const [r, c] = p; const a = T.mkUnit(0, 'rifle', r, c); a.path = []; a.hold = true; a.face = 0;
  const e = T.mkUnit(1, 'rifle', r, c - 3); e.path = []; e.hold = true; T.bump();
  const hp0 = e.hp; const v = T.rtShoot(a, e);
  assert.equal(v, 0, '돌아서는 중엔 쏘지 않는다'); assert.equal(e.hp, hp0);
  assert.ok(a._mt && a._mt.ready - G.time >= 180 / F(T, 'LAY').man.def.r, '돌아서는 시간');
  const rd = a._mt.ready, t0 = G.time; let fT = null, look = false;
  for (let i = 0; i < 30; i++) { T.rtTick(.1); e.hp = Math.max(e.hp, 1); if (fT == null && a.firedT > t0) fT = a.firedT;
    if (G.time < rd && (a._men || []).filter(m => !m.down).some(m => Math.cos(m.f) < -.5)) look = true; }
  assert.ok(look, '쏘기 전에 병사들이 서쪽(표적 쪽)으로 몸을 돌린다');
  if (fT != null) assert.ok(fT >= rd - .11, '다 돌아선 뒤에 쏜다: ' + fT + ' / ' + rd);
});

test('같은 쪽을 보고 있으면 기다리지 않고 바로 쏜다', () => {
  const T = loadGame(); const G = setup(T); const p = openPair(T, 3); assert.ok(p);
  const [r, c] = p; const a = T.mkUnit(0, 'rifle', r, c); a.path = []; a.hold = true; a.face = 180;
  const e = T.mkUnit(1, 'rifle', r, c - 3); e.path = []; e.hold = true; T.bump();
  T.rtShoot(a, e); assert.ok(!a._mt && a._mBlk == null, '돌아서기 대기 없이 그대로 쏜다');
});

test('화력진지 포격: 포를 표적 방위·사각으로 돌리는 시간만큼 포탄이 늦게 나간다', () => {
  const T = loadGame(); const G = setup(T);
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 3 ? 0 : null; });
  const sp = F(T, 'baseSpot')(0, 'fbat', F(T, 'baseOthers')(0, 'fbat')); assert.ok(sp);
  const f = F(T, 'baseMake')(0, 'fbat', sp, 1); G.base[0].fbat = { id: f.id, n: 0, at: 0, needObj: 0, _last: { x: f.x, z: f.z } };
  // 포가 표적 반대쪽을 보게
  const tr = Math.min(T.N - 2, Math.max(1, Math.floor(f.z))), tc = f.x > T.N / 2 ? 1 : T.N - 2;
  const away = F(T, 'vDeg')(f.x - (tc + .5), f.z - (tr + .5));
  f._ly = { a0: away, e0: 10, a1: away, e1: 10, t0: 0, t1: 0, c: away };
  const L0 = (G.shells || []).length; T.__get('shellBarrage')(0, tr, tc, 3, 1);
  const S = (G.shells || []).slice(L0).filter(s => s.fb === f.id); assert.ok(S.length, '진지에서 쏜다');
  assert.ok(Math.min(...S.map(s => s.t0)) - G.time >= F(T, 'LAY').gun.fbat.shiftT, '포가를 옮겨 돌리는 시간만큼 늦다');
  const C = F(T, 'layFbCur')(f); assert.ok(Math.abs(F(T, 'vDiff')(C.a, away)) < 5, '아직 처음 방향');
  G.time += 60; const C2 = F(T, 'layFbCur')(f);
  assert.ok(Math.abs(F(T, 'vDiff')(C2.a, F(T, 'vDeg')(tc + .5 - f.x, tr + .5 - f.z))) < 2, '다 돌았다');
});
