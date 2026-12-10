import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const fn = (T, name) => T.__get(name);
const start = (T, n = 2, size = 'm', seed = 4) => { fn(T, 'specStart')({ n, size, seed }); return T.G; };
const run = (T, s) => { for (let i = 0; i < s * 10 && !T.G.over; i++) T.rtTick(.1); };

test('승점 기준을 채워도 끝나지 않고, 16분이 끝나면 전선·전투력 종합 우세로 정한다', () => {
  const T = loadGame(); const G = start(T);
  G.nats[0].vp = G.vpWin + 50;
  assert.equal(fn(T, 'checkOver')(), null);
  G.turn = G.maxR + 1;
  const o = fn(T, 'checkOver')();
  assert.ok(o && o.win != null); assert.match(o.why, /16:00 종료 · 전선\(\d+%\)·전투력 종합 우세/);
});

test('전선 영역 70% 이상을 60초 유지하면 작전 승리하고, 밑으로 내려가면 시계가 초기화된다', () => {
  const T = loadGame(); const G = start(T);
  G.units = []; G.nats[1].cp = 40;
  const setObjs = (a, b) => G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < a ? 0 : i < a + b ? 1 : null; });
  // frShare 폴백 또는 실제 영역이 70% 이상이 되도록 설정
  T.__eval('frShare = () => ({ 0: 0.72, 1: 0.28, land: 100, con: 0 });');
  setObjs(8, 2);
  G.time = 10; T.__eval('winTick')();
  G.time = 50; T.__eval('winTick')();
  assert.ok(!G.over); assert.ok(G.winS.hold[0] != null);
  T.__eval('frShare = () => ({ 0: 0.55, 1: 0.45, land: 100, con: 0 });');
  G.time = 55; T.__eval('winTick')();
  assert.equal(G.winS.hold[0], undefined, '70% 밑으로 떨어지면 초기화');
  T.__eval('frShare = () => ({ 0: 0.74, 1: 0.26, land: 100, con: 0 });');
  G.time = 60; T.__eval('winTick')();
  G.time = 115; T.__eval('winTick')(); assert.ok(!G.over, '다시 60초 필요');
  G.time = 121; T.__eval('winTick')();
  assert.equal(G.over.win, 0); assert.match(G.over.why, /전선 영역 74% 압도 장악/);
});

test('전투력이 가장 센 적의 30% 미만이고 전선이 35% 이하면 45초 뒤 항복한다(3분 뒤부터)', () => {
  const T = loadGame(); const G = start(T);
  T.__eval('frShare = () => ({ 0: 0.68, 1: 0.32, land: 100, con: 0 });');
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 5 ? 0 : i < 7 ? 1 : null; });
  G.units = G.units.filter(u => u.nat === 0); G.nats[1].cp = 2;
  G.time = 100; T.__eval('winTick')(); assert.equal(G.winS.col[1], undefined, '3분 전엔 안 잰다');
  G.time = 200; T.__eval('winTick')(); assert.ok(G.winS.col[1] != null);
  G.time = 240; T.__eval('winTick')(); assert.ok(!G.over);
  G.time = 246; T.__eval('winTick')();
  assert.equal(G.over.win, 0); assert.match(G.over.why, /전선 붕괴/);
  assert.ok(G.objs.every(o => G.map[o.r][o.c].owner !== 1), '항복한 쪽 거점은 빈다');
});

test('3파전: 붕괴한 세력만 빠지고 판은 이어진다', () => {
  const T = loadGame(); const G = start(T, 3);
  T.__eval('frShare = () => ({ 0: 0.45, 1: 0.10, 2: 0.45, land: 100, con: 0 });');
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 4 ? 0 : i < 8 ? 2 : null; });
  const third = G.order[2];
  G.units = G.units.filter(u => u.nat !== G.order[1]); G.nats[G.order[1]].cp = 0;
  G.time = 200; T.__eval('winTick')(); G.time = 246; T.__eval('winTick')();
  assert.ok(!G.over); assert.equal(G.nats[G.order[1]].alive, false); assert.ok(G.nats[third].alive);
});

test('적이 전선 장악 시계를 돌리면 AI 계획은 그 적의 거점 공격을 앞세운다', () => {
  const T = loadGame(); const G = start(T);
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 8 ? 0 : 1; });
  G.winS = { hold: { 0: G.time || 0 }, col: {} };
  const Ts = fn(T, 'planTasks')(1, []);
  const a = Ts.filter(x => x.k === 'atk');
  assert.ok(a.length && a.every(x => x.pri >= 55 && x.why === '적 전선 장악 저지'));
});

test('목표 줄에 전선 장악률과 승리 기준(70%)이 보이고, 오류 없이 한 판이 끝난다', () => {
  const T = loadGame(); start(T, 2, 's', 9);
  const m = fn(T, 'scnObjective')(); assert.equal(m.t, '작전 목표'); assert.match(m.html, /전선 .*승리 70%/);
  assert.doesNotMatch(m.html, /영역 \+/);
  run(T, 1000);
  assert.ok(T.G.over); assert.equal((T.G.errs || []).length, 0, String((T.G.errs || [])[0]));
});
