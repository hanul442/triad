// 환자집결지 점검(05m3-ccp) + 의무후송 헬기가 환자집결지에 환자 내려놓기(06zu-airlift)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const E = (T, s) => T.__eval(s);
const run = (T, s, f) => { for (let i = 0; i < s * 10; i++) { T.rtTick(0.1); if (f && f()) return true; } return false; };
function flat(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } G.wx = 'clear'; G.wxLock = true;
  G.units = []; G.props = []; G.covers = []; G.forts = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[1].ctrl = 'human'; G.objs = []; G.depot = null; G.ccp = null; G.base = null; G.nats[0].cp = 99; G.nats[1].cp = 99; T.bump();
  return G;
}

test('환자집결지 자리: 맨 가장자리가 아니라 출발 지역 뒤쪽 가운데쯤, 헬기 착륙 지대가 곁에 있다', () => {
  for (const seed of [1, 2, 3]) {
    const T = loadGame(); T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'm', seed, fog: false }); const G = T.G;
    for (const n of [0, 1]) {
      const c = E(T, 'ccpBase')(n); const back = [c.x - .5, T.N - .5 - c.x][n];
      assert.ok(back >= 1 && back <= 4, `seed ${seed} 세력 ${n} 뒤쪽 ${back}`);
      assert.ok(Math.abs(c.z / T.N - .5) < .3, `가운데쯤 ${c.z}/${T.N}`);
      assert.notEqual(G.map[Math.floor(c.z)][Math.floor(c.x)].t, 'bldg');
      const lz = E(T, 'ccpLzOf')(n); assert.ok(lz, '착륙 지대'); assert.ok(Math.hypot(lz[0] - c.x, lz[1] - c.z) <= 2.6);
      const dp = E(T, 'depotOf')(n); assert.ok(Math.hypot(dp.x - c.x, dp.z - c.z) > 1.5, '보급소와 겹치지 않음');
    }
  }
});

test('환자집결지: 곁의 경상자를 치료하고, 쓰러진 중상자는 바로 접수한다', () => {
  const T = loadGame(); seedRandom(T, 2); const G = flat(T); const c = E(T, 'ccpBase')(0);
  const sq = T.mkUnit(0, 'rifle', Math.floor(c.z), Math.floor(c.x)); sq.hold = true; sq.nocas = 0;
  E(T, 'menOf')(sq); E(T, 'casLoad')(sq, sq._men); sq.ws[1].s = 'lw'; sq.ws[2].s = 'hw'; sq.ws[2].b = 999; E(T, 'casSync')(sq, null);
  for (const m of sq._men) { m.x = c.x + .3; m.z = c.z; }
  run(T, 30);
  assert.equal(sq.ws[1].s, 'ok', '경상자 치료');
  assert.ok(['evac', 'ok'].includes(sq.ws[2].s), `중상자 접수 ${sq.ws[2].s}`);
  assert.ok(E(T, 'ccpPatients')(0) >= 1 || sq.ws[2].s === 'ok');
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('환자집결지: 적이 덮치면 누워 있던 환자는 포로', () => {
  const T = loadGame(); seedRandom(T, 3); const G = flat(T); const c = E(T, 'ccpBase')(0);
  E(T, 'medQueue')(0, { k: 'base', x: c.x, z: c.z }, null, null); E(T, 'medQueue')(0, { k: 'base', x: c.x, z: c.z }, null, null);
  for (const e of G.med) e.t = 1e9;
  const foe = T.mkUnit(1, 'rifle', Math.floor(c.z), Math.floor(c.x)); foe.hold = true; foe.x = c.x; foe.z = c.z; foe.nocas = 1;
  run(T, 3);
  assert.equal(E(T, 'ccpPatients')(0), 0);
  assert.ok(G.nats[0].cas.pow >= 2, `포로 ${G.nats[0].cas.pow}`);
});

test('의무후송 헬기: 중상자를 싣고 우리 환자집결지 곁에 내려 환자를 내려놓는다', () => {
  const T = loadGame(); seedRandom(T, 4); const G = flat(T);
  const sq = T.mkUnit(0, 'rifle', 8, 18); sq.hold = true; E(T, 'menOf')(sq); E(T, 'casLoad')(sq, sq._men);
  for (let i = 1; i <= 3; i++) { sq.ws[i].s = 'hw'; sq.ws[i].b = 999; } E(T, 'casSync')(sq, null);
  assert.ok(T.support(0, 'medevac', 8, 19));
  const h = (run(T, 40, () => G.units.some(u => u.type === 'medh')), G.units.find(u => u.type === 'medh'));
  assert.ok(run(T, 120, () => h.mh.ph === 'xfer'), `이륙 ${h.mh.ph}`);
  assert.equal(h.mh.dest.k, 'ccp', '목적지 환자집결지');
  let unl = false; const n0 = h.mh.load.length; assert.ok(n0 >= 3);
  assert.ok(run(T, 90, () => { if (h.mh.ph === 'unload') unl = true; return unl && h.mh.ph !== 'unload'; }), '내려앉아 내려놓음');
  const c = E(T, 'ccpBase')(0); assert.ok(Math.hypot(h.x - c.x, h.z - c.z) < 3, '환자집결지 곁');
  assert.equal(E(T, 'ccpPatients')(0), n0, '환자집결지에 누움');
  assert.match(G.log.join('|'), /환자집결지에 내려놓음/);
  assert.ok(run(T, 90, () => !G.units.includes(h)), '돌아감');
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('의무후송 헬기: 환자집결지가 위험하면 후방 병원으로 간다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = flat(T); const lz = E(T, 'ccpLzOf')(0);
  const foe = T.mkUnit(1, 'rifle', Math.floor(lz[1]), Math.floor(lz[0]) + 1); foe.hold = true; foe.nocas = 1; foe.x = lz[0] + 1; foe.z = lz[1];
  const h = { nat: 0, x: 20, z: 8 };
  assert.equal(E(T, 'alDest')(h).k, 'edge');
});
