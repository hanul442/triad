import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

// 작전 메뉴(09i-menu): 항목, 배경 전투는 저장하지 않음
function start() {
  const T = loadGame(); seedRandom(T, 7);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 7, fog: false, speed: 0, auto: false });
  for (const f of ['toast', 'render', 'sfx', 'sndRadio', 'v3Ping', 'L']) T.__set(f, () => {});
  return T;
}
const keys = T => T.__eval('pmItems')().filter(x => !x.gap).map(x => x.k);

test('메뉴 항목: 계속·현황·설정·설명서·업데이트·조작·시작 화면(다시 시작·포기하기는 없다)', () => {
  const T = start(); const k = keys(T);
  for (const x of ['go', 'sit', 'set', 'man', 'upd', 'key', 'quit']) assert.ok(k.includes(x), '빠짐: ' + x);
  assert.ok(!k.includes('re') && !k.includes('give')); assert.equal(k[k.length - 1], 'quit', '나가기는 맨 아래');
});

test('저장: 시작 화면 뒤 배경 전투(boot)는 저장된 판을 덮어쓰지 않는다', () => {
  const T = start(); const store = {};
  T.__set('localStorage', { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } });
  T.__eval('save')(); const a = store['triad-urban-save']; assert.ok(a, '사람 판은 저장');
  T.G.boot = true; T.G.time = 999; T.__eval('save')();
  assert.equal(store['triad-urban-save'], a, 'boot 판은 저장 안 함');
});
