// 마일스톤 1-3 통합 명령(Order) + 교전 규칙(ROE)·SOP
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const g = (T, n) => T.__get(n) ?? T.__eval(n);
const J = x => JSON.parse(JSON.stringify(x));
function flat(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false, speed: 0 });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.craters = []; G.debris = []; G.radio = false;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.elv = null; G.navV = (G.navV || 0) + 1; T.bump(); return G;
}
const unit = (T, n, type, x, z) => { const u = T.mkUnit(n, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.cd = 0; if (g(T, 'menInit') && T.UT[type].cls === 'inf') g(T, 'menInit')(u); return u; };

test('M1-3: 사람의 명령은 모두 명령 한 장(Order)으로 적히고 하는 일은 그대로다', () => {
  const T = loadGame(); const G = flat(T); seedRandom(T, 1);
  const a = unit(T, 0, 'rifle', 5.5, 5.5), b = unit(T, 0, 'mg', 6.5, 5.5), e = unit(T, 1, 'rifle', 20.5, 20.5);
  const send = g(T, 'radioSend');
  send(0, [a, b], 'move', [12.5, 8.5]);
  const o = J(g(T, 'ordOf')(a));
  assert.equal(o.kind, 'move'); assert.deepEqual(o.pos, [12.5, 8.5]); assert.deepEqual(o.targets, [a.id, b.id]);
  assert.equal(o.echelon, 'company'); assert.equal(o.via, 'radio'); assert.equal(o.status, 'active');
  assert.ok(['march', 'tactical'].includes(o.mode)); assert.equal(o.roe, null);
  assert.ok(a.path.length > 0 && b.path.length > 0, '이동 명령은 예전처럼 길을 잡는다');
  send(0, [a], 'atk', [e.id]);
  const o2 = g(T, 'ordOf')(a); assert.equal(o2.kind, 'attack'); assert.equal(o2.ref, e.id); assert.equal(o2.echelon, 'squad');
  assert.equal(a.tgt, e.id);
  send(0, [b], 'stop'); assert.equal(g(T, 'ordOf')(b).kind, 'stop');
  assert.equal(G.ords.length, 3);
  // 이동이 끝나면 done
  send(0, [b], 'move', [6.6, 5.6]); for (let i = 0; i < 30; i++) T.rtTick(.1);
  assert.equal(g(T, 'ordOf')(b).status, 'done');
});

test('M1-3: 교전 규칙 — 기본은 자유 사격, 사격 금지는 쏘지 않고, 자위 사격은 맞은 뒤에만 쏜다', () => {
  const run = (roe, hit, order) => {
    const T = loadGame(); const G = flat(T); seedRandom(T, 2);
    const a = unit(T, 0, 'rifle', 8.5, 8.5), e = unit(T, 1, 'rifle', 11.5, 8.5); e.cd = 99; e.hp = 999;
    if (roe) assert.ok(g(T, 'setRoe')(a, roe));
    if (hit) a._hitT = 0;
    if (order) g(T, 'radioSend')(0, [a], 'atk', [e.id]);
    const f0 = a.firedT; for (let i = 0; i < 20; i++) T.rtTick(.1);
    return a.firedT !== f0;
  };
  assert.equal(run(null), true, '기본(자유 사격)은 쏜다');
  assert.equal(run('free'), true);
  assert.equal(run('hold'), false, '사격 금지');
  assert.equal(run('hold', false, true), true, '사격 금지여도 직접 집어 준 표적은 쏜다');
  assert.equal(run('return'), false, '자위 사격: 맞지 않았으면 쏘지 않는다');
  assert.equal(run('return', true), true, '자위 사격: 맞으면 응사');
});

test('M1-3: SOP 기본값은 지금 동작과 같고 바꾼 값만 부대에 남는다', () => {
  const T = loadGame(); flat(T);
  const a = unit(T, 0, 'rifle', 5.5, 5.5);
  const s = J(g(T, 'sopOf')(a));
  assert.deepEqual(s, { onContact: 'cover_report', cqbStance: 'deliberate', autoResupplyAt: 0.3 });
  assert.equal(s.autoResupplyAt, g(T, 'AM_LOW'), '자동 보급 문턱 = 탄약 부족 문턱');
  assert.equal(a.sop, undefined); assert.equal(a.roe, undefined);
  g(T, 'setSop')(a, { onContact: 'push', cqbStance: 'deliberate' });
  assert.deepEqual(J(a.sop), { onContact: 'push' });
  g(T, 'setSop')(a, { onContact: 'cover_report' }); assert.equal(a.sop, undefined, '기본값으로 돌리면 지운다');
  assert.equal(g(T, 'setRoe')(a, 'nope'), false);
});

test('M1-3: 동기화 시각(H+)이 있는 명령은 적어 두었다가 그때 내려간다', () => {
  const T = loadGame(); const G = flat(T); seedRandom(T, 3);
  const a = unit(T, 0, 'rifle', 5.5, 5.5);
  const o = g(T, 'mkOrder')(0, [a], 'move', [14.5, 5.5], { syncAt: (G.time || 0) + 1 });
  g(T, 'issueOrder')(o);
  assert.equal(o.status, 'planned'); assert.equal(a.path.length, 0);
  for (let i = 0; i < 15; i++) T.rtTick(.1);
  assert.ok(a.path.length > 0 || a.x > 6, '때가 되면 움직인다');
  assert.equal(o.status, 'done');
});
