// 겁먹은 무전(07z-vox3) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function game() { const T = loadGame(); T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 3 }); return T; }

test('겁먹은 분대의 무전은 호출부호를 두 번 부르고 외침이 끼어든다', () => {
  const T = game(); const u = T.G.units.find(z => z.type === 'rifle' && z.nat === 0);
  const L = T.__eval('voxLine')('ack', { u, nat: 0 });
  const ko = T.__eval('vox3Ko')(L.txt, .5, 'ack');
  assert.notEqual(ko, L.txt); assert.match(ko, /!/); assert.ok(ko.length > L.txt.length);
  const k2 = T.__eval('vox3Ko')('백호 6, 여기는 백호 1-1. 알았음, 현 위치 고수. 끝.', .5, 'ack');
  assert.match(k2, /^백호 6, 백호 6! 여기는 백호 1-1!/, k2);
  assert.match(k2, /사격받고 있다|집중 사격받는다|총알이 쏟아진다/, k2);
});

test('겁먹음: 긴장·제압·공황이 클수록 높다', () => {
  const T = game(); const u = T.G.units.find(z => z.type === 'rifle' && z.nat === 0);
  const pan = T.__eval('vox3Pan');
  assert.equal(pan(u), 0);
  u.stz = 80; u.supp = 2; const p1 = pan(u);
  u.brk = 1; const p2 = pan(u);
  assert.ok(p1 > .5 && p2 > p1 && p2 <= 1, `${p1} ${p2}`);
});

test('끊긴 무전은 말 중간에서 끊긴다', () => {
  const T = game(); const s = '백호 6, 백호 6! 여기는 백호 1-1! 사격받고 있다! 교전 발생, 적 보병 서쪽 150미터! 이상!';
  const c = T.__eval('vox3Cut')(s);
  assert.ok(c.length < s.length && /— $/.test(c), c);
});
