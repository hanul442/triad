// 미사일(순항·탄도) 사용 세기: AI 대 AI 판마다 지원 요청·실제 발사·표적을 센다.
// 사용: node tools/msl.mjs [판 수=8] [크기=m]   (SEED=4000, OFF=모듈.off 이름 쉼표로)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
if (isMainThread) {
  const GAMES = +(process.argv[2] || 8), SIZE = process.argv[3] || 'm', W = Math.min(cpus().length, GAMES);
  const seed0 = +(process.env.SEED || 4000); let next = 0, done = 0; const R = [];
  await new Promise(res => { for (let w = 0; w < W; w++) { const wk = new Worker(new URL(import.meta.url), { workerData: { SIZE } });
    const feed = () => wk.postMessage(next < GAMES ? seed0 + next++ : null);
    wk.on('message', m => { R.push(m); if (++done === GAMES) res(); else feed(); }); wk.on('error', e => console.error(e)); feed(); } });
  R.sort((a, b) => a.seed - b.seed);
  for (const r of R) console.log(`판 ${r.seed} ${(r.len / 60).toFixed(1)}분 발사 ${r.fire.length} [${r.fire.map(f => `${f.n}:${f.k}@${Math.round(f.t)}s→${f.tg}`).join(' ')}] 요청 ${JSON.stringify(r.sup)}${r.crash ? ' 오류 ' + r.crash : ''}`);
  const zero = R.filter(r => !r.fire.length).length, tot = R.reduce((a, r) => a + r.fire.length, 0);
  console.log(`${R.length}판 · 미사일 발사 ${tot}발(판당 ${(tot / R.length).toFixed(1)}) · 한 발도 없는 판 ${zero}`);
  process.exit(0);
} else {
  const { loadGame, playAI } = await import('../test/harness.mjs');
  parentPort.on('message', async seed => { if (seed == null) process.exit(0); parentPort.postMessage(await one(seed)); });
  async function one(seed) {
    const T = loadGame(); for (const k of (process.env.OFF || '').split(',').filter(Boolean)) T.__eval(k + '.off=1');
    T.__eval(`globalThis.__msl={fire:[],sup:{}};{const _m=msStrike;msStrike=function(n,r,c,k){const j=_m.apply(this,arguments);
      const o=G.units.find(u=>u.r===r&&u.c===c&&u.nat!==n);const f=(G.forts||[]).find(f=>Math.floor(f.z)===r&&Math.floor(f.x)===c);
      __msl.fire.push({n,k,t:G.time,tg:o?o.type:f?f.type||f.k||'fort':'?'});return j;};}
      {const _s=support;support=function(n,k,r,c){const ok=_s.apply(this,arguments);if(ok)__msl.sup[k]=(__msl.sup[k]||0)+1;return ok;};}`);
    const S = { seed, len: 0 };
    try { await playAI(T, { slots: ['ai', 'ai', 'none', 'none'], size: workerData.SIZE, seed }); } catch (e) { S.crash = String(e).slice(0, 200); }
    const M = T.__eval('__msl'); S.fire = M.fire; S.sup = M.sup; S.len = T.G.time; return S;
  }
}
