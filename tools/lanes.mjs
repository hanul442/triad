// 5대 동선 실측(M1-4): AI 판을 돌려 비전투 차량(보급·구급·구난·자주포·다연장·지휘차)이
// 전방 구역(05p2 zoneAt=front)에 머문 시간과 잃은 수를 센다.
// 사용: node tools/lanes.mjs [판 수=8] [크기=m] [초=480] [세력=4] [첫 시드=1]
import { loadGame, seedRandom } from '../test/harness.mjs';
const games = +(process.argv[2] || 8), size = process.argv[3] || 'm', secs = +(process.argv[4] || 480), nn = +(process.argv[5] || 4), s0 = +(process.argv[6] || 1);
export const NONCOMBAT = { sup: 1, amb: 1, rec: 1, spg: 1, mlrs: 1, korando: 1, rexton: 1, tasman: 1 };
export function lanesRun(seed, opt = {}) {
  const T = loadGame(); seedRandom(T, seed);
  const S = { born: 0, lost: 0, lostFront: 0, lostBy: {}, sec: 0, secFront: 0, secBuf: 0, types: {}, errs: 0 };
  const seenIds = new Set();
  T.__set('__lnKill', (u) => {
    if (!NONCOMBAT[u.type]) return;
    const z = T.__eval('zoneAt')(u.nat, u.x, u.z);
    S.lost++; if (z === 'front') S.lostFront++; S.types[u.type] = S.types[u.type] || { born: 0, lost: 0, front: 0 }; S.types[u.type].lost++; if (z === 'front') S.types[u.type].front++;
  });
  T.__eval(`{const _k=kill;kill=function(u,by){if(G&&G.units.includes(u))__lnKill(u,by);return _k.apply(this,arguments);};}`);
  const slots = ['ai', 'ai', 'ai', 'ai'].map((s, i) => i < nn ? 'ai' : 'none');
  T.newGame({ slots, size, diff: 'normal', fog: true, speed: 0, seed });
  const zoneAt = T.__eval('zoneAt');
  for (let i = 0; i < secs * 10 && !T.G.over; i++) {
    T.rtTick(0.1);
    if (i % 10 === 9) for (const u of T.G.units) {
      if (!NONCOMBAT[u.type]) continue;
      if (!seenIds.has(u.id)) { seenIds.add(u.id); S.born++; (S.types[u.type] = S.types[u.type] || { born: 0, lost: 0, front: 0 }).born++; }
      S.sec++; const z = zoneAt(u.nat, u.x, u.z); if (z === 'front') S.secFront++; else if (z === 'buffer') S.secBuf++;
    }
  }
  S.errs = (T.G.errs || []).length; S.time = T.G.time;
  return S;
}
if (process.argv[1] && process.argv[1].endsWith('lanes.mjs')) {
  const A = { born: 0, lost: 0, lostFront: 0, sec: 0, secFront: 0, secBuf: 0, errs: 0, types: {} };
  for (let k = 0; k < games; k++) {
    const S = lanesRun(s0 + k);
    for (const key of ['born', 'lost', 'lostFront', 'sec', 'secFront', 'secBuf', 'errs']) A[key] += S[key];
    for (const [t, v] of Object.entries(S.types)) { const a = A.types[t] = A.types[t] || { born: 0, lost: 0, front: 0 }; a.born += v.born; a.lost += v.lost; a.front += v.front; }
    console.log(`seed ${s0 + k}: ${S.time.toFixed(0)}s, 비전투 차량 ${S.born}대 중 ${S.lost}대 잃음(전방 ${S.lostFront}), 전방 체류 ${(100 * S.secFront / Math.max(1, S.sec)).toFixed(1)}%, errs ${S.errs}`);
  }
  console.log(`합계 ${games}판: 비전투 차량 ${A.born}대, 잃음 ${A.lost}대 (${(100 * A.lost / Math.max(1, A.born)).toFixed(1)}%), 그중 전방 ${A.lostFront}대; 전방 체류 ${(100 * A.secFront / Math.max(1, A.sec)).toFixed(1)}%, 완충 ${(100 * A.secBuf / Math.max(1, A.sec)).toFixed(1)}%, errs ${A.errs}`);
  for (const [t, v] of Object.entries(A.types)) console.log(`  ${t}: ${v.born}대, 잃음 ${v.lost} (전방 ${v.front})`);
}
