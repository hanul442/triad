import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

test('M0-2: 여러 낙오자가 동시 도착해도 분대 정원을 초과하지 않는다', () => {
  const T = loadGame(); seedRandom(T, 42);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', diff: 'normal', fog: false, speed: 0, seed: 42 });
  const G = T.G; G.units.length = 0;
  const sq = T.mkUnit(0, 'rifle', 10, 10);
  T.rtTick(0.1); // menInit & casLoad 초기화
  sq.ws[7].s = 'kia'; sq.ws[8].s = 'kia';
  T.__get('casSync')(sq, null);
  assert.equal(T.__eval('strAble')(sq), 7);
  // 2명짜리 낙오자 3개 무리(총 6명) 동시 도착 -> 최대 9명까지만 합류해야 함
  for (let k = 0; k < 3; k++) {
    const s = T.__get('strSpawn')(0, 'rifle', sq.x + 0.08 * (k + 1), sq.z + 0.05, 2, 'lost');
    s.jn = sq.id;
  }
  for (let i = 0; i < 30; i++) T.rtTick(0.1);
  assert.ok(T.__eval('strAble')(sq) <= 9, `정원 초과 발생: ${T.__eval('strAble')(sq)}`);
});

test('M0-3: 로켓 없는 소총분대는 해치 닫힌 전차에 자동 사격하지 않고 위치만 보고한다', () => {
  const T = loadGame(); seedRandom(T, 43);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', diff: 'normal', fog: false, speed: 0, seed: 43 });
  const G = T.G; G.units.length = 0;
  const rf = T.mkUnit(0, 'rifle', 10, 10);
  rf.rk = 0;
  const tk = T.mkUnit(1, 'tank', 10, 14);
  tk.firedT = G.time || 0;
  assert.equal(T.__get('optButtoned')(tk), true);
  assert.equal(T.__get('rawDmg')(rf, tk, false), 0, '닫힌 전차에 소총 사격 금지');
  const mem = T.__get('memOf')(0);
  assert.ok(mem && mem[tk.id], '사격 대신 세력 기억에 적 전차 보고(SPOTREP)');
});

test('M0-4: 저격수·박격포·대공·전자전·드론팀은 거점 점령력이 0이다', () => {
  const T = loadGame();
  const capW = T.__eval('capW');
  for (const ty of ['sniper', 'mortar', 'aa', 'ew', 'dteam']) {
    assert.equal(capW(ty), 0, `${ty} 점령력은 0이어야 함`);
  }
  assert.equal(capW('rifle'), 1);
  assert.equal(capW('eng'), 1);
});

test('M0-5 & M0-7: 차량 벽 비비기 축소 및 관측 설명 수치 일치', () => {
  const T = loadGame();
  const VM = T.__eval('VM');
  assert.equal(VM.squeeze, 0.02);
  assert.equal(VM.backT, 1.5);
  assert.match(T.UT.mortar.desc, /2초.*8초/);
});
