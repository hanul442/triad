// 가만히 선 보병 줄이기(2026-12-17): 06zo-ao 경계 해제 확대, 06zq-idle 대체 진지·통합 재편성, 06i-plan 빈 거점 굳히기 생략·접적 전진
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

test('후방 경계 분대: 합칠 공격 소대가 멀면 먼 소대에, 아예 없으면 스스로 공격 소대가 된다', () => {
  const T = loadGame(); const G = setup(T);
  G.map[3][3].obj = 0; G.map[3][3].owner = 0; G.objs = [{ r: 3, c: 3, name: '시청' }];
  const s = T.mkUnit(0, 'rifle', 3, 3); at(T, s, 3, 3); s.tk = { role: 'hold', at: 0 };
  const P = g(T, 'tacPl')();
  const gar = { id: 901, nat: 0, mem: [s.id], mode: 'defend', st: 'move', stT: 0, ph: 0, phT: 0, obj: [3, 3], objT: 0 }; s.pl = 901;
  P.push(gar); G.time = 200;
  assert.equal(g(T, 'aoRear')(gar, G.time), true);
  assert.equal(gar.mode, 'attack', '합칠 소대가 없으면 경계 분대가 공격 소대로'); assert.equal(gar.obj, null); assert.ok(gar.mem.includes(s.id));
  // 흑 소대(_dep)는 스스로 공격하지 않는다
  P.splice(P.indexOf(gar), 1);
  const s2 = T.mkUnit(0, 'rifle', 3, 3); at(T, s2, 3, 3); s2.tk = { role: 'hold', at: 0 };
  const dep = { id: 903, nat: 0, mem: [s2.id], mode: 'defend', st: 'move', stT: 0, ph: 0, phT: 0, obj: [3, 3], objT: 0, _dep: 1 }; s2.pl = 903; P.push(dep);
  assert.equal(g(T, 'aoRear')(dep, G.time), false);
  // 30칸 떨어진(예전 18칸 밖) 공격 소대에는 붙는다
  const f1 = T.mkUnit(0, 'rifle', 3, 30); at(T, f1, 3, 30); f1.tk = { role: 'move', at: 0 };
  const atk = { id: 902, nat: 0, mem: [f1.id], mode: 'attack', st: 'move', stT: 0, ph: 0, phT: 0 }; f1.pl = 902; P.push(atk);
  assert.equal(g(T, 'aoRear')(dep, G.time), true); assert.equal(s2.pl, 902);
});

test('접적 중 20초 넘게 못 쏜 분대는 적이 보이는 대체 진지로 옮긴다', () => {
  const T = loadGame(); const G = setup(T);
  const u = T.mkUnit(0, 'rifle', 10, 4); at(T, u, 10, 4); u.tk = { role: 'bof', at: 0 };
  const e = T.mkUnit(1, 'rifle', 10, 24); at(T, e, 10, 24);
  const p = { id: 911, nat: 0, mem: [u.id], mode: 'attack', st: 'contact', stT: 0, ph: 0, phT: 0, foc: e.id, roles: { [u.id]: 'bof' } }; u.pl = 911; g(T, 'tacPl')().push(p);
  const K = [{ id: e.id, x: e.x, z: e.z, h: .5, ty: 'rifle', age: 0, e }];
  G.time = 100; g(T, 'iwPlatoon')(p, K, []);
  assert.ok(!(u.path && u.path.length), '막 멈춘 분대는 그대로');
  G.time = 125; p._iwT = 0; g(T, 'iwPlatoon')(p, K, []);
  assert.ok(u.path && u.path.length, '대체 진지로 이동');
  const d = Math.hypot(u.dest[0] - e.x, u.dest[1] - e.z); assert.ok(d <= T.UT.rifle.rng[1], `사거리 안 ${d.toFixed(1)}`);
  // 사람 소대는 건드리지 않는다
  const v = T.mkUnit(0, 'rifle', 12, 4); at(T, v, 12, 4); v.tk = { role: 'bof', at: 0 };
  const q = { id: 912, nat: 0, mem: [v.id], mode: 'attack', st: 'contact', human: true, stT: 0, ph: 0, phT: 0 }; v.pl = 912; g(T, 'tacPl')().push(q);
  G.time = 130; g(T, 'iwPlatoon')(q, K, []); G.time = 160; q._iwT = 0; g(T, 'iwPlatoon')(q, K, []);
  assert.ok(!(v.path && v.path.length));
});

test('재편성이 40초 넘게 이어지면 옆 공격 소대로 통합', () => {
  const T = loadGame(); const G = setup(T);
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5); a.tk = { role: 'ret', at: 0 };
  const b = T.mkUnit(0, 'rifle', 5, 12); at(T, b, 5, 12); b.tk = { role: 'move', at: 0 };
  const p = { id: 921, nat: 0, mem: [a.id], mode: 'attack', st: 'regroup', stT: 0, ph: 0, phT: 0 }; a.pl = 921;
  const q = { id: 922, nat: 0, mem: [b.id], mode: 'attack', st: 'move', stT: 0, ph: 0, phT: 0 }; b.pl = 922;
  g(T, 'tacPl')().push(p, q);
  G.time = 30; g(T, 'iwPlatoon')(p, [], []); assert.equal(a.pl, 921);
  G.time = 50; p._iwT = 0; g(T, 'iwPlatoon')(p, [], []); assert.equal(a.pl, 922); assert.ok(q.mem.includes(a.id));
});

test('빈 거점을 막 차지했고 둘레에 적이 없으면 굳히기(방어 과제)를 만들지 않는다', () => {
  const T = loadGame(); const G = setup(T);
  G.map[5][5].obj = 0; G.objs = [{ r: 5, c: 5, name: 'A' }]; G.map[8][8].obj = 1; G.objs.push({ r: 8, c: 8, name: 'B' }); G.map[8][8].owner = 1;
  const tasks = g(T, 'planTasks');
  G.time = 10; tasks(0, []); G.map[5][5].owner = 0; G.time = 14;
  let T0 = tasks(0, []); assert.ok(!T0.some(x => x.k === 'def' && x.obj === 0), '빈 거점은 굳히지 않음');
  // 적에게서 빼앗은 거점은 굳힌다
  G.time = 20; tasks(0, []); G.map[8][8].owner = 0; G.time = 24;
  T0 = tasks(0, []); assert.ok(T0.some(x => x.k === 'def' && x.obj === 1), '빼앗은 거점은 굳힘');
});
