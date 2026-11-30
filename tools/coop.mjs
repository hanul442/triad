// 협동·호위·전선·헬기 착륙·제공권 측정: AI끼리 여러 판을 돌려 아래를 센다.
//  - 지원·지휘 차량(보급·구난·구급·연락·지휘차·이동 지휘소)이 몇 대 나와 몇 대 부서졌나, 부서질 때 호위가 있었나·전선보다 앞이었나
//  - 전투 부대가 혼자 떨어져 있는 비율(2.5칸 안에 아군 전투 부대가 없음), 전선(같은 편 전투 부대의 앞뒤 퍼짐)
//  - 헬기 투입이 내려앉은 자리: 가장 가까운 적까지 거리, 아군 전선보다 몇 칸 앞인가
//  - 항공(전투기·공격헬기·수송헬기) 출격이 적 대공 우산 안으로 들어간 비율, 격추
//  - 이긴 쪽이 숫자(살아 있는 부대 수)로 앞섰나
// 사용: node tools/coop.mjs [판 수=8] [크기=m]  (EXTRA=n: 빨강(1)에 시작 소총분대 n개를 더 줘서 숫자의 힘을 본다)
import { loadGame, playAI, seedRandom } from '../test/harness.mjs';

const GAMES = +(process.argv[2] || 8), SIZE = process.argv[3] || 'm', EXTRA = +(process.env.EXTRA || 0), SEED0 = +(process.env.SEED0 || 3000);
// FORCE=n: 양쪽 시작 병력을 기본 8개 대신 n배로(소총 분대 위주로 늘림) — 시작 병력 수가 승패를 가르는지 본다
const MULT = +(process.env.FORCE || 1);
const BASE = ['rifle','rifle','rifle','mg','at','sniper','mortar','ifv'];
const FORCE = MULT === 1 ? undefined : Array.from({ length: Math.round(BASE.length * MULT) }, (_, i) => BASE[i % BASE.length]);
const LOGI = { sup: 1, rec: 1, amb: 1, korando: 1, rexton: 1, tasman: 1 };
const S = { logiN: 0, logiDead: 0, logiDeadEsc: 0, logiDeadAhead: 0, logiDeadNear: 0, lone: 0, combat: 0, spread: 0, spreadN: 0, heli: 0, heliNear: 0, heliAhead: 0, heliD: 0, heliAheadD: 0,
  air: 0, airUmb: 0, airDown: 0, wins: [0, 0, 0], numWin: 0, numLose: 0, numTie: 0, len: 0, errs: 0, blocks: 0, lzRefuse: 0 };
