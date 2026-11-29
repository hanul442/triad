// 겁먹은 무전(07z-vox3) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function game() { const T = loadGame(); T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 3 }); return T; }

test('겁먹은 분대의 무전은 호출부호를 두 번 부르고 외침이 끼어든다(영어·한국어)', () => {
  const T = game(); const u = T.G.units.find(z => z.type === 'rifle' && z.nat === 0);
  const L = T.__get('voxLine')('ack', { u, nat: 0 });
  const en = T.__eval('vox3En')(L.txt, .5, 'ack'), ko = T.__eval('vox3Ko')(L.ko, .5, 'ack');
  assert.notEqual(en, L.txt); assert.notEqual(ko, L.ko);
  assert.match(en, /!/); assert.ok(en.length > L.txt.length);
  assert.match(en, /Taking fire|taking fire|Under heavy fire|Rounds incoming/, en);
  // 'X, Y.'로 시작하는 교신은 호출부호를 두 번 부른다
  const e2 = T.__eval('vox3En')('Eagle Six, Rifle One-One. Wilco, holding. Out.', .5, 'ack');
  assert.match(e2, /^Eagle Six, Eagle Six, Rifle One-One!/, e2);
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
  const T = game(); const s = 'Eagle Six, Eagle Six, Rifle One-One! Taking fire! Troops in contact, enemy infantry 150 meters west! Over!';
  const c = T.__eval('vox3Cut')(s);
  assert.ok(c.length < s.length && /— $/.test(c), c);
});
