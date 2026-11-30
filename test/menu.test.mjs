import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

// 작전 메뉴(09i-menu): 항목, 다시 시작 설정 기억, 포기하기 자리, 배경 전투는 저장하지 않음
function start() {
  const T = loadGame(); seedRandom(T, 7);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 7, fog: false, speed: 0, auto: false });
  for (const f of ['toast', 'render', 'sfx', 'sndRadio', 'v3Ping', 'L']) T.__set(f, () => {});
  return T;
}
const keys = T => T.__eval('pmItems')().filter(x => !x.gap).map(x => x.k);

test('메뉴 항목: 자유 전투는 계속·현황·설정·설명서·다시 시작·시작 화면', () => {
  const T = start(); const k = keys(T);
  for (const x of ['go', 'sit', 'set', 'man', 'upd', 'key', 're', 'quit']) assert.ok(k.includes(x), '빠짐: ' + x);
  assert.ok(k.indexOf('re') < k.indexOf('quit'), '나가기는 맨 아래');
});

test('다시 시작: 자유 전투는 같은 지도(같은 씨앗)·같은 설정을 기억한다', () => {
  const T = start(); const PM = T.__eval('PM');
  assert.equal(PM.cfg.seed, T.G.seed); assert.equal(PM.cfg.size, 's'); assert.equal(PM.cfgG, T.G);
  assert.equal(T.__eval('pmCanRestart')(), true);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'm', fog: false, speed: 0 });   // 배경 AI 판은 기억하지 않는다
  assert.equal(PM.cfg.size, 's'); assert.equal(T.__eval('pmCanRestart')(), false, '다른 판이면 다시 시작 없음');
});

test('포기하기 자리: pmAdd로 붙인 항목이 다시 시작과 시작 화면 사이에 들어간다', () => {
  const T = start(); let ran = 0;
  T.__eval('pmAdd')({ k: 'give', n: '포기하기', danger: 1, ask: { t: '포기할까요?', m: '', ok: '포기' }, run: () => { ran++; } });
  const k = keys(T);
  assert.ok(k.indexOf('re') < k.indexOf('give') && k.indexOf('give') < k.indexOf('quit'));
  assert.equal(T.__eval('pmAskOf')('give').ok, '포기');
  T.__eval('pmAdd')({ k: 'give', n: '중복' }); assert.equal(keys(T).filter(x => x === 'give').length, 1, '같은 키는 한 번만');
});

test('저장: 시작 화면 뒤 배경 전투(boot)는 저장된 판을 덮어쓰지 않는다', () => {
  const T = start(); const store = {};
  T.__set('localStorage', { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } });
  T.__eval('save')(); const a = store['triad-urban-save']; assert.ok(a, '사람 판은 저장');
  T.G.boot = true; T.G.time = 999; T.__eval('save')();
  assert.equal(store['triad-urban-save'], a, 'boot 판은 저장 안 함');
});
