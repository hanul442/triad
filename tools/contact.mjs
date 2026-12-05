// 접촉 대응 측정: AI끼리 여러 판을 돌려 '사격을 받았을 때 소대가 어떻게 하는지'를 숫자로 잰다.
// 사용: node tools/contact.mjs [판 수=8] [크기=m] [세력 수=2] [결과 jsonl]
// 잰 값
//  - 접촉 한 번(소대가 적을 알게 된 때부터 아는 적이 사라질 때까지)마다 한 대응 종류(소대 상태·역할 흐름)와 결말
//  - 대응 다양성: 대응 종류별 비율, 같은 소대가 연속으로 같은 대응을 고른 비율
//  - 맞으며 걷기: 총에 맞은 지 2초 안인데 행군·번갈아 이동 역할로 계속 걷는 보병 분대 비율
//  - 안 보이는 적에게 맞음: 소대원이 맞는데 소대가 아는 적이 없는 시간
//  - 열세 버팀: 우리 전력 < 아는 적 절반인데 후퇴 안 하고 30초 넘게 교전 중인 소대 시간
//  - 혼자 싸움: 교전 중인 소대 8칸 안에 같은 편 소대가 교전 없이 행군만 하는 시간
//  - 후퇴 중 적에게 다가감, 탄 떨어진 화력 기반
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import { appendFileSync } from 'node:fs';

