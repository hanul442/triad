// 진영 표식: 판마다 무작위로 뽑되 같은 판은 늘 같고, 두 진영이 헷갈리지 않는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

test('표식: 같은 지도 번호면 같고, 두 진영의 그림·테두리·깃발 무늬가 다르며, 판마다 바뀐다', () => {
  const T = loadGame(); const pick = s => T.__eval(`JSON.stringify(embPick(${s}))`); const seen = new Set();
  for (let s = 1; s <= 60; s++) {
    assert.equal(pick(s), pick(s)); const [a, b] = JSON.parse(pick(s)); seen.add(a.sym + a.frame + a.flag);
    for (const k of ['sym', 'frame', 'flag', 'field']) assert.notEqual(a[k], b[k], `${s} ${k}`);
  }
  assert.ok(seen.size > 45, `서로 다른 표식 ${seen.size}/60`);
});
test('표식을 뽑아도 게임 난수는 그대로다', () => {
  const T = loadGame(); T.__eval('globalThis.__n=0;globalThis.__r=Math.random;Math.random=()=>{globalThis.__n++;return .5;}');
  T.__eval('embPick(7)'); assert.equal(T.__eval('globalThis.__n'), 0);
});
