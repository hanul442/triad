// 첫 교전 늦는 이유 보기: 판마다 첫 사격까지 15초마다 세력별 상태(가진 거점·주공 목표·가장 가까운 적과의 거리·움직이는 지상 부대)를 찍는다.
// 사용: node tools/first.mjs [판 수=8] [크기=m] [자세히=0]   (SEED=3000, OFF=모듈.off 이름 쉼표로)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
if (isMainThread) {
  const GAMES = +(process.argv[2] || 8), SIZE = process.argv[3] || 'm', V = +(process.argv[4] || 0), W = Math.min(cpus().length, GAMES);
  const seed0 = +(process.env.SEED || 3000); let next = 0, done = 0; const R = [];
  await new Promise(res => { for (let w = 0; w < W; w++) { const wk = new Worker(new URL(import.meta.url), { workerData: { SIZE } });
    const feed = () => wk.postMessage(next < GAMES ? seed0 + next++ : null);
    wk.on('message', m => { R.push(m); if (++done === GAMES) res(); else feed(); }); wk.on('error', e => console.error(e)); feed(); } });
  R.sort((a, b) => a.seed - b.seed);
  for (const r of R) { console.log(`판 ${r.seed}: 첫 교전 ${r.first ?? '-'}초 ${r.who || ''} 시작 거리 ${r.d0} 거점 ${r.no}`); if (V) for (const l of r.log) console.log('   ' + l); }
  const f = R.map(r => r.first ?? 300); const avg = f.reduce((a, b) => a + b, 0) / f.length; const s = [...f].sort((a, b) => a - b);
  console.log(`${R.length}판 첫 교전 평균 ${avg.toFixed(0)}초 · 중앙값 ${s[s.length >> 1]}초 · 최소 ${s[0]} 최대 ${s[s.length - 1]}`);
  process.exit(0);
} else {
  const { loadGame } = await import('../test/harness.mjs');
  parentPort.on('message', async seed => { if (seed == null) process.exit(0); parentPort.postMessage(one(seed)); });
  function one(seed) {
    const T = loadGame(); for (const k of (process.env.OFF || '').split(',').filter(Boolean)) T.__eval(k + '.off=1');
    T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: workerData.SIZE, diff: 'normal', fog: true, speed: 0, seed });
    const G = T.G, UT = T.UT; const S = { seed, first: null, log: [], no: G.objs.length };
    const gr = n => G.units.filter(u => u.nat === n && !UT[u.type].fly && !UT[u.type].logi && UT[u.type].cls !== 'air');
    const near = () => { let b = 1e9; const A = gr(0), B = gr(1); for (const a of A) for (const c of B) { const d = Math.hypot(a.x - c.x, a.z - c.z); if (d < b) b = d; } return b; };
    S.d0 = near().toFixed(0);
    for (let i = 0; i < 3000 && !G.over; i++) { T.rtTick(0.1);
      if (S.first == null) { const f = G.units.find(u => u.firedT != null && !UT[u.type].fly); if (f) { S.first = Math.round(G.time); S.who = f.type + '@' + f.nat; break; } }
      if (i % 150 === 0) { const parts = [];
        for (const n of [0, 1]) { const P = G.plan && G.plan[n]; const own = G.objs.filter(o => G.map[o.r][o.c].owner === n).length;
          const m = P && P.T && P.T.find(x => x.id === P.main); const U = gr(n); const mv = U.filter(u => u.path && u.path.length).length;
          const tasks = P && P.a ? Object.values(P.a).reduce((a, id) => (a[id] = (a[id] || 0) + 1, a), {}) : {};
          parts.push(`n${n} 거점${own} 주공 ${m ? m.id + (m.go ? '!' : '?') + (m.unk ? 'u' : '') : '-'} 과제 ${JSON.stringify(tasks)} 이동 ${mv}/${U.length}`); }
        S.log.push(`${Math.round(G.time)}초 근접 ${near().toFixed(1)}칸 | ` + parts.join(' | ')); } }
    return S;
  }
}
