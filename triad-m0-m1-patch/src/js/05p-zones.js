/* ===================== ZONES: 전선(FEBA) · 완충지대(Buffer) · 후방(Rear) =====================
   화면(3D/미니맵)에는 안개(G.mem) 기준의 전선 라인만 깔끔히 제공하고,
   내부 G.zone 격자에는 'front' / 'buffer'(LRP·CCP) / 'rear' 3계층을 유지해
   전선·후방·이동·수송·후송 5대 동선을 하나로 분리한다. */
const ZONE_RES = 4; // 4x4 타일당 1셀
const ZONE_R = { front: 7, bufferMin: 4, bufferMax: 10, memT: 25 };

function zoneEnemies(n) {
  const out = [];
  if (!G || !G.units) return out;
  const now = G.time || 0;
  for (const e of G.units) {
    if (e.nat === n || UT[e.type]?.fly) continue;
    if (!G.fog || (typeof seen === 'function' && seen(e, n))) {
      out.push([e.x, e.z]);
    }
  }
  if (typeof memOf === 'function') {
    const M = memOf(n);
    for (const id in M) {
      const m = M[id];
      if (m && now - m.t <= ZONE_R.memT) out.push([m.x, m.z]);
    }
  }
  return out;
}

function zoneBuild(n) {
  if (!G || !N) return null;
  const W = Math.ceil(N / ZONE_RES);
  const grid = new Array(W * W).fill('rear');
  const ens = zoneEnemies(n);
  if (!ens.length) return { W, grid, t: G.time || 0 };
  for (let r = 0; r < W; r++) {
    for (let c = 0; c < W; c++) {
      const cx = (c + 0.5) * ZONE_RES;
      const cz = (r + 0.5) * ZONE_RES;
      let md = 1e9;
      for (let i = 0; i < ens.length; i++) {
        const d = Math.hypot(ens[i][0] - cx, ens[i][1] - cz);
        if (d < md) md = d;
      }
      grid[r * W + c] = md <= ZONE_R.front ? 'front' : md <= ZONE_R.bufferMax ? 'buffer' : 'rear';
    }
  }
  return { W, grid, t: G.time || 0 };
}

function zoneAt(n, x, z) {
  if (!G || !N) return 'rear';
  G.zone = G.zone || {};
  const now = G.time || 0;
  let Z = G.zone[n];
  if (!Z || now - Z.t >= 2) Z = G.zone[n] = zoneBuild(n);
  if (!Z) return 'rear';
  const c = Math.max(0, Math.min(Z.W - 1, Math.floor(x / ZONE_RES)));
  const r = Math.max(0, Math.min(Z.W - 1, Math.floor(z / ZONE_RES)));
  return Z.grid[r * Z.W + c];
}

/* 화면용 전선(FEBA) 경계 좌표 목록 (해당 세력이 관측·기억한 적 기준, 안개 누수 없음) */
function febaLine(n) {
  if (!G || !N) return [];
  zoneAt(n, 0, 0);
  const Z = G.zone && G.zone[n];
  if (!Z) return [];
  const pts = [];
  const W = Z.W;
  for (let r = 0; r < W; r++) {
    for (let c = 0; c < W; c++) {
      if (Z.grid[r * W + c] !== 'front') continue;
      const adj = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => {
        const rr = r + dr, cc = c + dc;
        return rr >= 0 && cc >= 0 && rr < W && cc < W && Z.grid[rr * W + cc] !== 'front';
      });
      if (adj) pts.push([(c + 0.5) * ZONE_RES, (r + 0.5) * ZONE_RES]);
    }
  }
  return pts;
}
