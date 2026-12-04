// 성능 분석: 시드 고정 AI 게임에서 함수별 누적 시간과 틱 시간 분포(p50/p99/최대)를 잰다.
// 사용: node tools/prof.mjs [크기=m] [초=240] [시드=3] [세력=4] [함수,함수...]
import { loadGame, seedRandom } from '../test/harness.mjs';
const size = process.argv[2] || 'm', secs = +(process.argv[3] || 240), seed = +(process.argv[4] || 3), nn = +(process.argv[5] || 4);
const names = (process.argv[6] || 'aiThink,navPath,navGrid,menTick,menMoveSpot,menFree,menClear,seen,unitFov,visSet,rtShoot,pathTo,orderMove,orderMoveTo,canHit,los,hotAt,supTick,casTick,frontTick,zoneTick,navComp,deploySpots').split(',');
const T = loadGame(); seedRandom(T, seed);
const st = {}; let depth = {};
for (const n of names) {
  const f = T.__get(n); if (typeof f !== 'function') { continue; }
  const s = st[n] = { t: 0, c: 0, tick: 0, max: 0 }; depth[n] = 0;
  T.__set(n, function (...a) { if (depth[n]++) { try { return f.apply(this, a); } finally { depth[n]--; } }
    s.c++; const t0 = performance.now(); try { return f.apply(this, a); } finally { const d = performance.now() - t0; s.t += d; s.tick += d; depth[n]--; } });
}
const slots = ['ai', 'ai', 'ai', 'ai'].map((s, i) => i < nn ? 'ai' : 'none');
T.newGame({ slots, size, diff: 'normal', fog: true, speed: 0, seed });
const ticks = []; const spikes = [];
for (let i = 0; i < secs * 10 && !T.G.over; i++) {
  for (const n in st) st[n].tick = 0;
  const a = performance.now(); T.rtTick(0.1); const d = performance.now() - a; ticks.push(d);
  for (const n in st) st[n].max = Math.max(st[n].max, st[n].tick);
  if (d > 60) spikes.push([i, d.toFixed(0), Object.entries(st).filter(([, s]) => s.tick > 5).map(([k, s]) => k + ':' + s.tick.toFixed(0)).join(' ')]);
}
const tot = ticks.reduce((a, b) => a + b, 0), so = ticks.slice().sort((a, b) => a - b), q = p => so[Math.min(so.length - 1, Math.floor(so.length * p))].toFixed(1);
console.log(`${size} seed ${seed} n${nn}: ${ticks.length} ticks, avg ${(tot / ticks.length).toFixed(2)} ms, p50 ${q(.5)} p90 ${q(.9)} p99 ${q(.99)} max ${so[so.length - 1].toFixed(1)}, units ${T.G.units.length}`);
for (const [n, s] of Object.entries(st).sort((a, b) => b[1].t - a[1].t)) if (s.c) console.log(n.padEnd(14), (s.t / tot * 100).toFixed(1).padStart(5) + '%', String(s.c).padStart(8), 'calls', (s.t / ticks.length).toFixed(2).padStart(6), 'ms/tick  max', s.max.toFixed(1));
console.log('spikes >60ms:', spikes.length); for (const s of spikes.slice(0, 15)) console.log(' ', s.join(' | '));
