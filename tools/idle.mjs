// 노는 보병 나누기: tac.mjs와 같은 '가만히 노는 보병'(30초 넘게 길 없음 + 30초 안 쏨)을 이유별로 나눠 센다.
// 사용: node tools/idle.mjs [판 수=8] [크기=m]   (SEED=3000, OFF=모듈.off 이름 쉼표로)
// 나누는 칸: 소대 없음(비전술 병종), 소대 mode·표시(_pd 계획 방어, _dep 흑 소대 후방, garrison 거점 경계), 소대 상태(st), 첫 교전 전/후.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
if (isMainThread) {
  const GAMES = +(process.argv[2] || 8), SIZE = process.argv[3] || 'm', W = Math.min(cpus().length, GAMES);
  const seed0 = +(process.env.SEED || 3000); let next = 0, done = 0; const R = [];
  await new Promise(res => { for (let w = 0; w < W; w++) { const wk = new Worker(new URL(import.meta.url), { workerData: { SIZE } });
    const feed = () => wk.postMessage(next < GAMES ? seed0 + next++ : null);
    wk.on('message', m => { R.push(m); if (++done === GAMES) res(); else feed(); }); wk.on('error', e => console.error(e)); feed(); } });
  const tot = R.reduce((a, r) => a + r.n, 0), idle = R.reduce((a, r) => a + r.idle, 0);
  console.log(`${R.length}판 평균 ${(R.reduce((a, r) => a + r.len, 0) / R.length / 60).toFixed(1)}분 · 첫 교전 ${(R.reduce((a, r) => a + (r.first ?? r.len), 0) / R.length).toFixed(0)}초 · 노는 보병 ${(100 * idle / tot).toFixed(1)}%`);
  const C = {}; for (const r of R) for (const [k, v] of Object.entries(r.cat)) C[k] = (C[k] || 0) + v;
  for (const [k, v] of Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(k.padEnd(40), (100 * v / tot).toFixed(2) + '%p');
  process.exit(0);
} else {
  const { loadGame, playAI } = await import('../test/harness.mjs');
  parentPort.on('message', async seed => { if (seed == null) process.exit(0); parentPort.postMessage(await one(seed)); });
  async function one(seed) {
    const T = loadGame(); for (const k of (process.env.OFF || '').split(',').filter(Boolean)) T.__eval(k + '.off=1');
    const S = { seed, n: 0, idle: 0, cat: {}, first: null, len: 0 }; const UT = T.UT;
    const check = g => {
      if (S.first == null && g.units.some(u => u.firedT != null && !UT[u.type].fly)) S.first = g.time;
      const P = g.plat || [];
      for (const u of g.units) { const ty = UT[u.type]; if (ty.cls !== 'inf' || ty.ind) continue; S.n++;
        if (!(u.path && u.path.length)) { u.__still = (u.__still || 0) + 1; } else { u.__still = 0; continue; }
        if (!(u.__still > 30 && (g.time - (u.firedT ?? -99)) > 30)) continue; S.idle++;
        const p = u.pl && P.find(q => q.id === u.pl && q.mem.includes(u.id));
        let k;
        if (u.cqb) k = 'cqb'; else if (u.post) k = 'post'; else if (u.rearm) k = 'rearm'; else if (u.job) k = 'job'; else if (u.towBy != null) k = 'tow';
        else if (!p) k = 'nopl:' + u.type + (u.load != null || u.in != null ? ':in' : '');
        else { const fl = p._pd ? 'pd' : p._dep ? 'dep' : p.mode === 'defend' && p.obj ? 'garrison' : p.mode;
          const X = p.obj && g.map[p.obj[0]] && g.map[p.obj[0]][p.obj[1]];
          k = 'pl:' + fl + ':' + p.st + (p.mode === 'attack' && X ? (X.owner === u.nat ? ':objOwn' : ':objFoe') : '') + (p.human ? ':h' : '') + ':' + (u.tk ? u.tk.role : '-'); }
        k += S.first == null ? ' [전]' : '';
        S.cat[k] = (S.cat[k] || 0) + 1; }
    };
    try { await playAI(T, { slots: ['ai', 'ai', 'none', 'none'], size: workerData.SIZE, seed, check }); } catch (e) { S.crash = String(e).slice(0, 200); }
    S.len = T.G.time; return S;
  }
}
