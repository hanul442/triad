// 마일스톤 1-2 훅 레지스트리: 순서, 앞·뒤·감싸기, 예외, 이관한 모듈, 부대 표 스냅숏
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';
import { bundleJs, unitsSnapshot, checkUnits } from '../build.mjs';

const g = (T, n) => T.__get(n) ?? T.__eval(n);
const J = x => JSON.parse(JSON.stringify(x));   // 게임 쪽 배열은 다른 영역이라 deepEqual 전에 옮긴다

test('M1-2: 엔진 함수에 얹힌 훅이 파일 번호 순서로 등록돼 있다', () => {
  const T = loadGame(); const list = g(T, 'hookList');
  const ids = J(list('rtTick').map(h => h.id));
  const want = ['doctrine-say', 'sitrep', 'fleet', 'sam', 'c2', 'queue-buy', 'straggler', 'cell-sync'];
  assert.deepEqual(ids.filter(i => want.includes(i)), want);
  const aiWant = ['fleet-hide:wrap', 'sam-hide:wrap', 'c2-buy:post', 'straggler-hide:wrap'];
  assert.deepEqual(J(list('aiThink').map(h => h.id + ':' + h.kind)).filter(x => aiWant.includes(x)), aiWant);
  assert.ok(g(T, 'aiPipeline')().count >= 25 && g(T, 'tickPipeline')().count >= 70);
  assert.deepEqual(J(list('newGame').map(h => h.id + ':' + h.kind)), ['menu-cfg:post', 'camp-names:pre', 'start-exits:post', 'loop:post', 'prep-ui:post']);
  // 디스패처 밑에 예전 감싸기 사슬이 그대로 있다
  assert.equal(typeof T.rtTick._hookBase, 'function');
});

test('M1-2: 앞 훅은 바깥부터, 뒤 훅은 안쪽부터, 감싸기는 order 순서로 겹친다', () => {
  const T = loadGame(); const log = [];
  T.__eval(`function hkDemo(x){hkLog.push('base'+x);return x*2;}`); T.__eval('var hkLog=[]');
  const reg = g(T, 'regHook'), wrap = g(T, 'regWrap'), on = g(T, 'hookOn');
  on('hkDemo');
  reg('hkDemo', 20, 'b-post', x => g(T, 'hkLog').push('post20'));
  reg('hkDemo', 10, 'a-post', x => g(T, 'hkLog').push('post10'));
  reg('hkDemo', 30, 'c-pre', x => g(T, 'hkLog').push('pre30'), 'pre');
  reg('hkDemo', 5, 'd-pre', x => g(T, 'hkLog').push('pre5'), 'pre');
  wrap('hkDemo', 15, 'w', (next, x) => { g(T, 'hkLog').push('w-in'); const r = next(x + 1); g(T, 'hkLog').push('w-out'); return r; });
  const r = T.__eval('hkDemo(1)');
  // 예전 감싸기로 치면 파일 5→10→15→20→30 순서로 감싼 것과 같다
  assert.deepEqual([...g(T, 'hkLog')], ['pre30', 'w-in', 'pre5', 'base2', 'post10', 'w-out', 'post20']);
  assert.equal(r, 4, '감싸기가 바꾼 인자와 본체 값이 돌아온다');
  // 같은 id로 다시 등록하면 바꿔 끼우고, 해제하면 빠진다
  T.__eval('hkLog.length=0'); reg('hkDemo', 20, 'b-post', () => g(T, 'hkLog').push('new20'));
  assert.ok(g(T, 'unregHook')('hkDemo', 'w')); T.__eval('hkDemo(1)');
  assert.deepEqual([...g(T, 'hkLog')], ['pre30', 'pre5', 'base1', 'post10', 'new20']);
  void log;
});

test('M1-2: 훅 하나가 예외를 던져도 다른 훅과 본체는 돌고 G.errs에 남는다', () => {
  const T = loadGame(); T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 2, fog: false, speed: 0 });
  T.G.errs = [];
  let ran = 0; const reg = g(T, 'regHook');
  reg('rtTick', 99990, 'boom', () => { throw new Error('일부러'); });
  reg('rtTick', 99991, 'after', () => { ran++; });
  const t0 = T.G.time || 0; T.rtTick(.1);
  assert.ok(T.G.time > t0, '본체가 돈다'); assert.equal(ran, 1);
  assert.ok(T.G.errs.some(e => e.includes('rtTick/boom') && e.includes('일부러')));
  g(T, 'unregHook')('rtTick', 'boom');
});

test('M1-2: 이관한 모듈이 여전히 일한다(칸 맞추기·예약 증원·사상황 보고)', () => {
  const T = loadGame(); seedRandom(T, 4);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 4, fog: true, speed: 0 });
  const G = T.G; const u = G.units.find(x => T.UT[x.type].cls === 'veh' || T.UT[x.type].cls === 'inf');
  u.x = u.c + 1.5; u.z = u.r + .5;   // 좌표만 옆 칸으로
  T.rtTick(.1);
  assert.equal(u.c, Math.floor(u.x), 'cell-sync 훅이 칸을 맞춘다');
  assert.ok(G.sit, 'sitrep 훅이 보고 상태를 만든다');
  for (let i = 0; i < 300 && !G.over; i++) T.rtTick(.1);
  assert.deepEqual(J(G.errs || []), []);
});

test('M1-2: 부대 표 스냅숏은 모든 종류를 담고 모양 검사를 통과한다', async () => {
  const { snap, bad } = await unitsSnapshot(bundleJs());
  assert.deepEqual(bad, []);
  const T = loadGame();
  for (const k of T.TYPES) assert.ok(snap[k], k);
  assert.equal(snap.rifle.cls, 'inf');
  assert.deepEqual(checkUnits({ x: { n: '', cls: 'sea', rng: [3, 1], cost: -1, mv: 1, vis: 0, atk: { inf: 'a' } } }, ['y']).length, 2);
});
