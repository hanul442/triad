import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

test('M1-2: 훅 레지스트리(regHook/runHooks)가 우선순위 순으로 실행된다', () => {
  const T = loadGame();
  const out = [];
  T.__eval('regHook')('canHit', 200, 'b', () => out.push('b'));
  T.__eval('regHook')('canHit', 100, 'a', () => out.push('a'));
  T.__eval('runHooks')('canHit');
  assert.deepEqual(out, ['a', 'b']);
});

test('M1-3: Unified Order(ROE hold & syncAt 예약 실행)가 정상 동작한다', () => {
  const T = loadGame(); seedRandom(T, 55);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', diff: 'normal', fog: false, speed: 0, seed: 55 });
  const G = T.G; G.units.length = 0;
  const u = T.mkUnit(0, 'rifle', 10, 10);
  const e = T.mkUnit(1, 'rifle', 10, 12);
  // 1) 사격금지(ROE hold) 즉시 명령
  T.__eval('issueOrder')({ nat: 0, targets: [u.id], kind: 'defend', roe: 'hold' });
  assert.equal(u.roe, 'hold');
  const hp0 = e.hp;
  for (let i = 0; i < 20; i++) T.rtTick(0.1);
  assert.equal(e.hp, hp0, 'ROE hold 상태에서는 사격하지 않아야 함');

  // 2) H+3초 뒤 자유사격+이동 동기화 예약 명령
  T.__eval('issueOrder')({ nat: 0, targets: [u.id], kind: 'move', mode: 'march', pos: [14.5, 10.5], syncAt: (G.time || 0) + 1.0, roe: 'free' });
  assert.equal(u.roe, 'hold', '예약 시각 전에는 기존 ROE 유지');
  for (let i = 0; i < 15; i++) T.rtTick(0.1);
  assert.equal(u.roe, 'free', '예약 시각 도달 후 ROE free 전환');
  assert.equal(u.ordMode, 'march');
});

test('M1-4: G.zone이 안개(G.mem) 기준으로 front/buffer/rear 3계층과 FEBA 라인을 계산한다', () => {
  const T = loadGame(); seedRandom(T, 56);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', diff: 'normal', fog: true, speed: 0, seed: 56 });
  const G = T.G; G.units.length = 0;
  T.mkUnit(0, 'rifle', 30, 30);
  const e = T.mkUnit(1, 'tank', 5, 5);
  // 안개 속에서 미발견 상태면 전체 rear (안개 스포일러 없음)
  assert.equal(T.__eval('zoneAt')(0, 5, 5), 'rear');
  // 세력 기억(G.mem)에 보고되면 해당 지역은 front, 인접 후방은 buffer/rear
  T.__get('memPut')(0, e, e.x, e.z, 'spot');
  G.time = (G.time || 0) + 3;
  assert.equal(T.__eval('zoneAt')(0, 5, 5), 'front');
  assert.equal(T.__eval('zoneAt')(0, 30, 30), 'rear');
  assert.ok(T.__eval('febaLine')(0).length > 0, 'FEBA 경계 좌표 생성');
});
