// 안 쏘는 이유 표시 (09l-nofire): 사격 거부 이유 코드가 u._noFire에 남는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup() {
  const T = loadGame(); seedRandom(T, 7);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.radio = false;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  T.bump(); return T;
}
const put = (T, nat, type, r, c) => { const u = T.mkUnit(nat, type, r, c); u.x = c + .5; u.z = r + .5; u.cd = 0; u.hp = 999; T.bump(); return u; };
const fight = (T, u) => { u.cd = 0; T.__get('rtFight')(u); return u._noFire; };

test('사거리 밖: 적이 보이지만 사거리를 조금 넘으면 range', () => {
  const T = setup();
  const a = put(T, 0, 'rifle', 5, 2); const e = put(T, 1, 'rifle', 5, 2 + T.UT.rifle.rng[1] + 1); e.x += .5;
  assert.equal(fight(T, a), 'range');
  assert.match(T.__get('uInfo')(a), /안 쏨: 사거리 밖/);
});

test('시야 없음: 사거리 안이지만 연막이 가로막으면 nosee', () => {
  const T = setup(); const G = T.G;
  for (let r = 0; r < T.N; r++) for (const c of [4, 5, 6]) G.map[r][c].smoke = 99;   // 짙은 연막이 사이를 가린다
  T.bump();
  const a = put(T, 0, 'rifle', 5, 3); put(T, 1, 'rifle', 5, 7);
  assert.equal(fight(T, a), 'nosee');
});

test('탄약 0: 적이 바로 앞에 있어도 ammo, 탄을 채우면 쏘고 이유가 지워진다', () => {
  const T = setup();
  const a = put(T, 0, 'rifle', 5, 3); put(T, 1, 'rifle', 5, 5);
  a.am = 0;
  assert.equal(fight(T, a), 'ammo');
  a.am = T.__eval('amMax')(a);
  for (let i = 0; i < 40 && a._noFire !== null; i++) fight(T, a);
  assert.equal(a._noFire, null, `탄을 채웠는데 이유가 남음: ${a._noFire}`);
});
