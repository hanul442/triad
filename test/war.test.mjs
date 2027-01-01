// 전장 마무리: 날아가기, 부상자 곁 경계, 대전차조 우선, 인력, 추락 생존자, 보급 손실
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const E = (T, s) => T.__eval(s);
function field(T) {
  seedRandom(T, 4);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.forts = []; G.trl = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'plaza', owner: null, obj: G.map[r][c].obj, smoke: 0 };
  G.navV = (G.navV || 0) + 1; T.bump(); return G;
}
const put = (T, nat, type, x, z) => { const u = T.mkUnit(nat, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.path = []; if (T.UT[type].cls === 'inf') E(T, 'menInit')(u); return u; };

test('가까이 터지면 폭발 반대쪽으로 날아가 엎드리고, 참호 안이면 그 자리다', () => {
  const T = loadGame(); const G = field(T);
  const fly = tr => { const u = put(T, 0, 'rifle', 10.5, 10.5); const m = u._men[2]; m.x = 10.6; m.z = 10.5;
    if (tr) { G.forts.push({ id: 900, k: 'trench', nat: 0, x: 10.6, z: 10.5, ry: 0, hp: 90, prog: 1 }); G.fortV = (G.fortV || 0) + 1; G.fortNV = (G.fortNV || 0) + 1; }
    E(T, 'warBlow')(u, 1, null, { kind: 'blast', x: 10.5, z: 10.5, rad: .4 }); G.units = []; return m; };
  const m = fly(false); assert.ok(m.x > 10.66, `x ${m.x}`); assert.ok(m.pr > 1 && m._blw);
  const q = fly(true); assert.equal(q.x, 10.6); assert.ok(!q._blw);
});

test('한 명이 부상자를 살리는 동안 옆 사람이 위협 쪽에 서서 지키고 외친다', () => {
  const T = loadGame(); const G = field(T); const u = put(T, 0, 'rifle', 10.5, 10.5); G.time = 50;
  const M = u._men; M.forEach((m, i) => { m.x = 10.5 + (i % 3) * .1; m.z = 10.5 + Math.floor(i / 3) * .1; }); u._thr = [14, 10.5, 50];
  u.ws[3] = { s: 'hw', b: 90, a: 0, dt: 50, dr: 1 }; E(T, 'manFlags')(u, M[3]); M[4].task = { k: 'aid', t: 3, tm: 0, need: 9 };
  E(T, 'warGuard')(u); assert.ok(u._grd, '지키는 사람이 정해진다');
  // 막아설 자리가 한 군데도 없어도 오류가 나지 않는다
  { const gg = M[u._grd.i], sp = gg.sp; gg.sp = null; const mc = T.__get('menClear'); T.__set('menClear', () => false); assert.doesNotThrow(() => E(T, 'warGuard')(u)); T.__set('menClear', mc); gg.sp = sp; }
  const g = M[u._grd.i]; assert.ok(!g.task && g !== M[4] && g !== M[3]); assert.ok(g.sp[0] > M[3].x, '위협과 부상자 사이');
  assert.ok(E(T, 'stzQ')().some(s => s.k === 'guard' && s.id === u.id), '말풍선');
});

test('전차는 더 센 표적이 있어도 대전차조를 먼저 겨눈다', () => {
  const T = loadGame(); field(T); const u = put(T, 0, 'tank', 8.5, 10.5);
  const e = put(T, 1, 'ifv', 11.5, 10.5), at = put(T, 1, 'at', 11.5, 9.5); T.bump();
  assert.ok(E(T, 'canHit')(u, e) && E(T, 'canHit')(u, at)); assert.equal(E(T, 'rtPick')(u).id, at.id);
});

test('인력: 증원한 머릿수만큼 줄고, 모자라면 못 부르고, 거점을 먹으면 는다', () => {
  const T = loadGame(); seedRandom(T, 5); T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 3, fog: false }); const G = T.G, Q = G.nats[0];
  Q.cp = 50; Q.mp = 20; const buy = () => { const k = E(T, 'deploySpots')(0, 'rifle')[0]; return E(T, 'buy')(0, 'rifle', E(T, 'kr')(k), E(T, 'kc')(k)); };
  assert.ok(buy()); assert.equal(Q.mp, 20 - E(T, 'MEN_N').rifle); Q.mp = 3; assert.equal(buy(), null); assert.equal(Q.cp, 50 - T.UT.rifle.cost);
  G.time = 200; G._mpT = 0; E(T, 'mpTick')(); Q.mp = 3; const o = G.objs.find(o => G.map[o.r][o.c].owner !== 0); G.map[o.r][o.c].owner = 0; G.time = 202; E(T, 'mpTick')(); assert.ok(Q.mp > 3);
});

test('추락한 헬기의 산 승무원은 낙오자로 남고, 보급 트럭을 잃으면 증원이 늦어진다', () => {
  const T = loadGame(); const G = field(T); E(T, 'WAR').crash.p = 1; G.time = 10; G.crash = [{ x: 10.5, z: 10.5, t: 9, big: 1, nat: 0, kind: 'gunship' }];
  E(T, 'crashTick')(); const s = G.units.find(u => u.nat === 0 && u.strag); assert.ok(s && s.crew); assert.equal(G.crash.length, 0);
  const u = put(T, 0, 'sup', 5.5, 5.5); G.nats[0].cp = 9; E(T, 'kill')(u, null); assert.ok(G.nats[0].cp < 9);
});
