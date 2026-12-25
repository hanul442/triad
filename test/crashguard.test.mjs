// 2026-12-25 꺼짐 고치기: 길찾기 작업 배열 크기·광역 지도 평면도 오류·꺼짐 대비 모듈
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

test('길찾기 힙 배열은 꺼내기 상한(8×NAV_POP)을 넘게 잡지 않는다 (광역 240: 예전 138MB)', () => {
  const T = loadGame();
  const navScratch = T.__get('navScratch'), NAVS = T.__eval('NAVS'), NAV_POP = T.__eval('NAV_POP');
  const S = navScratch(1200);
  assert.ok(S.hk.length <= NAV_POP * 8 + 8 && S.hf.length === S.hk.length);
  const s2 = navScratch(320);
  assert.equal(s2.hk.length, 320 * 320 * 8 + 8, '작은 지도는 예전 그대로');
  assert.equal(Object.keys(NAVS).length, 1, '다른 크기 배열은 지운다');
});

test('광역 지도에서 병사 평면도 길찾기가 오류를 내지 않는다', () => {
  const T = loadGame(); seedRandom(T, 3);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'w160', diff: 'normal', fog: true, speed: 0, seed: 3 });
  for (let i = 0; i < 200 && !T.G.over; i++) T.rtTick(0.1);
  const bad = (T.G.errs || []).filter(e => /rooms/.test(e));
  assert.equal(bad.length, 0, bad[0]);
});

test('꺼짐 대비 모듈은 노드(창 없음)에서 아무것도 하지 않는다', () => {
  const T = loadGame();
  assert.equal(typeof T.__get('crashLog'), 'function');
  assert.equal(T.__get('crashList')().length, 0);
});