if (isMainThread) {
  const GAMES = +(process.argv[2] || 8), SIZE = process.argv[3] || 'm', NATS = +(process.argv[4] || 2), OUT = process.argv[5];
  const W = Math.min(cpus().length, GAMES); let next = 0, done = 0; const R = [];
  const seed0 = +(process.env.SEED || 3000);
  await new Promise(res => {
    for (let w = 0; w < W; w++) {
      const wk = new Worker(new URL(import.meta.url), { workerData: { SIZE, NATS } });
      const feed = () => { if (next >= GAMES) { wk.postMessage(null); return; } wk.postMessage(seed0 + next++); };
      wk.on('message', m => { R.push(m); done++; if (OUT) appendFileSync(OUT, JSON.stringify(m) + '\n'); feed(); if (done === GAMES) res(); });
      wk.on('error', e => console.error(e));
      feed();
    }
  });
  summary(R, SIZE, NATS); process.exit(0);
} else {
  const { loadGame, playAI } = await import('../test/harness.mjs');
  parentPort.on('message', async seed => { if (seed == null) process.exit(0); parentPort.postMessage(await one(seed)); });
  async function one(seed) {
    const T0 = loadGame(); const F = n => T0.__eval(n);
    const T = new Proxy(T0, { get: (o, k) => (k in o ? o[k] : F(k)) });
    const S = { seed, ep: 0, resp: {}, end: {}, same: 0, sameN: 0, hitN: 0, hitWalk: 0, blindHit: 0, blindN: 0, outT: 0, contactT: 0, aloneT: 0, retN: 0, retCloser: 0, dryBof: 0, bofN: 0, errs: 0, len: 0, cr: {} };
    const EP = new Map(); const last = new Map();
    const isTac = u => u.tk && u.pl;
    const check = g => {
      const t = g.time; const P = g.plat || [];
      const kn = {}; const K = n => kn[n] || (kn[n] = T.tacKnown(n));
      for (const p of P) {
        if (p.human) continue; const M = T.tacMembers(p); if (!M.length) continue;
        const c = T.tacCtr(p); const Kn = K(p.nat).filter(k => M.some(u => Math.hypot(k.x - u.x, k.z - u.z) < 9));
        // 맞으며 걷기 / 안 보이는 적
        let hit = false;
        for (const u of M) { if (t - (u._hitT ?? -99) < 2) { hit = true; S.hitN++; const r = u.tk && u.tk.role; if (u.path && u.path.length && (r === 'move' || r === 'bound' || r === 'cap' || r === 'hold')) S.hitWalk++; } }
        if (hit) { S.blindN++; if (!Kn.length) S.blindHit++; }
        const inC = p.st === 'contact' || p.st === 'assault';
        if (inC) { S.contactT++;
          const str = M.reduce((a, u) => a + T.tacCost(u.type) * u.hp / T.hpMax(u), 0);
          const est = Kn.filter(k => Math.hypot(k.x - c[0], k.z - c[1]) < 7).reduce((a, k) => a + T.tacCost(k.ty) * (k.e.hp / T.hpMax(k.e)), 0);
          if (str < est * .5) { p.__out = (p.__out || 0) + 1; if (p.__out > 30) S.outT++; } else p.__out = 0;
          if (P.some(q => q !== p && q.nat === p.nat && !q.human && q.st === 'move' && q.mode === 'attack' && (() => { const d = T.tacCtr(q); return d && Math.hypot(d[0] - c[0], d[1] - c[1]) < 8; })())) S.aloneT++;
          for (const u of M) if (p.roles && p.roles[u.id] === 'bof') { S.bofN++; if (T.amMax(u) && T.amFrac(u) < .1) S.dryBof++; }
        }
        if (p.st === 'retreat') for (const u of M) { let m = 1e9; for (const k of Kn) m = Math.min(m, Math.hypot(k.x - u.x, k.z - u.z)); if (m > 1e8) continue; let f = null, fd = 1e9; for (const k of Kn) { const d = Math.hypot(k.x - u.x, k.z - u.z); if (d < fd) { fd = d; f = k; } } if (u.__rp && t - u.__rpT < 1.2) { const vx = u.x - u.__rp[0], vz = u.z - u.__rp[1], v = Math.hypot(vx, vz); if (v > .15) { S.retN++; if ((vx * (f.x - u.x) + vz * (f.z - u.z)) / (v * (fd || 1)) > .3) S.retCloser++; } } u.__rp = [u.x, u.z]; u.__rpT = t; }
        // 접촉 한 번 추적
        let e = EP.get(p.id);
        if (!e && Kn.length && (inC || p.st === 'retreat')) { S.n0 ||= {}; S.n0[M.length] = (S.n0[M.length] || 0) + 1; e = { ids: M.map(u => u.id), t0: t, n0: M.length, seq: new Set(), cr: null, last: t }; EP.set(p.id, e); S.ep++; }
        if (e) {
          e.seq.add(p.st); if (p._bk || (p._crBrkT ?? -1) >= e.t0) e.seq.add('brk'); if (p._stallT && t < p._stallT) e.seq.add('stall');
          if (p.roles) for (const r of Object.values(p.roles)) if (r === 'res' || r === 'wait') e.seq.add(r);
          if (p._cr) e.cr = p._cr.k;
          if (Kn.length) e.last = t;
          if (t - e.last > 15 || !M.length) { finish(p, e, M); EP.delete(p.id); }
        }
      }
      for (const [id, e] of EP) if (!P.some(p => p.id === id)) { const r = (e.seq.has('brk') || e.seq.has('retreat')) ? 'retreat' : e.cr || (e.seq.has('brk') || e.seq.has('retreat') ? 'retreat' : e.seq.has('assault') ? 'assault' : 'firefight'); S.dn ||= {}; S.dn[e.n0] = (S.dn[e.n0] || 0) + 1; const alive = e.ids.filter(i => g.units.some(u => u.id === i)).length; const kk = alive ? 'dissolved' : 'destroyed'; S.end[kk] = (S.end[kk] || 0) + 1; S.resp[r] = (S.resp[r] || 0) + 1; EP.delete(id); }
    };
    function finish(p, e, M) {
      const k = e.seq.has('brk') || e.seq.has('retreat') ? 'retreat' : e.cr || (e.seq.has('assault') ? 'assault' : e.seq.has('stall') ? 'stall' : 'firefight');
      S.resp[k] = (S.resp[k] || 0) + 1;
      const lost = e.n0 - M.length; const end = p.st === 'regroup' || p.st === 'retreat' ? 'withdrew' : lost >= Math.max(1, e.n0 / 2) ? 'mauled' : 'held';
      S.end[end] = (S.end[end] || 0) + 1;
      const l = last.get(p.id); if (l) { S.sameN++; if (l === k) S.same++; } last.set(p.id, k);
    }
    try { await playAI(T, { slots: ['ai', 'ai', 'none', 'none'].map((s, i) => i < workerData.NATS ? 'ai' : 'none'), size: workerData.SIZE, seed, check }); } catch (e) { S.crash = String(e && e.stack || e).slice(0, 400); }
    const g = T.G; S.len = g.time; S.errs = (g.errs || []).length; S.err1 = (g.errs || [])[0]?.slice(0, 300);
    for (const [k, v] of Object.entries(g.tac || {})) if (/^cr_/.test(k)) S.cr[k] = v;
    return S;
  }
}
function summary(R, SIZE, NATS) {
  const sum = k => R.reduce((a, r) => a + (r[k] || 0), 0); const per = k => (sum(k) / R.length).toFixed(1);
  const pc = (a, b) => (100 * sum(a) / Math.max(1, sum(b))).toFixed(0) + '%';
  const agg = k => { const o = {}; for (const r of R) for (const [t, v] of Object.entries(r[k] || {})) o[t] = (o[t] || 0) + v; return o; };
  console.log(`${R.length}판 (${SIZE}, ${NATS}세력) · 평균 ${(sum('len') / R.length / 60).toFixed(1)}분 · 오류 판 ${R.filter(r => r.errs || r.crash).length}`);
  const rs = agg('resp'); const tot = Object.values(rs).reduce((a, b) => a + b, 0) || 1;
  console.log(`접촉 ${per('ep')}/판 · 대응: ` + Object.entries(rs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / tot).toFixed(0)}%`).join(' · '));
  const en = agg('end'); const te = Object.values(en).reduce((a, b) => a + b, 0) || 1;
  console.log('결말: ' + Object.entries(en).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / te).toFixed(0)}%`).join(' · ') + ` · 같은 소대 같은 대응 반복 ${pc('same', 'sameN')}`);
  console.log(`맞으며 계속 걷기 ${pc('hitWalk', 'hitN')} · 맞는데 아는 적 없음 ${pc('blindHit', 'blindN')} · 절반 전력 밑 30초+ 버팀 ${pc('outT', 'contactT')} · 옆 소대 구경(8칸 안 행군) ${pc('aloneT', 'contactT')} · 후퇴 중 적에게 다가감 ${pc('retCloser', 'retN')} · 탄 없는 화력 기반 ${pc('dryBof', 'bofN')}`);
  console.log('접촉 때 소대 크기:', JSON.stringify(agg('n0')), '· 전멸한 소대 크기:', JSON.stringify(agg('dn')));
  const cr = agg('cr'); if (Object.keys(cr).length) console.log('접촉 대응 계수(판당):', JSON.stringify(Object.fromEntries(Object.entries(cr).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / R.length).toFixed(1)]))));
  const e = R.find(r => r.err1 || r.crash); if (e) console.log('첫 오류:', e.seed, e.err1 || e.crash);
}
