import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

// 작전 포기(08z2-giveup): 항복하면 패배로 끝나고, 저장·캠페인·고참 명부가 맞게 남는다
const fn = (T, name) => T.__get(name);
const store = T => { const s = {}; T.__set('localStorage', { getItem: k => s[k] ?? null, setItem: (k, v) => { s[k] = String(v); }, removeItem: k => { delete s[k]; } }); return s; };

test('자유 전투: 포기하면 아군이 물러나고 거점이 비며, 남은 가장 센 적이 이긴다', () => {
  const T = loadGame(); store(T);
  T.newGame({ slots: ['human', 'ai', 'ai', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.time = 120;
  G.map[G.objs[0].r][G.objs[0].c].owner = 0;
  for (const u of G.units) if (u.nat === 1) u.hp = 1;   // 2번 세력(nat 2)이 더 세다
  const kills = G.nats[1].kills + G.nats[2].kills;
  const o = fn(T, 'giveUp')();
  assert.ok(o && G.over === o);
  assert.equal(o.why, '작전 포기(항복)'); assert.equal(o.win, 2);
  assert.ok(!G.units.some(u => u.nat === 0), '아군은 모두 물러남');
  assert.ok(!G.objs.some(x => G.map[x.r][x.c].owner === 0), '우리 거점은 빔');
  assert.equal(G.nats[0].alive, false);
  assert.equal(G.nats[1].kills + G.nats[2].kills, kills, '항복은 격파로 치지 않음');
  assert.equal(fn(T, 'checkOver')(), o, '다른 승리 판정이 덮지 않음');
  assert.equal(fn(T, 'giveUp')(), null, '끝난 판은 다시 포기하지 않음');
});

test('포기하면 저장이 지워져 이어하기에 뜨지 않는다', () => {
  const T = loadGame(); const s = store(T);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 5 });
  fn(T, 'save')(); assert.ok(fn(T, 'loadSave')(), '저장 있음');
  fn(T, 'giveUp')();
  assert.equal(fn(T, 'loadSave')(), null);
  assert.equal(Object.keys(s).filter(k => k === 'triad-urban-save').length, 0);
});

test('최후 생존 모드에서도 포기는 바로 패배로 끝난다', () => {
  const T = loadGame(); store(T);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 6, win: 'lts' });
  const G = T.G; assert.equal(G.win, 'lts');
  const o = fn(T, 'giveUp')();
  assert.equal(o.win, 1); assert.match(o.why, /작전 포기/);
  assert.ok(G.ltsOut.some(x => x.n === 0));
});

test('캠페인: 포기하면 임무 실패이고 진행·별이 오르지 않는다', () => {
  const T = loadGame(); store(T);
  fn(T, 'campStart')('evac'); const G = T.G;
  fn(T, 'giveUp')();
  assert.equal(G.over.win, 1);
  const R = fn(T, 'campEnd')();
  assert.equal(R.win, false); assert.equal(R.n, 0);
  assert.ok(!fn(T, 'campOpen')('bridge'), '다음 임무가 열리지 않음');
});

test('분열의 시대: 포기하면 명부를 새로 남기지 않는다', () => {
  const T = loadGame(); const s = store(T);
  const ids = T.__eval('CIV_IDS'); fn(T, 'campStart')(ids[0]);
  fn(T, 'giveUp')(); fn(T, 'campEnd')();
  assert.equal(s['triad-civil-roster'], undefined);
});

test('고참: 데려온 고참은 포로가 되어 명부에서 빠지고, 항복한 부대는 고참으로 오르지 않는다', () => {
  const T = loadGame(); const s = store(T);
  const key = T.__eval('VET.key');
  s[key] = JSON.stringify({ roster: [{ id: 'v1', type: 'rifle', xp: 200, men: [], ops: 1 }, { id: 'v2', type: 'rifle', xp: 150, men: [], ops: 1 }], fallen: [] });
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 8 });
  const G = T.G; const mine = G.units.filter(u => u.nat === 0 && u.type === 'rifle');
  mine[0].rid = 'v1'; for (const u of mine) { u.xp = 300; u.rank = 2; }
  fn(T, 'giveUp')();
  const R = JSON.parse(s[key]);
  assert.deepEqual(R.roster.map(e => e.id), ['v2'], '데려간 v1만 빠지고, 남은 v2는 그대로');
  assert.equal(G.vetOut.length, 0);
});

test('관전·훈련에는 포기하기가 없다(메뉴의 [시작 화면으로]가 맡는다)', () => {
  const T = loadGame(); store(T);
  fn(T, 'specStart')({ n: 2, size: 's', seed: 4 });
  assert.equal(T.__eval('gvCan()'), false); assert.equal(fn(T, 'giveUp')(), null); assert.ok(!T.G.over);
  const T2 = loadGame(); store(T2);
  fn(T2, 'scnSetup')('tut', 0);
  assert.equal(T2.__eval('gvCan()'), false); assert.equal(fn(T2, 'giveUp')(), null);
});
