// 노는 보병 자세히: idle.mjs 분류마다 '한 번 놀기' 길이·가까운 아는 적 거리·소대 상태 경과·_culm을 모은다.
// 사용: node tools/idlewhy.mjs [판 수=8] [크기=m]  (SEED=4000)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
if (isMainThread) {
  const GAMES = +(process.argv[2] || 8), SIZE = process.argv[3] || 'm', W = Math.min(cpus().length, GAMES);
  const seed0 = +(process.env.SEED || 4000); let next = 0, done = 0; const R = [];
  await new Promise(res => { for (let w = 0; w < W; w++) { const wk = new Worker(new URL(import.meta.url), { workerData: { SIZE } });
    const feed = () => wk.postMessage(next < GAMES ? seed0 + next++ : null);
    wk.on('message', m => { R.push(m); if (++done === GAMES) res(); else feed(); }); wk.on('error', e => console.error(e)); feed(); } });
  const tot = R.reduce((a, r) => a + r.n, 0);
  const C = {}; for (const r of R) for (const [k, v] of Object.entries(r.cat)) { const c = C[k] || (C[k] = { s: 0, runs: [], kd: [], st: [], culm: {}, ex: {} }); c.s += v.s; c.runs.push(...v.runs); c.kd.push(...v.kd); c.st.push(...v.st); for (const [a, b] of Object.entries(v.culm)) c.culm[a] = (c.culm[a] || 0) + b; for (const [a, b] of Object.entries(v.ex)) c.ex[a] = (c.ex[a] || 0) + b; }
  const med = a => { if (!a.length) return '-'; const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1].toFixed(0); };
  for (const [k, c] of Object.entries(C).sort((a, b) => b[1].s - a[1].s).slice(0, +(process.env.TOP || 18))) {
    console.log(k.padEnd(34), (100 * c.s / tot).toFixed(2) + '%p', 'runs', c.runs.length, 'len중앙', med(c.runs), 'max', Math.max(...c.runs, 0).toFixed(0), 'kd중앙', med(c.kd), 'st경과', med(c.st));
    console.log('   culm', JSON.stringify(c.culm), 'ex', JSON.stringify(Object.fromEntries(Object.entries(c.ex).sort((a, b) => b[1] - a[1]).slice(0, 8))));
  }
  process.exit(0);
} else {
  const { loadGame, playAI } = await import('../test/harness.mjs');
  parentPort.on('message', async seed => { if (seed == null) process.exit(0); parentPort.postMessage(await one(seed)); });
  async function one(seed) {
    const T = loadGame(); const S = { n: 0, cat: {} }; const UT = T.UT; const run = new Map();
    const C = k => S.cat[k] || (S.cat[k] = { s: 0, runs: [], kd: [], st: [], culm: {}, ex: {} });
    const end = (id, g) => { const r = run.get(id); if (r) { C(r.k).runs.push(r.n); run.delete(id); } };
    const check = g => {
      const P = g.plat || []; const KN = {};
      for (const u of g.units) { const ty = UT[u.type]; if (ty.cls !== 'inf' || ty.ind) continue; S.n++;
        if (!(u.path && u.path.length)) { u.__still = (u.__still || 0) + 1; } else { u.__still = 0; end(u.id); continue; }
        if (!(u.__still > 30 && (g.time - (u.firedT ?? -99)) > 30)) { end(u.id); continue; }
        const p = u.pl && P.find(q => q.id === u.pl && q.mem.includes(u.id));
        let k;
        if (u.cqb) k = 'cqb'; else if (u.post) k = 'post'; else if (u.rearm) k = 'rearm'; else if (u.job) k = 'job:' + (u.job.t || u.job.type || '?'); else if (u.towBy != null) k = 'tow';
        else if (!p) k = 'nopl:' + u.type;
        else { const fl = p._pd ? 'pd' : p._dep ? 'dep' : p.mode === 'defend' && p.obj ? 'garrison' : p.mode;
          k = 'pl:' + fl + ':' + p.st + ':' + (u.tk ? u.tk.role : '-'); }
        const c = C(k); c.s++;
        const K = KN[u.nat] || (KN[u.nat] = T.__eval('tacKnown')(u.nat)); let kd = 99; for (const q of K) kd = Math.min(kd, Math.hypot(q.x - u.x, q.z - u.z)); c.kd.push(kd);
        if (p) { c.st.push(g.time - (p.stT ?? g.time)); const cu = String(p._culm || '-'); c.culm[cu] = (c.culm[cu] || 0) + 1;
          const ex = (u.hold ? 'hold ' : '') + (u.brk ? 'brk ' : '') + (u.climb ? 'climb ' : '') + (u.in != null ? 'in ' : '') + (u.tk && u.tk.why ? u.tk.why : '') + (p._stallT && g.time < p._stallT ? 'stall ' : '') + (u.dest ? 'dest ' : '') + (u._iwT > g.time ? 'iwcd ' : '') + (p.obj ? '' : 'noobj ') + (u.morale != null && u.morale < 30 ? 'lowmor ' : '') + (u.supp > 50 ? 'supp ' : '');
          c.ex[ex || '.'] = (c.ex[ex || '.'] || 0) + 1; }
        const r = run.get(u.id); if (r && r.k === k) r.n++; else { end(u.id); run.set(u.id, { k, n: 1 }); } }
    };
    try { await playAI(T, { slots: ['ai', 'ai', 'none', 'none'], size: workerData.SIZE, seed, check }); } catch (e) { S.crash = String(e).slice(0, 200); }
    for (const id of [...run.keys()]) end(id); return S;
  }
}
