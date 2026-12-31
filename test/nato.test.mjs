// 나토 군대부호(08zz2-nato): 모든 병종에 부호가 있고, 진영마다 테두리가 다르고, 겹친 부호를 벌리고, 시뮬레이션은 건드리지 않는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function start(slots = ['ai', 'ai', 'none', 'none'], seed = 3) {
  const T = loadGame(); seedRandom(T, seed); T.newGame({ slots, size: 's', seed, fog: false, speed: 0 }); return T;
}
const parts = s => [...s.matchAll(/<(path|circle|rect|text)/g)].length;

test('모든 병종에 제 부호가 있고 두 진영 모두 그려진다', () => {
  const T = loadGame(); const tab = T.__eval('NATO_T'), svg = T.__eval('natoSvg');
  for (const t of T.TYPES) {
    assert.ok(tab[t], `부호 없음: ${t}`);
    for (let n = 0; n < 2; n++) { const s = svg(n, t); assert.ok(parts(s) >= 3, `${t} 그림이 비었다`); assert.doesNotMatch(s, /NaN|undefined/, t); }
  }
});

test('서로 다른 병종은 부호가 다르다', () => {
  const T = loadGame(); const svg = T.__eval('natoSvg'); const seen = new Map();
  for (const t of T.TYPES) { const s = svg(0, t); assert.ok(!seen.has(s), `${t}와 ${seen.get(s)}가 같은 부호`); seen.set(s, t); }
});

test('진영마다 테두리 모양이 다르고, 병과를 모르는 부대는 ?만 나온다', () => {
  const T = loadGame(); const svg = T.__eval('natoSvg');
  assert.equal(new Set([0, 1].map(n => /class="fr" d="([^"]+)"/.exec(svg(n, 'rifle'))[1])).size, 2);
  assert.equal(T.__eval('NATS.length'), 2, '세력은 둘뿐이다');
  const q = svg(1, 'tank', undefined, true); assert.match(q, />\?</); assert.notEqual(q, svg(1, 'tank'));
});

test('부대 이름표: 부호로 나오고, 예전 이름표로도 바꿀 수 있다', () => {
  const T = start(); const N = T.__eval('NATO'); const u = T.G.units.find(x => x.type === 'rifle');
  assert.match(T.__get('v3UnitTag')(u), /class="nsv"/);
  N.mode = 'off'; const old = T.__get('v3UnitTag')(u); assert.doesNotMatch(old, /nsv/); assert.match(old, /class="ty/);
});

test('겹친 부호는 벌어지고 한도 안에서만 움직인다', () => {
  const T = loadGame(); const sp = T.__eval('natoSpread');
  const it = [0, 1, 2].map(i => ({ x: 100 + i, y: 100, w: 40, h: 40 })); sp(it, []);
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
    const dx = Math.abs(it[i].x + it[i].ox - it[j].x - it[j].ox), dy = Math.abs(it[i].y + it[i].oy - it[j].y - it[j].oy);
    assert.ok(dx > 30 || dy > 30, `아직 겹침 ${dx.toFixed(1)},${dy.toFixed(1)}`);
  }
  for (const a of it) assert.ok(Math.abs(a.ox) <= 46 && Math.abs(a.oy) <= 46);
});

test('멀리 볼 때: 가까이 모인 소대만 묶고, 묶인 부대는 한 번만 센다', () => {
  const T = start(); const G = T.G, N = T.__eval('NATO'); T.rtRun(2); N.isFar = true; T.__get('natoGroup')(null, 0);
  assert.ok(N.lead.size > 0, '묶인 소대가 있다');
  const all = [];
  for (const [id, P] of N.lead) { assert.ok(P.us.length >= 2); assert.equal(P.us[0].id, id); assert.ok(!N.hide.has(id));
    assert.equal(new Set(P.us.map(u => u.nat + '|' + u.pq)).size, 1); all.push(...P.us.map(u => u.id)); }
  assert.equal(new Set(all).size, all.length); assert.equal(all.length - N.lead.size, N.hide.size);
  assert.ok(G.units.length > N.hide.size);
});
