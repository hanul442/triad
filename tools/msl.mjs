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
  for (const r of R) console.log(`판 ${r.seed} ${(r.len / 60).toFixed(1)}분 발사 ${r.fire.length} [${r.fire.map(f => `${f.n}:${f.k}@${Math.round(f.t)}s→${f.tg}`).join(' ')}] 요청 ${JSON.stringify(r.sup)} 집결지 ${r.mass.map(m => `${m.n}:${m.k}@${Math.round(m.t)}s 부대${m.mass} 값${m.v} 피해${m.hit ?? '?'}`).join(' ')}${r.crash ? ' 오류 ' + r.crash : ''}`);
  const zero = R.filter(r => !r.fire.length).length, tot = R.reduce((a, r) => a + r.fire.length, 0);
  const ms = R.reduce((a, r) => a + r.mass.length, 0), mh = R.flatMap(r => r.mass.map(m => m.hit || 0));
  console.log(`${R.length}판 · 미사일 발사 ${tot}발(판당 ${(tot / R.length).toFixed(1)}) · 한 발도 없는 판 ${zero} · 집결지 타격 ${ms}발(발당 피해 ${(mh.reduce((a, b) => a + b, 0) / (mh.length || 1)).toFixed(1)})`);
  process.exit(0);
} else {
  const { loadGame, playAI } = await import('../test/harness.mjs');
  parentPort.on('message', async seed => { if (seed == null) process.exit(0); parentPort.postMessage(await one(seed)); });
  async function one(seed) {
    const T = loadGame(); for (const k of (process.env.OFF || '').split(',').filter(Boolean)) T.__eval(k + '.off=1');
    T.__eval(`globalThis.__msl={fire:[],sup:{}};{const _m=msStrike;msStrike=function(n,r,c,k){const j=_m.apply(this,arguments);
      const o=G.units.find(u=>u.r===r&&u.c===c&&u.nat!==n);const f=(G.forts||[]).find(f=>Math.floor(f.z)===r&&Math.floor(f.x)===c);
      __msl.fire.push({n,k,t:G.time,tg:o?o.type:f?f.type||f.k||'fort':'?'});return j;};}
      {const _b=msBlast;msBlast=function(x,z,R,base,n){const hp0=new Map(G.units.filter(u=>u.nat!==n&&Math.hypot(u.x-x,u.z-z)<R*1.3).map(u=>[u.id,u.hp]));const v=_b.apply(this,arguments);
        let h=0;for(const [id,hp] of hp0){const u=G.units.find(q=>q.id===id);h+=u?Math.max(0,hp-u.hp):hp;}__msl.hurt=(__msl.hurt||0)+h;const L=G.msl&&G.msl.log;if(L&&L.length){const m=L[L.length-1];if(!m.hit&&Math.hypot(m.x-x,m.z-z)<2){m.hit=Math.round(h*10)/10;}}return v;};}
      {const _s=support;support=function(n,k,r,c){const ok=_s.apply(this,arguments);if(ok)__msl.sup[k]=(__msl.sup[k]||0)+1;return ok;};}`);
    const S = { seed, len: 0 };
    try { await playAI(T, { slots: ['ai', 'ai', 'none', 'none'], size: workerData.SIZE, seed }); } catch (e) { S.crash = String(e).slice(0, 200); }
    const M = T.__eval('__msl'); S.fire = M.fire; S.sup = M.sup; S.len = T.G.time;
    S.mass = T.__eval('JSON.parse(JSON.stringify((G.msl&&G.msl.log)||[]))'); S.hurt = T.__eval('__msl.hurt||0'); return S;
  }
}
