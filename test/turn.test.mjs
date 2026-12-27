// 판을 바꾼 장면 (07zzm-turn): 판을 흔든 사건을 기록하고 점수로 3~5개 고른다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup() {
  const T = loadGame(); seedRandom(T, 7);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; T.bump(); return T;
}
const put = (T, nat, type, r, c) => { const u = T.mkUnit(nat, type, r, c); u.x = c + .5; u.z = r + .5; T.bump(); return u; };
const ev = T => T.G.chron.ev;

test('측면 기동 중 격파·보급 트럭 격파·분대장 잃은 분대의 붕괴가 기록된다', () => {
  const T = setup(); const kill = T.__get('kill');
  const a = put(T, 0, 'rifle', 4, 4); a.tk = { role: 'flank' };
  const truck = put(T, 1, 'sup', 4, 6);
  kill(truck, a);
  assert.ok(ev(T).some(e => e.k === 'flank' && e.n === 0 && e.w === 1), '측면 격파 기록');
  assert.ok(ev(T).some(e => e.k === 'kill' && e.ty === 'sup'), '보급 트럭 격파 기록');
  const b = put(T, 1, 'rifle', 8, 8);
  T.__get('docSuccFx')(b, 1);
  assert.ok(ev(T).some(e => e.k === 'sl'));
  b.brk = 1; b.mor = 0; T.rtTick(0.1);
  assert.ok(ev(T).some(e => e.k === 'col' && e.n === 1 && e.how === 'brk'), '분대장 잃고 공황 → 분대 와해');
});

test('점수로 고른다: 지휘소 파괴 > 거점 탈환 > 측면 격파, 첫 점령·흔한 격파는 빠지고 시간 순으로 보인다', () => {
  const T = setup(); const pick = T.__eval('turnPick');
  const objs = [{ r: 5, c: 5, name: '시청' }, { r: 20, c: 20, name: '중앙역' }];
  const rec = { time: 600, objs, ev: [
    { t: 30, k: 'cap', n: 0, w: null, o: 0, x: 5.5, z: 5.5 },          // 첫 점령: 안 고름
    { t: 60, k: 'kill', n: 1, ty: 'rifle', x: 6, z: 6 },                // 흔한 격파: 안 고름
    { t: 100, k: 'flank', n: 0, w: 1, ty: 'rifle', x: 7, z: 7 },
    { t: 200, k: 'cap', n: 1, w: 0, o: 0, x: 5.5, z: 5.5 },
    { t: 300, k: 'base', n: 0, b: 'toc', x: 20.5, z: 20.5 },
  ] };
  const L = pick(rec);
  assert.equal(L.map(m => m.k).join(), 'flank,cap,base');
  assert.ok(L[2].s > L[1].s && L[1].s > L[0].s);
  assert.match(L[1].txt, /시청 탈환/);
  assert.equal(L[2].at, '중앙역');
  // 많으면 다섯 개까지, 시설 파괴가 많아도 탈환·측면 격파 자리는 남는다
  for (let i = 0; i < 6; i++) rec.ev.push({ t: 320 + i * 40, k: 'base', n: 1, b: 'fbat', x: 2 + i * 5, z: 2 });
  const L2 = pick(rec);
  assert.equal(L2.length, 5);
  assert.ok(L2.some(m => m.k === 'cap') && L2.some(m => m.k === 'flank'), L2.map(m => m.k).join());
});

test('기록 화면에서 판을 바꾼 장면이 세력별 전과 위에 나온다', () => {
  const T = setup(); const html = T.__eval('turnHTML');
  const s = html({ time: 100, objs: [], ev: [{ t: 50, k: 'base', n: 0, b: 'toc', x: 3, z: 3 }] });
  assert.match(s, /판을 바꾼 장면/); assert.match(s, /data-rcturn="0"/);
});
