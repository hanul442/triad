// 묶음 L: 방 구조·교범식 소탕(06zm-room), 분대원 개별 판단(06zn-men2), 후방 거점 경계 정리(06zo-ao)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T) {
  seedRandom(T, 7);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.radio = false; G.wx = 'clear'; G.wxLock = true;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump(); return G;
}
const bldg = (G, r, c, f, blk = 1) => { G.map[r][c] = { t: 'bldg', f, bmax: 8 + f * 3, bhp: 8 + f * 3, owner: null, obj: null, smoke: 0, blk }; };
const at = (T, u, r, c, fl) => { u.r = r; u.c = c; u.x = c + .5; u.z = r + .5; if (fl != null) { u.fl = fl; u.flK = T.key(r, c); } T.bump(); };
const g = (T, n) => T.__get(n) ?? T.__eval(n);

test('건물 칸 한 층에는 방이 2~4개, 둘레가 모두 같은 건물인 칸은 창 없는 안쪽 방(어두움)', () => {
  const T = loadGame(); const G = setup(T);
  for (let r = 4; r <= 6; r++) for (let c = 4; c <= 6; c++) bldg(G, r, c, 3, 1); T.bump();
  const ro = g(T, 'roomsOf'), inner = g(T, 'roomInner');
  for (let r = 4; r <= 6; r++) for (let c = 4; c <= 6; c++) { const n = ro(r, c); assert.ok(n >= 2 && n <= 4, `방 ${n}`); }
  assert.equal(ro(4, 4), ro(4, 4), '같은 판은 같은 방');
  assert.ok(inner(5, 5)); assert.ok(!inner(4, 5), '바깥 칸은 창이 있다');
  const u = T.mkUnit(0, 'rifle', 5, 5); at(T, u, 5, 5, 0);
  assert.ok(g(T, 'roomDark')(u), '안쪽 칸은 낮에도 어둡다');
  at(T, u, 4, 5, 0); assert.ok(!g(T, 'roomDark')(u));
});

function clearTime(off, seed = 7) {
  const T = loadGame(); const G = setup(T); seedRandom(T, seed); if (off) T.__eval('ROOM.off=1');
  bldg(G, 5, 5, 2); T.bump();
  T.__set('aiThink', () => {});
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5, 0); a.hp = 999;
  // 적은 없다: 들어가서 층마다 확인하고 끝낸다
  a.cqb = { k: T.key(5, 5), st: 'clear', fl: 0, t0: 0, n: 0 };
  let t = 0; for (let i = 0; i < 1500 && a.cqb; i++) { T.rtTick(0.1); t += .1; }
  return { t, a, G };
}
test('적이 없어도 방을 하나씩 확인해야 소탕이 끝난다(신중이 기본)', () => {
  const on = clearTime(false), off = clearTime(true);
  assert.equal(on.a.cqb, null, '끝남');
  assert.ok(on.t > off.t + 2, `방 확인 시간 ${on.t.toFixed(1)} vs ${off.t.toFixed(1)}`);
  assert.ok((on.G.tac.room_floor || 0) >= 1);
});

test('자동 소탕 방식: 문 앞 수류탄이 적을 맞혔거나 적이 하나면 신속, 여럿이면 신중. 신중이면 방 안에서 덜 맞는다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 2); T.bump();
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5, 0);
  const e1 = T.mkUnit(1, 'rifle', 5, 5); at(T, e1, 5, 5, 0); e1.x = 5.7;
  const e2 = T.mkUnit(1, 'rifle', 5, 5); at(T, e2, 5, 5, 1);
  a.cqb = { k: T.key(5, 5), st: 'clear', fl: 0, t0: 0, n: 0 };
  const sty = g(T, 'roomSty');
  assert.equal(sty(a), 'deliberate');
  a.cqb.bh = 1; assert.equal(sty(a), 'dynamic');
  a.cqb.bh = 0; G.units = G.units.filter(u => u !== e2); assert.equal(sty(a), 'dynamic');
  a.sop = { cqbStance: 'deliberate' }; assert.equal(sty(a), 'deliberate', 'SOP로 정했으면 따른다');
  delete a.sop; a.cqb.sty = 'deliberate';
  const p1 = g(T, 'hitP')(e1, a).p; T.__eval('ROOM.off=1'); const p0 = g(T, 'hitP')(e1, a).p; T.__eval('ROOM.off=0');
  assert.ok(p1 < p0 * .7, `신중 ${p1} vs ${p0}`);
});

test('하향 소탕: 계단을 내려오는 분대는 아래층 적에게 덜 맞는다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 3); T.bump();
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5, 1.6); a.climb = 1; a.onSt = 1; a.flDir = -1; a.cqb = { k: T.key(5, 5), st: 'clear', fl: 1 };
  const d = T.mkUnit(1, 'rifle', 5, 5); at(T, d, 5, 5, 1);
  const p1 = g(T, 'hitP')(d, a).p; a.flDir = 1; const p0 = g(T, 'hitP')(d, a).p;
  assert.ok(p1 < p0, `${p1} < ${p0}`);
});

