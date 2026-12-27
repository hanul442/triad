// 광역 지도(160·200·240)와 계층 길찾기(04d2-hpa), 이동 격자 부분 갱신(04d navGrid)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

test('광역 크기 셋이 있고 거점·시작 부대가 크기에 맞다', () => {
  const T = loadGame(); seedRandom(T, 4);
  for (const [k, c] of [['w160', 160], ['w200', 200], ['w240', 240]]) assert.equal(T.SIZES[k].c, c);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'w160', diff: 'normal', fog: true, speed: 0, seed: 4 });
  assert.equal(T.N, 160);
  assert.equal(T.G.objs.length, 28);
  assert.equal(T.G.units.filter(u => u.nat === 0).length, 14);
  assert.equal(T.G.maxR, 60);
  for (let i = 0; i < 30; i++) T.rtTick(0.1);
  assert.equal(T.G.errs.length, 0, T.G.errs.join('; '));
});

test('계층 길찾기: 먼 길은 거시 통로로 찾아 목표까지 닿고, 길이는 전체 A*와 비슷하다', () => {
  const T = loadGame(); seedRandom(T, 5);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'w160', diff: 'normal', fog: true, speed: 0, seed: 5 });
  const np = T.__get('navPath'), HPA = T.__eval('HPA'), walk = T.__get('walkable');
  const len = (u, p) => { let L = 0, x = u.x, z = u.z; for (const q of p) { L += Math.hypot(q[0] - x, q[1] - z); x = q[0]; z = q[1]; } return L; };
  let rnd = 7; const R = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
  let n = 0, lh = 0, lf = 0;
  for (let q = 0; q < 40 && n < 12; q++) {
    const u = { type: q % 2 ? 'tank' : 'rifle', x: 5 + R() * 150, z: 5 + R() * 150 };
    const x = 5 + R() * 150, z = 5 + R() * 150;
    if (!walk(u, u.x, u.z) || !walk(u, x, z) || Math.hypot(x - u.x, z - u.z) < 40) continue;
    HPA.off = 1; const pf = np(u, x, z); HPA.off = 0;
    const s0 = HPA.stat.hpa + HPA.stat.wide; const ph = np(u, x, z);
    if (!pf.hit) continue;
    assert.ok(ph.hit, '전체 A*가 닿은 곳은 계층 길찾기도 닿는다');
    assert.ok(HPA.stat.hpa + HPA.stat.wide > s0, '먼 길은 거시 통로로 찾는다');
    lh += len(u, ph); lf += len(u, pf); n++;
  }
  assert.ok(n >= 6);
  assert.ok(lh / lf < 1.08, `길이 비 ${(lh / lf).toFixed(3)}`);
});

test('작은 지도는 계층 길찾기를 쓰지 않는다(예전 결과 그대로)', () => {
  const T = loadGame(); seedRandom(T, 6);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'xxl', diff: 'normal', fog: true, speed: 0, seed: 6 });
  const HPA = T.__eval('HPA'); const s = JSON.stringify(HPA.stat);
  T.__get('navPath')({ type: 'rifle', x: 3, z: 3 }, 90, 90);
  assert.equal(JSON.stringify(HPA.stat), s);
});

test('이동 격자 부분 갱신은 처음부터 만든 격자와 같다', () => {
  const T = loadGame(); seedRandom(T, 3);
  T.__eval(`var __bad=0,__n=0,__last={};function __full(cls){const W=N*NAV_R,clr=NAV_CLR[cls];const ty=cls==='mtn'?'alp':cls==='inf'||cls==='eng'?'rifle':cls==='trk'||cls==='dz'?'tank':'ifv';
    const TC=new Uint8Array(N*N);for(let r=0;r<N;r++)for(let c=0;c<N;c++){const m=mcost(ty,G.map[r][c]);TC[r*N+c]=m===Infinity?0:Math.min(250,m);}
    const tc=(x,z)=>{if(x<0||z<0||x>=N||z>=N)return 0;return TC[(z|0)*N+(x|0)];};const d=clr+.08;
    const cost=new Uint8Array(W*W);for(let i=0;i<W;i++)for(let j=0;j<W;j++){const pz=(i+.5)/NAV_R,px=(j+.5)/NAV_R;let m=tc(px,pz);if(m&&clr>.05&&(!tc(px+d,pz)||!tc(px-d,pz)||!tc(px,pz+d)||!tc(px,pz-d)))m=0;cost[i*W+j]=m;}
    navStamp(cost,W,NAV.obs.filter(o=>!o.fort),cls);navStamp(cost,W,NAV.obs.filter(o=>o.fort),cls);if(cls==='veh'||cls==='trk')navOpen(cost,W);return cost;}
    {const _g=navGrid;navGrid=function(cls){const r=_g(cls);if(__last[cls]!==r){__last[cls]=r;__n++;const f=__full(cls);for(let i=0;i<f.length;i++)if(f[i]!==r.cost[i]){__bad++;break;}}return r;};}`);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'm', diff: 'normal', fog: true, speed: 0, seed: 3 });
  // 방어물을 짓고 부수고, 잔해 차량을 더해 부분 갱신을 일으킨다
  const u = T.G.units.find(q => q.type === 'rifle');
  for (let i = 0; i < 1200 && !T.G.over; i++) {
    if (i % 200 === 50) { const f = { id: 9000 + i, k: 'jersey', nat: 0, x: 20 + i / 100, z: 25, ry: 0, hp: 70, prog: 1 }; T.G.forts.push(f); T.fortCovers(); T.G.fortNV = (T.G.fortNV || 0) + 1; }
    if (i % 200 === 150) { T.G.covers.push({ x: 30 + i / 100, z: 20, r: .15, kind: 'wreck', cov: .3 }); }
    T.rtTick(0.1);
  }
  assert.ok(T.__eval('__n') > 10);
  assert.equal(T.__eval('__bad'), 0);
  void u;
});

test('w160에서 nat 1 증원 자리가 출발 지역 안(칸 번호가 100칸 넘어도 겹치지 않음)', () => {
  const T = loadGame(); seedRandom(T, 7);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'w160', diff: 'normal', fog: true, speed: 0, seed: 7 });
  const kr = T.__eval('kr'), kc = T.__eval('kc'), key = T.__eval('key'), inZone = T.__get('inZone');
  const ownObj = (r, c) => T.G.objs.some(o => T.G.map[o.r][o.c].owner === 1 && Math.abs(o.r - r) <= 1 && Math.abs(o.c - c) <= 1);
  const sp = T.deploySpots(1, 'rifle');
  assert.ok(sp.length > 50, `증원 자리 ${sp.length}`);
  for (const k of sp) { const r = kr(k), c = kc(k); assert.ok(inZone(1, r, c) || ownObj(r, c), `(${r},${c})는 동쪽 출발 지역 밖`); }
  // 240칸에서도 칸 번호가 겹치지 않고 되읽힌다
  const seen = new Set();
  for (let r = 0; r < 240; r++) for (let c = 0; c < 240; c++) { const k = key(r, c); assert.ok(!seen.has(k)); seen.add(k); if (kr(k) !== r || kc(k) !== c) assert.fail(`${r},${c}`); }
});
