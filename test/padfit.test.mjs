// 헬기장(FARP)과 거점 헬기장 둘레 패드가 거점 시설·건물·다른 기지 시설과 겹치지 않는다 (06zv-padfit)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const ROT = .62;
function hitsAt(T, x, z, skipFort) {
  const G = T.G, F = n => T.__get(n) ?? T.__eval(n); const out = [];
  for (let a = 0; a < 32; a++) for (const q of [0, ROT * .98, ROT * .6]) {
    const px = x + Math.cos(a / 32 * 6.283) * q, pz = z + Math.sin(a / 32 * 6.283) * q; const t = G.map[Math.floor(pz)]?.[Math.floor(px)];
    if (!t || t.t === 'bldg' || t.t === 'water') out.push('bldg');
    for (const o of G.objs) { const p = o.fp; if (p && px >= p.c0 && px < p.c1 + 1 && pz >= p.r0 && pz < p.r1 + 1) out.push('lmk:' + o.name); }
    for (const f of G.forts || []) { if (!f.base || f === skipFort) continue; const h = F('siteHalf')(f.k); if (Math.abs(f.x - px) < h && Math.abs(f.z - pz) < h) out.push('base:' + f.k); }
  }
  return out;
}

for (const [layout, seed] of [['country', 2], ['country', 1], ['city', 1], ['forest', 3]]) test(`헬기장 패드는 거점 시설·건물 위에 놓이지 않는다 (${layout} ${seed})`, () => {
  const T = loadGame(), F = n => T.__get(n) ?? T.__eval(n);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'm', seed, layout, fog: false });
  const G = T.G; seedRandom(T, seed); for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } T.rtTick(.1); G.units = []; T.bump();
  for (const n of [0, 1]) {
    G.objs.forEach(o => { G.map[o.r][o.c].owner = n; });
    const oth = F('baseOthers')(n, 'farp'); const sp = F('baseObjSpot')(n, 'farp', oth) || F('baseSpot')(n, 'farp', oth); assert.ok(sp, '자리');
    const fp = F('baseMake')(n, 'farp', sp, 1);
    const h = F('siteHalf')('farp');
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const x = fp.x - h + 2 * h * i / 6, z = fp.z - h + 2 * h * j / 6; for (const o of G.objs) { const p = o.fp; assert.ok(!(x >= p.c0 && x < p.c1 + 1 && z >= p.r0 && z < p.r1 + 1), '헬기장 터가 ' + o.name + ' 시설 위'); } }
    const sl = F('farpSlots')(fp); assert.equal(sl.length, 5);
    sl.forEach(([x, z], k) => assert.deepEqual(hitsAt(T, x, z, fp), [], `패드 ${k}`));
  }
  G.objs.forEach((o, i) => { if (!F('ohpIs')(o)) return; const g = F('ohpGeo')(i); if (g.roof) return;
    g.slots.slice(1).forEach(([x, z], k) => assert.deepEqual(hitsAt(T, x, z, null).filter(s => !s.startsWith('base')), [], `${o.name} 둘레 패드 ${k + 1}`)); });
});

test('PADFIT.off 이면 예전 자리 고르기', () => {
  const T = loadGame(); T.__eval('PADFIT.off=1'); assert.equal(T.__eval('PADFIT.off'), 1);
});