test('어두운 방: 야간투시경 없는 쪽은 처음 마주친 적을 잠깐 못 쏜다', () => {
  const T = loadGame(); const G = setup(T);
  for (let r = 4; r <= 6; r++) for (let c = 4; c <= 6; c++) bldg(G, r, c, 2, 1); T.bump();
  const mil = [0, 1, 2, 3].find(n => g(T, 'militia')(n));
  const reg = [0, 1, 2, 3].find(n => !g(T, 'militia')(n));
  const a = T.mkUnit(mil, 'rifle', 5, 5); at(T, a, 5, 5, 0);
  const b = T.mkUnit(reg, 'rifle', 5, 5); at(T, b, 5, 5, 0); b.x = 5.7; b.hp = 1e6; a.hp = 1e6; a.face = 0; b.face = 180;   // 서로 마주 보고 있다(06zt-lay 돌아서기 없이)
  T.__eval('FP.off=1');   // 칸막이(06zp-plan)가 둘 사이를 가르면 서로 못 본다: 여기서는 피아 식별만 본다
  // 정규군(야투경)은 바로 쏜다
  { let ok = 0; for (let i = 0; i < 5; i++) ok += g(T, 'rtShoot')(b, a) > 0 ? 1 : 0; assert.ok(ok > 0, '야투경은 바로'); a.supp = 0; a.cd = 0; b.firedT = -99; }
  assert.equal(g(T, 'rtShoot')(a, b), 0, '식별 중');
  assert.ok((G.tac.room_pid || 0) >= 1);
  G.time = (G.time || 0) + 1; T.bump(); seedRandom(T, 1);
  const n0 = G.tac.room_pid; g(T, 'rtShoot')(a, b);
  assert.equal(G.tac.room_pid, n0, '식별 뒤에는 막지 않는다');
});

test('개별 시야 화력: 자기 자리에서 표적이 보이는 병사가 적으면 분대 명중이 준다', () => {
  const T = loadGame(); const G = setup(T); seedRandom(T, 3);
  const a = T.mkUnit(0, 'rifle', 5, 2); at(T, a, 5, 2);
  const d = T.mkUnit(1, 'rifle', 5, 5); at(T, d, 5, 5);
  T.rtTick(.1); g(T, 'menInit')(a); for (const m of a._men) { m.x = a.x; m.z = a.z; m.lag = 0; m.rl = 0; }
  const fr = g(T, 'men2Frac');
  assert.equal(fr(a, d), 1, '모두 보이면 그대로');
  bldg(G, 4, 3, 4, 2); bldg(G, 6, 3, 4, 3); T.bump();
  a._men.forEach((m, i) => { if (i) { m.x = 2.3; m.z = i % 2 ? 4.3 : 6.7; } });   // 한 명만 길에, 나머지는 건물 뒤(안)
  const see = g(T, 'menSees')(a, d); const v = a._men.filter(m => see(m)).length;
  assert.ok(v < a._men.length, `보이는 병사 ${v}`);
  const k = fr(a, d); assert.ok(k < 1 && k >= .4, `화력 ${k}`);
});

test('후방 거점 경계: 전선이 한참 앞이면 경계 분대를 전방 소대로 돌려보낸다', () => {
  const T = loadGame(); const G = setup(T); G.nats[0].ctrl = 'ai'; G.nats[0].auto = true;
  G.map[3][3].obj = 0; G.map[3][3].owner = 0; G.objs = [{ r: 3, c: 3, name: '시청' }];
  const s = T.mkUnit(0, 'rifle', 3, 3); at(T, s, 3, 3); s.tk = { role: 'hold', at: 0 };
  const f1 = T.mkUnit(0, 'rifle', 8, 8); at(T, f1, 8, 8); f1.tk = { role: 'move', at: 0 };
  const P = g(T, 'tacPl')();
  const gar = { id: 901, nat: 0, mem: [s.id], mode: 'defend', st: 'move', stT: 0, ph: 0, phT: 0, obj: [3, 3], objT: 0 }; s.pl = 901;
  const atk = { id: 902, nat: 0, mem: [f1.id], mode: 'attack', st: 'move', stT: 0, ph: 0, phT: 0 }; f1.pl = 902;
  P.push(gar, atk); G.time = 200;
  const aoRear = g(T, 'aoRear');
  // 적이 가까우면 그대로
  const e = T.mkUnit(1, 'rifle', 3, 8); at(T, e, 3, 8); g(T, 'memPut')(0, e, e.x, e.z, 'see');
  assert.equal(aoRear(gar, G.time), false, '적이 가까움');
  G.units = G.units.filter(u => u !== e); G.mem = {}; T.bump();
  assert.equal(aoRear(gar, G.time), true);
  assert.equal(s.pl, 902); assert.ok(atk.mem.includes(s.id)); assert.equal(gar.mem.length, 0);
});
