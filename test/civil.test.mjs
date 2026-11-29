import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

// 내전 장편 '분열의 시대'(10h-civil): 열두 임무, 임무마다 다른 지도, 살아남은 부대가 다음 임무로
const IDS = Array.from({ length: 12 }, (_, i) => 'cv' + (i + 1));
const store = T => { const s = {}; T.__set('localStorage', { getItem: k => s[k] ?? null, setItem: (k, v) => { s[k] = String(v); } }); return s; };
const start = (T, id) => { seedRandom(T, 3); T.__get('campStart')(id); return T.G; };
const quiet = G => { for (const u of G.units) if (u.nat === 1) { u.hold = true; u.post = 1; } };
const own = (G, i, n) => { const o = G.objs[i]; G.map[o.r][o.c].owner = n; };

test('분열의 시대: 열두 임무가 차례로 열리고, 임무마다 지도·계절이 다르다', () => {
  const T = loadGame(); store(T); const CAMP = T.__eval('CAMP');
  const op = T.__eval('CAMP_OPS').find(o => o.id === 'civil');
  assert.equal(JSON.stringify(op.ids), JSON.stringify(IDS));
  assert.ok(T.__get('campOpen')('cv1')); assert.ok(!T.__get('campOpen')('cv2'));
  T.__get('campRecord')('cv1', 1); assert.ok(T.__get('campOpen')('cv2'));
  const seen = new Set();
  for (const id of IDS) {
    const G = start(T, id); const M = CAMP[id];
    const k = G.feat.layout + '/' + G.feat.clime; assert.ok(!seen.has(k), `${id} 지도 겹침 ${k}`); seen.add(k);
    assert.equal(G.feat.layout, M.layout, id);
    assert.ok(G.objs.length >= 2 && G.objs.every((o, i) => G.map[o.r][o.c].obj === i), `${id} 거점`);
    assert.ok(G.units.filter(u => u.nat === 0).length >= 8, `${id} 아군`);
    assert.ok(G.units.filter(u => u.nat === 1).length >= 1, `${id} 적`);
    assert.ok(T.__get('campObjective')().html.includes('<li'), `${id} 목표`);
  }
  assert.ok(seen.size === 12);
  const html = T.__get('campList')('civil'); assert.equal((html.match(/data-act="camp:/g) || []).length, 12);
});

test('이어지는 부대: 이기면 살아남은 부대가 명부에 남고, 바로 다음 임무에 경험치·계급을 안고 나온다', () => {
  const T = loadGame(); const S = store(T);
  let G = start(T, 'cv1'); quiet(G);
  const mine = G.units.filter(u => u.nat === 0 && T.UT[u.type].cls === 'inf');
  mine[0].xp = 140; mine[1].xp = 70;
  const kill = T.__get('kill'); kill(G.units.find(u => u.nat === 0 && u.type === 'hmv'), null);
  const alive = G.units.filter(u => u.nat === 0 && u.hp > 0 && !T.UT[u.type].fly).length;
  own(G, 0, 0); own(G, 1, 0); T.rtRun(.3);
  assert.ok(G.over && G.over.win === 0, JSON.stringify(G.over));
  const R = JSON.parse(S['triad-civil-roster']); assert.equal(R.at, 1); assert.equal(R.u.length, alive);
  assert.ok(R.u[0].xp >= 84, '정예 분대 경험치(잃은 병사 없으면 거의 그대로)');
  // 다음 임무: 명부 부대가 기본 병력 대신, 새로 온 후방 부대와 함께
  G = start(T, 'cv2');
  const civ = G.units.filter(u => u.civ); assert.equal(civ.length, R.u.length);
  assert.ok(civ.some(u => u.rank === 3), '정예가 이어짐');
  assert.ok(G.camp.log.some(m => m.includes('살아남은 부대')));
  const M2 = T.__eval('CAMP').cv2;
  assert.equal(G.units.filter(u => u.nat === 0 && !u.civ && !u.cvy).length, M2.fresh.length + Math.max(0, 8 - R.u.length), '후방 부대 + 모자란 만큼');
  // 다른(앞) 임무를 다시 하면 기본 병력
  G = start(T, 'cv1'); assert.equal(G.units.filter(u => u.civ).length, 0);
  // 건너뛴 임무(명부가 앞 임무 것이 아님)도 기본 병력
  G = start(T, 'cv5'); assert.equal(G.units.filter(u => u.civ).length, 0);
});

test('이어지는 부대: 지면 명부를 바꾸지 않는다', () => {
  const T = loadGame(); const S = store(T);
  S['triad-civil-roster'] = JSON.stringify({ at: 3, u: [{ t: 'rifle', xp: 30 }] });
  const G = start(T, 'cv4'); quiet(G);
  assert.equal(G.units.filter(u => u.civ).length, 1);
  for (const u of G.units.slice()) if (u.nat === 0) G.units.splice(G.units.indexOf(u), 1);
  own(G, 0, 1); T.rtRun(62);
  assert.ok(G.over && G.over.win === 1, JSON.stringify(G.over));
  assert.equal(JSON.parse(S['triad-civil-roster']).at, 3);
});
