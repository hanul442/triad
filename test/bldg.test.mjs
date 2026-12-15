// 건물 안 다듬기: 자리 잡고 오르기, 내 층 지키기, 벽 안에 서기, 창가에서 쏘기, 건물에 머물기 (05k2-bldg, 06c9-bldg)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T) {
  seedRandom(T, 7);
  T.newGame({ slots: ['human', 'ai', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.radio = false;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump(); return G;
}
const bldg = (G, r, c, f, blk = 1) => { G.map[r][c] = { t: 'bldg', f, bmax: 8 + f * 3, bhp: 8 + f * 3, owner: null, obj: null, smoke: 0, blk }; };
const at = (T, u, r, c, fl) => { u.r = r; u.c = c; u.x = c + .5; u.z = r + .5; if (fl != null) { u.fl = fl; u.flK = T.key(r, c); } T.bump(); };

test('멈추자마자 계단으로 가지 않고, 그 사이 이동 명령을 받으면 계단 없이 바로 나간다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 4); T.bump();
  const a = T.mkUnit(0, 'rifle', 5, 3); at(T, a, 5, 3); G.units.push(a);
  T.orderMove(a, 5, 5);
  let arrived = null;
  for (let i = 0; i < 200 && arrived == null; i++) { T.rtTick(0.1); if (a.r === 5 && a.c === 5 && !(a.path && a.path.length)) arrived = G.time; }
  assert.ok(arrived != null, '건물에 들어왔다');
  for (let i = 0; i < 10; i++) T.rtTick(0.1);   // 1초
  assert.equal(a.fl, 0, '1초 안에는 아직 1층');
  T.orderMove(a, 5, 1);
  for (let i = 0; i < 5; i++) T.rtTick(0.1);
  assert.ok(!a.climb, '계단으로 가지 않고 바로 나간다');
  // 다시 들어와 오래 머물면 오른다
  T.orderMove(a, 5, 5); for (let i = 0; i < 300; i++) T.rtTick(0.1);
  assert.ok(a.fl >= 3, `자리 잡은 뒤에는 오른다 fl=${a.fl}`);
});

test('자리 잡은 뒤 분대는 위층이 비어도 그대로 있는다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 4); T.bump();
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5, 0); G.units.push(a);
  const b = T.mkUnit(0, 'rifle', 5, 4); at(T, b, 5, 4); G.units.push(b);
  // 두 번째 자리(AI)가 사서 보낸 적이 다가와 b가 쏘면(교전 중엔 '자리 잡음'이 아니다) 시험 뜻과 다르게 오른다: 적은 치운다
  const tick = n => { for (let i = 0; i < n; i++) { T.rtTick(0.1); G.units = G.units.filter(u => u.nat === 0); } };
  tick(150);
  T.orderMove(b, 5, 5); tick(300);
  const fb = b.fl; assert.ok(fb < a.fl, `b는 a 아래층 a=${a.fl} b=${fb}`);
  T.orderMove(a, 5, 1); tick(200);
  assert.notEqual(a.r * 100 + a.c, 505, 'a는 나갔다');
  assert.equal(b.fl, fb, 'b는 자기 층에 그대로');
});

test('건물 안 병사는 외벽 안쪽에 서고, 창가 병사가 쏜다', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 3); T.bump();
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5, 0); G.units.push(a);
  for (let i = 0; i < 20; i++) T.rtTick(0.1);
  const box = T.__eval('bldgBox')(5, 5);
  // 한 명을 외벽 바깥 틈(문 아닌 곳)에 놓는다
  const m = a._men[1]; m.x = box[0] - .04; m.z = 5.5; const ds = T.__eval('doorSides')(5, 5); if (ds[3]) m.z = T.__eval('doorPos')(5, 5, 3)[1] > 5.5 ? 5.2 : 5.8;
  T.rtTick(0.1);
  assert.ok(m.x >= box[0], `벽 안으로 들어왔다 x=${m.x} 벽=${box[0]}`);
  const e = T.mkUnit(1, 'rifle', 5, 9); at(T, e, 5, 9); e.hp = 999; G.units.push(e);
  const wallD = T.__eval('bldWallD');
  let n = 0, win = 0;
  // 건물에 자리 잡고 있을 때 쏜 것만 센다(체력 999 적과 오래 싸우면 사기가 꺾여 건물을 버리고 달아날 수 있다: 06zz·05g 공황)
  for (let i = 0; i < 400; i++) { T.rtTick(0.1); if (a.firedT != null && G.time - a.firedT < .11 && a._sh && G.map[a.r][a.c].t === 'bldg' && !a.brk && !(a.path && a.path.length)) for (const k of a._sh) { n++; if (wallD(a._men[k]) < .2) win++; } }
  assert.ok(n > 0, '쐈다');
  assert.ok(win / n >= .8, `창가에서 쏜 비율 ${win}/${n}`);
});

test('소대 전술은 건물에 막 자리 잡은 분대를 밖으로 내보내지 않는다(후퇴는 된다)', () => {
  const T = loadGame(); const G = setup(T); bldg(G, 5, 5, 3); bldg(G, 5, 6, 3); T.bump();
  const a = T.mkUnit(0, 'rifle', 5, 5); at(T, a, 5, 5, 0); G.units.push(a); a.tk = { role: 'bof' };
  for (let i = 0; i < 20; i++) T.rtTick(0.1);
  const go = T.__eval('tacGo');
  assert.equal(go(a, 2.5, 5.5, 'bof'), false, '화력 기반으로 밖에 나가지 않는다');
  assert.notEqual(go(a, 6.5, 5.5, 'bof'), false, '같은 건물 안은 간다');
  a.path = []; a.dest = null;
  assert.notEqual(go(a, 2.5, 5.5, 'ret'), false, '후퇴는 간다');
});
