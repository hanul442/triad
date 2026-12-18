// 지친 소대 통합 재건(2026-12-18): 06zr-recon 재편성(장부 다시 쓰기)·지친 소대끼리 통합·성한 공격 소대 보충
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T) {
  seedRandom(T, 7);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.radio = false; G.wx = 'clear'; G.wxLock = true; G.plat = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump(); return G;
}
const at = (T, u, r, c) => { u.r = r; u.c = c; u.x = c + .5; u.z = r + .5; T.bump(); };
const g = (T, n) => T.__get(n) ?? T.__eval(n);
const sq = (T, r, c, role = 'hold') => { const u = T.mkUnit(0, 'rifle', r, c); at(T, u, r, c); u.tk = { role, at: 0 }; return u; };
const run = (T, p, t0) => { const f = g(T, 'rcPlatoon'); for (let t = t0; t <= t0 + 60; t += 5) { T.G.time = t; f(p, t); } };

test('전멸 분대가 장부에 남아 적(현 위치 방어)으로 묶인 소대는 조용해지면 재편성으로 임무 재개', () => {
  const T = loadGame(); const G = setup(T);
  const a = sq(T, 5, 5), b = sq(T, 5, 6);
  const p = { id: 951, nat: 0, mem: [a.id, b.id], mode: 'attack', st: 'contact', stT: 0, ph: 0, phT: 0, _culm: 'hold' }; a.pl = b.pl = 951;
  p._roll = { [a.id]: { a: 9, j: 0 }, [b.id]: { a: 9, j: 0 }, 99999: { a: 9, j: 0, dead: 1 } };   // 분대 하나 전멸
  g(T, 'tacPl')().push(p);
  run(T, p, 100);
  assert.equal(p._culm, null, '임무 재개'); assert.equal(p.mode, 'attack'); assert.equal(p.st, 'move');
  assert.ok(!p._roll[99999], '장부에서 전멸 분대 지움');
});

test('적이 가까우면 재편성하지 않는다', () => {
  const T = loadGame(); const G = setup(T);
  const a = sq(T, 5, 5);
  const p = { id: 952, nat: 0, mem: [a.id], mode: 'attack', st: 'contact', stT: 0, ph: 0, phT: 0, _culm: 'hold', _roll: { [a.id]: { a: 9, j: 0 }, 99998: { a: 9, j: 0, dead: 1 } } }; a.pl = 952;
  g(T, 'tacPl')().push(p);
  const e = T.mkUnit(1, 'rifle', 5, 10); at(T, e, 5, 10);
  T.__eval('tacKnown=(n)=>n===0?[{id:' + e.id + ',x:' + e.x + ',z:' + e.z + ',h:.5,ty:"rifle",age:0}]:[]');
  run(T, p, 100);
  assert.equal(p._culm, 'hold');
});

test('혼자 남은 흑 분대(후방 경계)는 멀리(40칸 넘게) 있어도 합쳐서 황 이상인 공격 소대로 보충된다', () => {
  const T = loadGame(); const G = setup(T);
  G.map[3][3].obj = 0; G.map[3][3].owner = 0; G.objs = [{ r: 3, c: 3, name: '시청' }];
  const d = sq(T, 3, 3);
  const dep = { id: 961, nat: 0, mem: [d.id], mode: 'defend', st: 'move', stT: 0, ph: 0, phT: 0, obj: [3, 3], objT: 0, _dep: 1 }; d.pl = 961;
  const f1 = sq(T, 3, 50, 'move');
  const atk = { id: 962, nat: 0, mem: [f1.id], mode: 'attack', st: 'move', stT: 0, ph: 0, phT: 0 }; f1.pl = 962;
  g(T, 'tacPl')().push(dep, atk);
  T.__eval(`rcLv=M=>({lv:M.length===1&&M[0].id===${d.id}?3:1,f:.4})`);   // 남은 분대 자체가 반 넘게 잃음
  run(T, dep, 100);
  assert.equal(d.pl, 962, '공격 소대로 보충'); assert.ok(atk.mem.includes(d.id)); assert.equal(dep.mem.length, 0);
  // 사람 소대는 건드리지 않는다
  const h = sq(T, 8, 8);
  const hp = { id: 963, nat: 0, mem: [h.id], mode: 'attack', st: 'regroup', stT: 0, ph: 0, phT: 0, _culm: 'rsv', human: true }; h.pl = 963;
  g(T, 'tacPl')().push(hp); run(T, hp, 200); assert.equal(h.pl, 963);
});

test('지친 소대 둘은 하나로 합친다(작은 쪽이 큰 쪽으로)', () => {
  const T = loadGame(); const G = setup(T);
  const a1 = sq(T, 5, 5), a2 = sq(T, 5, 6), b1 = sq(T, 5, 25);
  const p = { id: 971, nat: 0, mem: [a1.id, a2.id], mode: 'attack', st: 'regroup', stT: 0, ph: 0, phT: 0, _culm: 'hold' }; a1.pl = a2.pl = 971;
  const q = { id: 972, nat: 0, mem: [b1.id], mode: 'attack', st: 'regroup', stT: 0, ph: 0, phT: 0, _culm: 'rsv' }; b1.pl = 972;
  g(T, 'tacPl')().push(p, q);
  // 전투력 흑으로 만들어 재편성만으로는 회복하지 못하게(병사 절반을 잃음)
  T.__eval('rcLv=(M)=>({lv:M.length>=3?1:3,f:M.length/4})');
  run(T, q, 100);
  assert.equal(b1.pl, 971, '작은 쪽(1분대)이 큰 쪽으로'); assert.equal(p.mem.length, 3); assert.equal(q.mem.length, 0);
  assert.equal(p._culm, null, '합쳐서 황 이상이면 임무 재개'); assert.equal(p.st, 'move');
});

test('합칠 곳 없는 적 소대는 가까운 공격 소대 뒤로 예비 추진', () => {
  const T = loadGame(); const G = setup(T);
  const a1 = sq(T, 5, 5), a2 = sq(T, 5, 6), a3 = sq(T, 6, 5);
  const p = { id: 981, nat: 0, mem: [a1.id, a2.id, a3.id], mode: 'attack', st: 'move', stT: 0, ph: 0, phT: 0, _culm: 'hold' }; a1.pl = a2.pl = a3.pl = 981;
  const b1 = sq(T, 5, 25, 'move'), b2 = sq(T, 5, 26, 'move');
  const q = { id: 982, nat: 0, mem: [b1.id, b2.id], mode: 'attack', st: 'move', stT: 0, ph: 0, phT: 0 }; b1.pl = b2.pl = 982;
  g(T, 'tacPl')().push(p, q);
  T.__eval('rcLv=(M)=>({lv:2,f:.6})');   // 재편성해도 적, 합치면 자리가 모자람(3+2>4)
  run(T, p, 100);
  assert.equal(a1.pl, 981, '합치지 않음'); assert.equal(p._culm, 'hold', '현 위치 방어 그대로');
  assert.ok(p._cuPt && Math.hypot(p._cuPt[0] - 25.5, p._cuPt[1] - 5.5) < 5, '공격 소대 4칸 뒤를 지킬 곳으로');
  assert.ok(a1.path && a1.path.length, '그곳으로 걷는다');
});
