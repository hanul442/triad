// 참호선: 거점 앞에 스스로 긋고, 여러 분대가 나눠 파고, 들어가 벽을 따라 앉고, 빼앗긴다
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
const put = (T, nat, type, x, z) => { const u = T.mkUnit(nat, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.path = []; u.nocas = 1; return u; };
/* 거점 하나를 0번 세력이 잡고, 그 앞에 선을 긋는다 */
function line(T, G) {
  const o = G.objs[0]; G.map[o.r][o.c].owner = 0;
  const L = E(T, `trlFind(${o.c + .5},${o.r + .5},${o.c < T.N / 2 ? 1 : -1},0)`); assert.ok(L, '공터에는 선을 그을 수 있다');
  return E(T, 'trlAdd')(0, o.r * E(T, 'KEY_W') + o.c, L);
}

test('참호선은 이어진 지그재그이고, 길과 건물은 피한다', () => {
  const T = loadGame(); const G = field(T); const l = line(T, G);
  assert.ok(l.S.length >= 4, `토막 ${l.S.length}`);
  for (let i = 1; i < l.S.length; i++) assert.ok(Math.abs(Math.sin(l.S[i].ry - l.S[i - 1].ry)) > .3, '토막마다 꺾인다');
  const o = G.objs[0];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c].t = 'road';
  T.bump(); assert.equal(E(T, `trlFind(${o.c + .5},${o.r + .5},1,0)`), null, '길 위에는 긋지 않는다');
});

test('여러 분대가 서로 떨어진 토막을 나눠 파고, 다 파면 사방 엄폐가 된다', () => {
  const T = loadGame(); const G = field(T); const l = line(T, G); const m = l.S[l.S.length >> 1];
  for (let i = 0; i < 3; i++) put(T, 0, 'rifle', m.x - l.f[0] * .8 + (i - 1) * .1, m.z - l.f[1] * .8 + (i - 1) * .5);
  let most = 0;
  for (let i = 0; i < 2500 && !l.S.every(s => E(T, 'trlDone')(s)); i++) {
    for (const u of G.units) u.pl = null; G.plat = [];
    T.rtTick(.1); most = Math.max(most, G.units.filter(u => u.job && G.forts.some(f => f.id === u.job.id && f.ln === l.id)).length);
  }
  assert.ok(most >= 2, `동시에 판 분대 ${most}`);
  assert.ok(l.S.filter(s => E(T, 'trlDone')(s)).length >= 4, '토막 넷 이상 완성');
  const s = l.S.find(s => E(T, 'trlDone')(s)); assert.ok(E(T, 'trenchAt')(s.x, s.z));
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('참호 안 분대는 벽을 따라 간격을 두고 앉고, 빈 적 참호에 들어서면 빼앗는다', () => {
  const T = loadGame(); const G = field(T); const l = line(T, G);
  l.S.forEach((s, i) => { const f = { id: 7000 + i, k: 'trench', nat: 0, x: s.x, z: s.z, ry: s.ry, hp: 90, prog: 1, paid: 0, ln: l.id, li: i }; G.forts.push(f); s.fid = f.id; });
  G.fortV = (G.fortV || 0) + 1; G.fortNV = (G.fortNV || 0) + 1; T.bump();
  const m = l.S[l.S.length >> 1]; const u = put(T, 1, 'rifle', m.x, m.z); E(T, 'menInit')(u); E(T, 'menPlan')(u, u._men);
  const P = u._men.filter(q => !q.dead).map(q => q.sp);
  assert.ok(P.every(p => E(T, 'trenchAt')(p[0], p[1])), '모두 참호 안');
  for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) > .05, '겹쳐 앉지 않는다');
  E(T, 'trlAssault')(l); assert.equal(l.nat, 1, '주인이 바뀜');
});
