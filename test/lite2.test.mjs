// 휴대폰 큰 지도 메모리 절약(07z-lite2): 화면 없는 시험에선 휴대폰이 아니므로 아무것도 바꾸지 않고, 규칙은 그대로
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

test('휴대폰 큰 지도 절약: 휴대폰이 아니면 땅 그림 상한 4096, 저사양을 켜지 않는다', () => {
  const T = loadGame();
  assert.equal(T.__eval('LITE.phone'), false);
  assert.equal(T.__eval('v3GroundCap()'), 4096);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'l', diff: 'normal', fog: true, speed: 0, seed: 5 });
  T.__eval('liteBigAuto()');
  assert.equal(T.__eval('LITE.on'), false);
});

test('휴대폰 큰 지도 절약: 휴대폰이면 대형에서 켜고 작은 지도에선 되돌린다, 보통이면 그대로', () => {
  const T = loadGame();
  T.__eval(`LITE.phone=true;LITE.mode='auto';LITE.on=false;`);
  assert.equal(T.__eval('v3GroundCap()'), 2048);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'l', diff: 'normal', fog: true, speed: 0, seed: 5 });
  T.__eval('liteBigAuto()');
  assert.equal(T.__eval('LITE.on'), true);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', diff: 'normal', fog: true, speed: 0, seed: 5 });
  T.__eval('liteBigAuto()');
  assert.equal(T.__eval('LITE.on'), false);
  T.__eval(`LITE.mode='off';LITE.on=false;`);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'xl', diff: 'normal', fog: true, speed: 0, seed: 5 });
  T.__eval('liteBigAuto()');
  assert.equal(T.__eval('LITE.on'), false);
});
