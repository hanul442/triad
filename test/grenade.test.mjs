// 날아온 수류탄 피하기·되던지기(06zx3-grenade) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[0].cp = 0; G.nats[1].cp = 0; G.nats[0].auto = false; G.nats[1].auto = false;
  T.bump(); return G;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; F(T, 'menInit')(u); return u; };
const hurt = u => u._men.filter(m => m.dead || m.down || m.w).length;
const run = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(.1); };

test('수류탄: 던진 순간이 아니라 몇 초 뒤에 터진다', () => {
  const T = loadGame(); seedRandom(T, 2); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 6.5), e = put(T, 1, 'rifle', 6.5, 6.5); T.bump(); G.time = 5;
  T.__eval('GRN.p=-9');
  F(T, 'grnThrow')(a, e, e.x, e.z);
  assert.equal(T.__eval('G.grn.length'), 1);
  run(T, 2);
  assert.equal(T.__eval('G.grn.length'), 1, '아직 안 터짐');
  run(T, 2.5);
  assert.equal(T.__eval('G.grn.length'), 0, '터짐');
  assert.ok(e._hitT >= 8, `맞음 ${e._hitT}`);
  assert.equal(Object.keys(G).includes('grn'), false, '저장되지 않음');
});

test('수류탄: 보고 엎드려 피하면 덜 다친다', () => {
  let seen = 0, blind = 0;
  for (let k = 0; k < 24; k++) for (const mode of ['seen', 'blind']) {
    const T = loadGame(); seedRandom(T, 100 + k); const G = setup(T);
    const a = put(T, 0, 'rifle', 3.5, 6.5), e = put(T, 1, 'rifle', 6.5, 6.5); T.bump(); G.time = 5;
    for (const m of e._men) { m.x = 6.5 + ((m.i % 3) - 1) * .12; m.z = 6.5 + (Math.floor(m.i / 3) - 1) * .12; }
    T.__eval(mode === 'seen' ? 'GRN.p=1;GRN.backP=0' : 'GRN.p=-9');
    F(T, 'grnThrow')(a, e, 6.5, 6.5);
    run(T, 4.5);
    if (mode === 'seen') seen += hurt(e); else blind += hurt(e);
  }
  assert.ok(seen < blind * .8, `피함 ${seen} 못 봄 ${blind}`);
});

test('수류탄: 숙련 병사가 곁에 떨어진 수류탄을 주워 되던진다', () => {
  const T = loadGame(); seedRandom(T, 4); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 6.5), e = put(T, 1, 'rifle', 6.5, 6.5); e.rank = 2; T.bump(); G.time = 5;
  T.__eval('GRN.p=1;GRN.backP=1');
  F(T, 'grnThrow')(a, e, e._men[0].x, e._men[0].z);
  run(T, 1.2);
  const g = T.__eval('G.grn[0]');
  assert.ok(g && g.back === 1, '되던짐');
  assert.ok(Math.hypot(g.x - a.x, g.z - a.z) < .5, `던진 쪽 곁 ${g.x},${g.z}`);
  run(T, 3);
  assert.ok((a._hitT ?? -1) > 5, '던진 쪽이 맞음');
});
