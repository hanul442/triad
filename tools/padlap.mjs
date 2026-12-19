// 헬기장(FARP) 터·패드가 거점 시설(거점 모형 터 o.fp)·건물·다른 기지 시설과 겹치는지 센다.
// node tools/padlap.mjs [판 수]  — 여러 지도·크기·시드에서 세력마다 거점을 다 가진 채 헬기장 자리를 고른다.
import { loadGame, seedRandom } from '../test/harness.mjs';
const T = loadGame(); const F = n => T.__get(n) ?? T.__eval(n);
const LAY = ['city', 'country', 'forest', 'port', 'sub', 'ind', 'old', 'canal', 'airfield', 'alpine'];
const NS = +(process.argv[2] || 3); const SZ = (process.argv[3] || 's,m').split(',');
if (process.env.OFF) T.__eval('PADFIT.off=1');   // 고치기 전과 비교
let pick = 0, otot = 0, obad = 0, ms = 0; let tot = 0, bad = { lmk: 0, bldg: 0, base: 0, notClean: 0 }, ex = [];
const ROT = .62;   // 회전날개 반지름(칸)
for (const layout of LAY) for (const size of SZ) for (let seed = 1; seed <= NS; seed++) {
  try { T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size, seed, layout, fog: false }); } catch (e) { continue; }
  const G = T.G; seedRandom(T, seed); for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } T.rtTick(.1); G.units = G.units.filter(u => 0); T.bump();
  for (const n of [0, 1]) {
    G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = n; });
    const t1 = performance.now(); const oth = F('baseOthers')(n, 'farp');
    const sp = F('baseObjSpot')(n, 'farp', oth) || F('baseSpot')(n, 'farp', oth); if (!sp) continue;
    pick = Math.max(pick, performance.now() - t1); const fp = F('baseMake')(n, 'farp', sp, 1); G.base[n].farp = { id: fp.id, n, at: 0, needObj: 0, _last: { x: fp.x, z: fp.z } };
    const t0 = performance.now(); const sl = F('farpSlots')(fp); tot++; ms = Math.max(ms, performance.now() - t0); if (fp._pf && fp._pf.clean < sl.length) bad.notClean++;
    const hits = new Set();
    const h = F('siteHalf')('farp');
    const pts = [];   // 터 사각 표본 + 패드 원 표본
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) pts.push([fp.x - h + 2 * h * i / 6, fp.z - h + 2 * h * j / 6, 'site']);
    sl.forEach(([x, z], k) => { pts.push([x, z, 'pad' + k]); for (let a = 0; a < 32; a++) for (const q of [ROT * .98, ROT * .6]) pts.push([x + Math.cos(a / 32 * 6.283) * q, z + Math.sin(a / 32 * 6.283) * q, 'pad' + k]); });
    for (const [x, z, w] of pts) {
      const r = Math.floor(z), c = Math.floor(x); if (!G.map[r] || !G.map[r][c]) continue;
      if (G.map[r][c].t === 'bldg') hits.add('bldg:' + w);
      for (const o of G.objs) { const p = o.fp || { r0: o.r, r1: o.r, c0: o.c, c1: o.c }; if (x >= p.c0 && x < p.c1 + 1 && z >= p.r0 && z < p.r1 + 1) hits.add('lmk:' + w + ':' + o.name); }
      for (const f of G.forts || []) { if (!f.base || f === fp || f.id === fp.id) continue; const hf = F('siteHalf')(f.k); if (Math.abs(f.x - x) < hf && Math.abs(f.z - z) < hf) hits.add('base:' + w + ':' + f.k); }
    }
    let any = false;
    for (const k of ['lmk', 'bldg', 'base']) if ([...hits].some(s => s.startsWith(k + ':'))) { bad[k]++; any = true; }
    if (any && ex.length < 12) ex.push(`${layout}/${size}/${seed} n${n} @${fp.x},${fp.z} ${[...hits].slice(0, 4).join(' ')}`);
    // 다음 세력이 이 시설을 피하도록 그대로 둔다
  }
  // 거점 헬기장(병원·헬기장 거점) 둘레 패드
  G.objs.forEach((o, i) => { if (!F('ohpIs')(o)) return; const g = F('ohpGeo')(i); if (g.roof) return; otot++;
    const bad1 = g.slots.slice(1).some(([x, z]) => { for (let a = 0; a < 32; a++) for (const q of [0, ROT * .98, ROT * .6]) { const px = x + Math.cos(a / 32 * 6.283) * q, pz = z + Math.sin(a / 32 * 6.283) * q; const t = G.map[Math.floor(pz)]?.[Math.floor(px)]; if (!t || t.t === 'bldg') return true; for (const o2 of G.objs) { const p = o2.fp; if (p && px >= p.c0 && px < p.c1 + 1 && pz >= p.r0 && pz < p.r1 + 1) return true; } } return false; });
    if (bad1) { obad++; if (ex.length < 16) ex.push(`ohp ${layout}/${size}/${seed} ${o.name} slots ${JSON.stringify(g.slots.map(p => p.map(v => +v.toFixed(2))))} fp ${JSON.stringify(o.fp)}`); } });
}
console.log(JSON.stringify({ tot, bad, otot, obad, pickMaxMs: Math.round(pick), slotMaxMs: Math.round(ms) }), '\n' + ex.join('\n'));
