// 이동 명령 중재기 want()(02c2-want): 한 틱 안에서 우선순위가 높은 길만 남는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(slots = ['human', 'ai', 'none', 'none']) {
  const T = loadGame(); seedRandom(T, 11);
  T.newGame({ slots, size: 's', diff: 'normal', fog: true, speed: 0, seed: 11 });
  return T;
}

test('want: 같은 틱에서 낮은 우선순위는 거절되고, 높은 것은 덮어쓴다', () => {
  const T = setup(); const want = T.__get('want');
  const u = T.G.units.find(u => u.nat === 0);
  T.G._wantIn = 1;   // 틱 안인 것처럼
  const A = [[1, 1]], B = [[2, 2]], C = [[3, 3]];
  assert.equal(want(u, 'tac', 'a', A), true); assert.equal(u.path, A);
  assert.equal(want(u, 'task', 'b', B), false, '소대 전술 뒤 작전 과제는 거절');
  assert.equal(u.path, A);
  assert.equal(want(u, 'reflex', 'c', C), true, '생존 반사는 이긴다');
  assert.equal(u.path, C); assert.equal(u._wantSrc, 'c');
  assert.equal(want(u, 'human', 'd', B), false, '생존 반사 > 사람 명령');
  T.G._wantIn = 0;
  // 다음 틱에는 다시 아무나 쓸 수 있다
  T.G._wantTk++;
  assert.equal(want(u, 'base', 'e', B), true);
});

test('want: 틱 끝에 생존 반사 길을 옮기지 않은 코드가 덮어썼으면 되돌린다', () => {
  const T = setup(); const want = T.__get('want');
  const u = T.G.units.find(u => u.nat === 0 && T.UT[u.type].cls === 'inf');
  const esc = [[u.x + .5, u.z]];
  // 틱 중간(훅 하나)에서 생존 반사를 내고, 그 뒤 옛 코드가 길을 직접 덮는다
  T.__set('__wantProbe', () => { want(u, 'reflex', 'test-escape', esc); u.path = [[u.x - 3, u.z]]; });
  T.__eval("regHook('rtTick',5,'test-want',function(){__wantProbe();})");
  T.rtTick(0.1);
  assert.equal(u.path, esc, '틱이 끝나면 생존 반사 길');
  assert.ok(T.__eval('WANT.stat')['test-escape'].back >= 1);
  // tac은 옛 코드가 덮으면 그대로 둔다(옛 코드의 우선순위를 모른다)
  const tac = [[u.x, u.z + .5]], other = [[u.x, u.z - .5]];
  T.__set('__wantProbe', () => { want(u, 'tac', 'test-tac', tac); u.path = other; });
  T.rtTick(0.1);
  assert.notEqual(u.path, tac);
});

test('신병 움츠림이 사람이 내린 이동 명령을 자르지 않는다(06zz 312행 버그)', () => {
  const T = setup(); const reflex = T.__get('humReflexUnit');
  const u = T.G.units.find(u => u.nat === 0 && u.type === 'rifle') || T.G.units.find(u => u.nat === 0 && T.UT[u.type].cls === 'inf');
  assert.ok(!T.__get('humIsAiControlled')(u), '사람 부대');
  u.rank = 0; u.supp = .4; u._humPrevSupp = .4; u._humPrevHp = u.hp; u._humHitT = T.G.time;
  u.path = [[u.x + 1, u.z], [u.x + 2, u.z], [u.x + 3, u.z], [u.x + 4, u.z]];
  const before = u.path.length;
  reflex(u, T.G.time, []);
  assert.equal(u.path.length, before, '사람 명령 길이 그대로');
  // AI 부대는 예전처럼 움츠린다
  const T2 = setup(['ai', 'ai', 'none', 'none']); const reflex2 = T2.__get('humReflexUnit');
  const a = T2.G.units.find(u => u.nat === 0 && u.type === 'rifle') || T2.G.units.find(u => u.nat === 0 && T2.UT[u.type].cls === 'inf');
  a.rank = 0; a.supp = .4; a._humPrevSupp = .4; a._humPrevHp = a.hp; a._humHitT = T2.G.time;
  a.path = [[a.x + 1, a.z], [a.x + 2, a.z], [a.x + 3, a.z], [a.x + 4, a.z]];
  T2.G._wantIn = 1; reflex2(a, T2.G.time, []); T2.G._wantIn = 0;
  assert.equal(a.path.length, 1, 'AI 신병은 첫 점에서 멈춘다');
  assert.equal(a._wantSrc, 'hum-flinch');
});
