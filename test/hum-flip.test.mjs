// 06zz-human-ai 기동이 앞뒤로 흔들리지 않는지 (2026-12-12)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function scene() {
  const T = loadGame();
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.forts = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.navV = (G.navV || 0) + 1; T.bump(); G.time = 100;
  return T;
}

test('06zz: 방금 간 쪽의 반대로는 6초 안에 되돌아가지 않는다', () => {
  const T = scene(); const lock = T.__get('humLockMove');
  const u = T.mkUnit(0, 'rifle', 10, 10); u.x = 10.5; u.z = 10.5;
  assert.equal(lock(u, 13.5, 10.5, 'cover', 3), true, '첫 기동');
  assert.equal(lock(u, 7.5, 10.5, 'cover', 3), false, '바로 반대쪽은 안 감');
  assert.equal(lock(u, 10.5, 13.5, 'cover', 3), true, '옆으로는 감');
  T.G.time += 7; u._humLast = { x: 10.5, z: 13.5, x0: 10.5, z0: 10.5, t: T.G.time - 7 };
  assert.equal(lock(u, 10.5, 7.5, 'cover', 3), true, '시간이 지나면 다시 고른다');
});

test('06zz: 소대 전술·호위·합류 중인 부대는 포탄 피하기만 한다', () => {
  const T = scene(); const lock = T.__get('humLockMove');
  const u = T.mkUnit(0, 'rifle', 10, 10); u.x = 10.5; u.z = 10.5; u.pl = 1; u.tk = { role: 'move' };
  assert.equal(lock(u, 13.5, 10.5, 'cover', 3), false, '소대 전술이 맡음');
  assert.equal(lock(u, 13.5, 10.5, 'dodge', 2.2), true, '포탄 피하기는 함');
  const v = T.mkUnit(0, 'ifv', 20, 20); v.esc = { s: 1 };
  assert.equal(lock(v, 23.5, 20.5, 'flank', 3), false, '호위 차량');
});

test('06zz: 포탄 피하는 2.2초 동안 소대 전술이 길을 덮지 않는다', () => {
  const T = scene(); const lock = T.__get('humLockMove'), go = T.__get('tacGo');
  const u = T.mkUnit(0, 'rifle', 10, 10); u.x = 10.5; u.z = 10.5; u.pl = 1; u.tk = { role: 'move' };
  assert.equal(lock(u, 13.5, 10.5, 'dodge', 2.2), true);
  const end = u.path[u.path.length - 1];
  assert.equal(go(u, 5.5, 10.5, 'move'), false);
  assert.deepEqual(u.path[u.path.length - 1], end);
});