const byKiller = {};
for (let g = 0; g < GAMES; g++) {
  const T = loadGame(); seedRandom(T, SEED0 + g);
  const UT = T.UT;
  const wrap = (name, fn) => { const orig = T.__get(name); if (orig) T.__set(name, fn(orig)); };
  const isCombat = u => { const t = UT[u.type]; return !t.fly && !t.logi && !t.ind && u.type !== 'amb' && t.rng && t.rng[1] > 0; };
  // 세력 n의 전선 x 위치: 전투 부대의 x를 적 쪽에서 본 75% 지점(앞쪽 무리) — 0은 왼쪽(x 작음), 1은 오른쪽
  const fwd = (n, x) => n === 0 ? x : T.N - x;
  const frontOf = (G, n) => { const xs = G.units.filter(u => u.nat === n && isCombat(u)).map(u => fwd(n, u.x)).sort((a, b) => a - b); return xs.length ? xs[Math.floor(xs.length * .75)] : null; };
  const seenLogi = new Set();
  wrap('kill', o => function (u, by) { const G = T.G;
    if (LOGI[u.type] && G.units.includes(u)) { S.logiDead++; if (u.escBy != null) S.logiDeadEsc++;
      const f = frontOf(G, u.nat); if (f != null && fwd(u.nat, u.x) > f - .5) S.logiDeadAhead++;
      if (G.units.some(e => e.nat === u.nat && isCombat(e) && Math.hypot(e.x - u.x, e.z - u.z) < 3)) S.logiDeadNear++;
      const k = by ? by.type : '?'; byKiller[k] = (byKiller[k] || 0) + 1; }
    return o.apply(this, arguments); });
  wrap('heliInsert', o => function (n, r, c) { const G = T.G; const x = c + .5, z = r + .5; S.heli++;
    let dm = 99; for (const e of G.units) if (e.nat !== n && !UT[e.type].fly) dm = Math.min(dm, Math.hypot(e.x - x, e.z - z));
    S.heliD += dm; if (dm < 5) S.heliNear++;
    const f = frontOf(G, n); if (f != null) { const a = fwd(n, x) - f; S.heliAheadD += a; if (a > 1.5) S.heliAhead++; }
    return o.apply(this, arguments); });
  const AIRK = { air: 1, gunship: 1, heli: 1 };
  wrap('support', o => function (n, k, r, c) { const ok = o.apply(this, arguments);
    if (ok && AIRK[k]) { const G = T.G; S.air++; const x = c + .5, z = r + .5;
      if (G.units.some(e => e.nat !== n && (e.type === 'aa' && Math.hypot(e.x - x, e.z - z) < 8 || (e.type === 'zu' || e.type === 'spaa') && Math.hypot(e.x - x, e.z - z) < 14))) S.airUmb++; }
    return ok; });
  let cnt3 = null;
  const check = G => {
    for (const u of G.units) if (LOGI[u.type] && !seenLogi.has(u.id)) { seenLogi.add(u.id); S.logiN++; }
    if (G.time < 20) return;
    if (cnt3 == null && G.time > 240) cnt3 = G.order.map(n => G.units.filter(u => u.nat === n && isCombat(u)).length);
    for (const n of G.order) { const C = G.units.filter(u => u.nat === n && isCombat(u)); if (C.length < 3) continue;
      for (const u of C) { S.combat++; if (!C.some(o => o !== u && Math.hypot(o.x - u.x, o.z - u.z) < 2.5)) S.lone++; }
      const xs = C.map(u => fwd(n, u.x)).sort((a, b) => a - b); S.spread += xs[Math.floor(xs.length * .9)] - xs[Math.floor(xs.length * .1)]; S.spreadN++; } };
  wrap('kill', o => function (u, by) { if (UT[u.type] && UT[u.type].fly && T.G.units.includes(u) && (u.type === 'gunship')) S.airDown++; return o.apply(this, arguments); });
  await playAI(T, { size: SIZE, seed: SEED0 + g, check, force: FORCE });
  const G = T.G; S.len += G.time; S.errs += (G.errs || []).length;
  const w = G.over ? G.over.win : null; S.wins[w === 0 ? 0 : w === 1 ? 1 : 2]++;
  if (cnt3 && w != null) { const a = cnt3[G.order.indexOf(w)], b = cnt3[G.order.indexOf(w === 0 ? 1 : 0)]; if (a > b) S.numWin++; else if (a < b) S.numLose++; else S.numTie++; }
  const tn = T.__eval('typeof TAC_N!=="undefined"?TAC_N:null');
  process.stderr.write(`판 ${g + 1}: ${(G.time / 60).toFixed(1)}분 승자 ${w} (${G.over && G.over.why})\n`);
}
const pc = (a, b) => b ? (100 * a / b).toFixed(0) + '%' : '-';
console.log(`${GAMES}판 (${SIZE}) · 평균 ${(S.len / GAMES / 60).toFixed(1)}분 · 오류 ${S.errs} · 승: 파랑 ${S.wins[0]} 빨강 ${S.wins[1]} 없음 ${S.wins[2]}`);
console.log(`지원·지휘 차량: 판당 ${(S.logiN / GAMES).toFixed(1)}대 나와 ${(S.logiDead / GAMES).toFixed(1)}대 파괴 (${pc(S.logiDead, S.logiN)}) · 파괴 때 호위 ${pc(S.logiDeadEsc, S.logiDead)} · 전선 앞에서 ${pc(S.logiDeadAhead, S.logiDead)} · 3칸 안 아군 전투 부대 ${pc(S.logiDeadNear, S.logiDead)}`);
console.log('  누가 부쉈나:', JSON.stringify(Object.fromEntries(Object.entries(byKiller).sort((a, b) => b[1] - a[1]))));
console.log(`전투 부대 홀로 떨어짐(2.5칸 안 아군 없음): ${pc(S.lone, S.combat)} · 전선 앞뒤 퍼짐(10~90%): ${(S.spread / Math.max(1, S.spreadN)).toFixed(1)}칸`);
console.log(`헬기 투입 판당 ${(S.heli / GAMES).toFixed(1)}번 · 적 5칸 안 착륙 ${pc(S.heliNear, S.heli)} · 전선보다 1.5칸 넘게 앞 ${pc(S.heliAhead, S.heli)} · 평균 적까지 ${(S.heliD / Math.max(1, S.heli)).toFixed(1)}칸 · 전선 대비 ${(S.heliAheadD / Math.max(1, S.heli)).toFixed(1)}칸`);
console.log(`항공 출격 판당 ${(S.air / GAMES).toFixed(1)}번 · 적 대공 우산 안 ${pc(S.airUmb, S.air)} · 공격헬기 격추 판당 ${(S.airDown / GAMES).toFixed(1)}`);
console.log(`4분 때 전투 부대가 더 많던 쪽이 이김 ${S.numWin} · 적던 쪽이 이김 ${S.numLose} · 같음 ${S.numTie}`);
