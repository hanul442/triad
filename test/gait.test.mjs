// 이어지는 병사 걸음(07s1-gait): 다리가 늘어나거나 튀지 않는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

test('걸음: 위치 용수철은 넘치지 않고 목표에 닿으며, 프레임 간격이 달라도 거의 같다', () => {
  const T = loadGame(), damp = T.__get('gaitDamp');
  const run = dt => { let x = 0, v = 0, max = 0; for (let t = 0; t < 1 - 1e-9; t += dt) { [x, v] = damp(x, 1, v, .15, dt); max = Math.max(max, x); } return [x, max]; };
  const [a, ma] = run(1 / 60), [b, mb] = run(1 / 20);
  assert.ok(ma < 1.005 && mb < 1.005); assert.ok(a > .98); assert.ok(Math.abs(a - b) < .02);
});

test('걸음: 발은 한 주기를 돌아 제자리로 이어지고, 디딘 동안은 땅에 붙어 있다', () => {
  const T = loadGame(), foot = T.__get('gaitFoot');
  const S = .6, d = .6, L = .1; let p = foot(0, d, S, L);
  for (let i = 1; i <= 200; i++) { const q = foot(i / 200 % 1, d, S, L); assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) < .03, `튐 ${i}`); if (i / 200 < d) assert.equal(q[1], 0); p = q; }
});

test('영상 후처리: 그래픽카드를 보고 단계를 고른다', () => {
  const T = loadGame(), pick = T.__get('filmPick');
  assert.equal(pick('Google SwiftShader', 8, false), 0);
  assert.equal(pick('ANGLE (Intel, Intel(R) HD Graphics 4600)', 4, false), 1);
  assert.equal(pick('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)', 12, false), 2);
  assert.equal(pick('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)', 12, true), 1);
});
