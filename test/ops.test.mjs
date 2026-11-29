import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

// 새 작전 셋(10g-ops): 설원의 방패 · 모래 위의 깃발 · 해안 회랑, 임무 넷씩
const OPS = { snow: ['sn1', 'sn2', 'sn3', 'sn4'], sand: ['ds1', 'ds2', 'ds3', 'ds4'], coast: ['cs1', 'cs2', 'cs3', 'cs4'] };
const CLIME = { snow: 'winter', sand: 'desert', coast: 'autumn' };
const start = (T, id) => { seedRandom(T, 3); T.__get('campStart')(id); return T.G; };
const quiet = G => { for (const u of G.units) if (u.nat === 1) { u.hold = true; u.post = 1; } };
const noWaves = (T, G) => { const M = T.__eval('CAMP')[G.camp.id]; G.camp.st.w = Object.fromEntries((M.waves || []).map(w => [w.t, 1])); G.camp.st.bw = Object.fromEntries((M.bw || []).map(w => [w.t, 1])); };
const own = (G, i, n) => { const o = G.objs[i]; G.map[o.r][o.c].owner = n; };

test('새 작전 셋: 열두 임무가 그 계절 지도에 거점·양쪽 부대와 함께 놓이고, 차례로 열린다', () => {
  const T = loadGame(); const CAMP = T.__eval('CAMP'); const OPSL = T.__eval('CAMP_OPS');
  for (const [op, ids] of Object.entries(OPS)) {
    const O = OPSL.find(o => o.id === op); assert.equal(JSON.stringify(O && O.ids), JSON.stringify(ids), op);
    assert.ok(T.__get('campOpen')(ids[0]), `${op} 첫 임무 열림`);
    assert.ok(!T.__get('campOpen')(ids[1]), `${op} 둘째는 잠김`);
    const html = T.__get('campList')(op); assert.equal((html.match(/data-act="camp:/g) || []).length, 4, `${op} 목록`);
    for (const id of ids) {
      const G = start(T, id); const M = CAMP[id];
      assert.equal(G.camp.id, id);
      assert.equal(G.feat.clime, CLIME[op], `${id} 기후`);
      assert.equal(G.feat.layout, M.layout, `${id} 지도`);
      assert.equal(G.wx, M.wx, `${id} 날씨`);
      assert.ok(G.objs.length >= 2 && G.objs.every((o, i) => G.map[o.r][o.c].obj === i), `${id} 거점`);
      assert.ok(G.units.filter(u => u.nat === 0).length >= M.blue.length, `${id} 아군`);
      assert.equal(G.units.filter(u => u.nat === 1).length, M.red.length, `${id} 적`);
      const ob = T.__get('campObjective')(); assert.ok(ob && ob.html.includes('<li'), `${id} 목표 창`);
      assert.ok(M.brief.length && M.goals.length === 3 && M.stars.length === 3, `${id} 브리핑`);
    }
  }
});

test('방어: 제한 시간까지 버티면 성공, 핵심 거점을 60초 넘게 빼앗기면 실패', () => {
  const T = loadGame(); let G = start(T, 'sn1'); quiet(G); noWaves(T, G);
  G.time = 12 * 60 - 1; T.rtRun(1.2);
  assert.ok(G.over && G.over.win === 0 && G.over.why.includes('사수'), JSON.stringify(G.over));
  G = start(T, 'cs2'); quiet(G); noWaves(T, G);
  for (const u of G.units.slice()) if (u.nat === 0) G.units.splice(G.units.indexOf(u), 1);
  own(G, 0, 1); T.rtRun(62);
  assert.ok(G.over && G.over.win === 1 && G.over.why.includes('함락'), JSON.stringify(G.over));
  assert.equal(T.G.camp.res.got[1], false);
});

test('공격: 필요한 거점을 모두 빼앗으면 성공(선택 거점은 없어도 된다)', () => {
  const T = loadGame(); const G = start(T, 'ds1'); quiet(G); noWaves(T, G);
  own(G, 0, 0); T.rtRun(.3); assert.ok(!G.over, '하나만으로는 아직');
  own(G, 1, 0); T.rtRun(.3);
  assert.ok(G.over && G.over.win === 0, JSON.stringify(G.over));
  assert.equal(G.map[G.objs[2].r][G.objs[2].c].owner, 1, '북쪽 망루는 선택');
});

test('기습: 표적 부대를 모두 부수면 성공, 표적 아닌 적은 남아도 된다', () => {
  const T = loadGame(); const G = start(T, 'sn3'); quiet(G); noWaves(T, G);
  const tg = G.camp.st.tg; assert.equal(tg.length, 5);
  const kill = T.__get('kill');
  for (const id of tg.slice(0, 4)) kill(G.units.find(u => u.id === id), null);
  T.rtRun(.3); assert.ok(!G.over); assert.equal(G.camp.st.left, 1);
  kill(G.units.find(u => u.id === tg[4]), null); T.rtRun(.3);
  assert.ok(G.over && G.over.win === 0, JSON.stringify(G.over));
  assert.ok(G.units.some(u => u.nat === 1), '경비병은 남아 있다');
});

test('호송: 트럭은 출발 시각에 스스로 출구로 가고, 닿으면 세고, 너무 많이 잃으면 실패', () => {
  const T = loadGame(); let G = start(T, 'sn2'); quiet(G); noWaves(T, G);
  for (const u of G.units.slice()) if (u.nat === 1) G.units.splice(G.units.indexOf(u), 1);
  const S = G.camp.st, E = G.camp.exit; const M = T.__eval('CAMP').sn2;
  assert.equal(S.cv.length, 6);
  T.rtRun(10); assert.ok(G.units.filter(u => u.cvy).every(u => !(u.path && u.path.length)), '출발 전엔 서 있다');
  G.time = M.cvy.go; T.rtRun(4);
  assert.ok(G.units.filter(u => u.cvy).every(u => u.path && u.path.length), '출발하면 출구로');
  const x0 = Math.max(...G.units.filter(u => u.cvy).map(u => u.x));
  T.rtRun(20); assert.ok(Math.max(...G.units.filter(u => u.cvy).map(u => u.x)) > x0 + 3, '앞으로 달린다');
  // 둘을 출구에 옮기면 도착으로 센다
  for (const u of G.units.filter(v => v.cvy).slice(0, 2)) { u.x = E.x; u.z = E.z; u.path = []; }
  T.rtRun(.3); assert.equal(S.ok, 2); assert.equal(S.cv.length, 4);
  // 남은 넷 가운데 셋을 잃으면 3대가 닿을 수 없다 → 실패
  const kill = T.__get('kill');
  for (const u of G.units.filter(v => v.cvy).slice(0, 3)) kill(u, null);
  T.rtRun(.3); assert.ok(!G.over, '2+1=3대는 아직 된다');
  kill(G.units.find(v => v.cvy), null);
  T.rtRun(.3);
  assert.ok(G.over && G.over.win === 1 && G.over.why.includes('호송 실패'), JSON.stringify(G.over));
  // 다 닿으면 별 둘째
  G = start(T, 'cs3'); quiet(G); noWaves(T, G); G.time = 60;
  for (const u of G.units.filter(v => v.cvy)) { u.x = G.camp.exit.x; u.z = G.camp.exit.z; }
  T.rtRun(.3);
  assert.ok(G.over && G.over.win === 0, JSON.stringify(G.over)); assert.equal(G.camp.res.got[1], true);
});

test('호송 정지: 앞에 보이는 적이 있으면 트럭이 멈춰 기다리고, 적이 사라지면 다시 간다', () => {
  const T = loadGame(); const G = start(T, 'sn2'); quiet(G); noWaves(T, G);
  for (const u of G.units.slice()) if (u.nat === 1) G.units.splice(G.units.indexOf(u), 1);
  G.time = T.__eval('CAMP').sn2.cvy.go; T.rtRun(25);
  const tr = G.units.find(u => u.cvy && u.path && u.path.length); assert.ok(tr, '달리는 트럭');
  const e = T.__get('campPut')(1, 'rifle', Math.floor(tr.z), Math.min(T.N - 1, Math.floor(tr.x) + 3), { bldg: false }); e.hold = true; e.post = 1; e.am = 0; e._frz = 1e9; T.bump();
  T.rtRun(1.5); const x1 = tr.x; T.rtRun(2);
  assert.ok(tr._cvStop && tr.x <= x1 + .3, `멈춤 ${x1} ${tr.x}`);
  assert.ok(G.camp.log.some(m => m.includes('호송대 정지')));
  G.units.splice(G.units.indexOf(e), 1); T.bump(); T.rtRun(12);
  assert.ok(!tr._cvStop && tr.x > x1 + 1, `다시 출발 ${x1} ${tr.x} ${tr._cvStop} ${G.units.filter(u => u.nat === 1).length} ${JSON.stringify(G.over)} ${G.camp.st.cv.includes(tr.id)} ${G.time}`);
});
