// 포로 심문(06zx4-pow) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: true });
  const G = T.G; G.nats[0].auto = false; G.nats[1].auto = false; G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1);
  const own = G.objs.map(o => G.map[o.r][o.c].owner);
  G.objs.forEach(o => { G.map[o.r][o.c].owner = 1; });
  for (const k of ['fbat', 'toc']) {
    const sp = F(T, 'baseObjSpot')(1, k, F(T, 'baseOthers')(1, k)) || F(T, 'baseSpot')(1, k, F(T, 'baseOthers')(1, k));
    const f = F(T, 'baseMake')(1, k, sp, 1); G.base[1][k] = { id: f.id, n: 0, at: 0, needObj: 0 };
  }
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = own[i]; });
  G.units = []; G.kc = {}; T.bump();
  return G;
}
const tick = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(.1); };
const known = (T, n) => [...((T.G.kc && T.G.kc[n] && T.G.kc[n].list.values()) || [])].filter(x => x.k === 'fort' && x.src === 'pow');

test('포로 심문: 잡고 나서 시간이 지나야 적 시설이 탐지로 오른다', () => {
  const T = loadGame(); const G = setup(T); T.__eval('POW.p=1');
  F(T, 'powTaken')(0, 1, 2, T.N / 2, T.N / 2);
  tick(T, 10);
  assert.equal(known(T, 0).length, 0, '아직 심문 중');
  tick(T, 40);
  const K = known(T, 0);
  assert.equal(K.length, 2, `알아낸 곳 ${K.length}`);
  for (const k of K) {
    assert.equal(k.lv, 2, '탐지만(식별은 드론이)');
    const f = G.forts.find(f => f.id === k.id);
    assert.ok(Math.hypot(f.x - k.x, f.z - k.z) <= .56, '위치는 조금 틀림');
  }
  assert.equal(Object.keys(G).includes('_powq'), false, '저장되지 않음');
});

test('포로 심문: 입을 안 열거나 킬체인을 끄면 아무것도 모른다', () => {
  const T = loadGame(); setup(T); T.__eval('POW.p=0');
  F(T, 'powTaken')(0, 1, 3, 5, 5); tick(T, 50);
  assert.equal(known(T, 0).length, 0);
  const T2 = loadGame(); setup(T2); T2.__eval('POW.p=1;KC.off=1');
  F(T2, 'powTaken')(0, 1, 3, 5, 5); tick(T2, 50);
  assert.equal(known(T2, 0).length, 0);
});
