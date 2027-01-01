// 거점은 모두 진짜 건물(05l5), 병사는 차를 뚫지 않는다, 작전 지도 읽기(08zza), 이어진 병사 걸음(07s1b)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const LAYS = [undefined, 'port', 'sub', 'mount', 'canal'];
const mk = (T, s, lay) => { seedRandom(T, s); T.newGame(['usa', 'rus'], 0, { mode: 'hotseat', ai: [0, 1], size: 'm', lay }); return T.G; };

test('거점: 모두 들어갈 수 있는 건물이고, 90도 대칭 짝은 층수가 같다', () => {
  LAYS.forEach((lay, i) => { const T = loadGame(), G = mk(T, 300 + i, lay), n = G.map.length, el = T.__get('edgePass');
    for (const o of G.objs) { const x = G.map[o.r][o.c]; assert.equal(x.t, 'bldg', `${lay} ${o.name}`);
      // 거점 건물 덩어리 어딘가에 바깥으로 난 문이 있다
      let door = 0; const S = [[o.r, o.c]], seen = new Set([o.r * n + o.c]);
      for (const [r, c] of S) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = G.map[r + a] && G.map[r + a][c + b]; if (!y) continue; if (y.t !== 'bldg') { if (el(r, c, r + a, c + b) != null) door++; } else if (y.blk === x.blk && !seen.has((r + a) * n + c + b)) { seen.add((r + a) * n + c + b); S.push([r + a, c + b]); } }
      assert.ok(door, `문 없음 ${lay} ${o.name}`);
      const q = G.objs.find(p => p.r === o.c && p.c === n - 1 - o.r); if (q) assert.equal(G.map[q.r][q.c].f, x.f, `${lay} ${o.name}/${q.name}`); } });
});

test('거점 건물이 길을 막지 않는다: 중앙 광장을 가로지르는 차가 먼 길로 돌지 않는다', () => {
  // 교외 지도 가운데에 거점 넷과 연못. 메우기 전: 장갑차 길이 23칸 → 73칸
  const T = loadGame(); const G = mk(T, 202, 'sub'); const m = n => G.map.length / 2 + n;
  const u = T.mkUnit(0, 'ifv', m(0) | 0, m(4) | 0); u.x = m(4); u.z = m(0); const P = T.pathPts(u, m(-5), m(0)); let L = 0, x = u.x, z = u.z;
  for (const p of P) { L += Math.hypot(p[0] - x, p[1] - z); x = p[0]; z = p[1]; }
  assert.ok(Math.hypot(x - m(-5), z - m(0)) < 1.5, '못 감'); assert.ok(L < 20, `길이 ${L.toFixed(0)}`);
});

test('병사는 선 차량을 뚫지 않고 돌아가며, 끼이면 오래 서 있지 않는다', () => {
  const T = loadGame(); mk(T, 5); const G = T.G, E = s => T.__eval(s);
  E('G.units.length=0'); const c = E(`(()=>{for(let r=6;r<N-6;r++)for(let q=6;q<N-6;q++){let k=1;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(G.map[r+a][q+b].t!=='road'&&G.map[r+a][q+b].t!=='plaza'&&G.map[r+a][q+b].t!=='park')k=0;if(k)return [q+.5,r+.5];}})()`);
  const v = T.mkUnit(0, 'tank', c[1] | 0, c[0] | 0); v.x = c[0]; v.z = c[1]; E('vInit')(v); v.hd = 90; G.time = 1;
  const inside = E('mvbIn'), step = E('vegStep'), u = T.mkUnit(0, 'rifle', c[1] | 0, c[0] | 0), m = { x: c[0] - .6, z: c[1] + .02 }; assert.ok(inside(c[0], c[1]));
  let t = 0; for (; t < 30 && m.x < c[0] + .5; t += .1) { G.time = 1 + t; const d = Math.hypot(c[0] + .6 - m.x, c[1] - m.z); const [x, z] = step(u, m, m.x + (c[0] + .6 - m.x) / d * .03, m.z + (c[1] - m.z) / d * .03); m.x = x; m.z = z; if (t < 1.4) assert.ok(!inside(m.x, m.z), '차체 안'); }
  assert.ok(t < 15, '못 지나감');
});

test('작전 지도: 양쪽 세력의 진지·시설·화살표를 읽는다', () => {
  const T = loadGame(); seedRandom(T, 11); T.__eval("specStart({ size: 's', seed: 11 })"); T.__eval('bpCompute()'); for (let i = 0; i < 300; i++) T.rtTick(.1);
  const R = T.__get('smRead')(true); assert.equal(R.length, 2);
  for (const r of R) { assert.ok(r.pow > 0); assert.ok(r.arrows.length, '화살표 없음'); assert.ok(Array.isArray(r.site.fac)); for (const a of r.arrows) assert.ok([...a.from, ...a.to].every(Number.isFinite)); }
});

test('병사 걸음: 동작 기록은 이어지고, 빠를수록 보폭이 길며, 다리는 늘어나지 않는다', () => {
  const T = loadGame(), mix = T.__get('rigMix'), foot = T.__get('rigFoot'), stride = T.__get('rigStride'), ik = T.__get('rigIK');
  let last = 0; for (const v of [.6, 1.3, 2.5, 4]) { const M = mix(v, 0); const s = stride(v, M)[0]; assert.ok(s > last, `보폭 ${v}`); last = s;
    let p = foot(0, M, []).slice(); for (let i = 1; i <= 240; i++) { const q = foot(i / 240, M, []).slice(); assert.ok(q.every(Number.isFinite)); assert.ok(Math.hypot(q[0] - p[0], q[1] - p[1]) < .08, `튐 ${v} ${i}`); p = q; } }
  for (const e of [[0, .1, 0], [.9, .1, 0], [0, .9, .1]]) { const a = [0, .95, 0], k = []; const t = e.slice(); const r = ik(a, t, .46, .45, 1, 0, 0, k); const kn = k.length >= 3 ? k : r; assert.ok(Math.abs(Math.hypot(kn[0] - a[0], kn[1] - a[1], kn[2] - a[2]) - .46) < .01); assert.ok(Math.abs(Math.hypot(kn[0] - t[0], kn[1] - t[1], kn[2] - t[2]) - .45) < .012); }
});
