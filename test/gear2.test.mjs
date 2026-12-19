// 2026-12-19 기지 시설 피격을 고르게 + 포 견인 중 피해(06zs-gear2)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, seed = 3) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed, fog: false });
  const G = T.G; G.nats[0].auto = false; G.nats[1].auto = false; G.nats[0].autoBuy = false; G.nats[1].autoBuy = false; G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1);
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 3 ? 0 : null; });
  for (const k of ['fbat', 'toc', 'farp']) {
    const sp = F(T, 'baseObjSpot')(0, k, F(T, 'baseOthers')(0, k)) || F(T, 'baseSpot')(0, k, F(T, 'baseOthers')(0, k));
    const f = F(T, 'baseMake')(0, k, sp, 1);
    G.base[0][k] = { id: f.id, n: 0, at: 0, needObj: 0, _last: { x: f.x, z: f.z } };
  }
  G.units = []; T.bump();
  return G;
}
const fort = (T, n, k) => F(T, 'baseF')(n, k);
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.path = []; return u; };
// 시설 가운데에서 dx만큼 떨어진 곳에 포탄 한 발(05g-shells와 같은 폭발 값)
const shell = (T, f, dx = 0) => F(T, 'fortBlast')(f.x + dx, f.z, .9, 21);
const hitsToKill = (T, k, dx) => { const f = fort(T, 0, k); let n = 0; while (T.G.forts.includes(f) && n < 50) { shell(T, f, dx); n++; } return n; };

test('지휘소는 헬기장보다 단단하지 않다: 같은 포탄에 같은 수로(또는 먼저) 부서진다', () => {
  for (const dx of [0, .5]) {
    const T = loadGame(); setup(T);
    const toc = hitsToKill(T, 'toc', dx), farp = hitsToKill(T, 'farp', dx);
    assert.ok(toc <= farp, `지휘소 ${toc}발 ≤ 헬기장 ${farp}발 (가운데에서 ${dx}칸)`);
  }
});

test('화면 모형 가장자리에 떨어진 포탄도 지휘소를 맞힌다(판정 크기 = 모형 크기)', () => {
  const T = loadGame(); setup(T);
  const f = fort(T, 0, 'toc'); const hp = f.hp;
  // 긴 변 쪽 모형 가장자리 바로 밖(.68칸 + .3)
  const ry = f.ry || 0; F(T, 'fortBlast')(f.x + Math.cos(ry) * .95, f.z - Math.sin(ry) * .95, .5, 21);
  assert.ok(f.hp < hp, '맞음');
});

test('지휘소가 부서지면 터진다(헬기장처럼)', () => {
  const T = loadGame(); const G = setup(T);
  let booms = 0; const FXH = F(T, 'FXH'); FXH.boom = () => { booms++; };
  const f = fort(T, 0, 'toc'); F(T, 'fortRemove')(f, 'blast');
  for (let i = 0; i < 3; i++) T.rtTick(.1);
  assert.ok(booms >= 1, '폭발');
  assert.ok(!F(T, 'baseUp')(0, 'toc'));
});

test('진지 변환 중 포병 진지는 더 크게 다치고, 맞으면 행군이 선다', () => {
  const T = loadGame(); const G = setup(T);
  const f = fort(T, 0, 'fbat'); const hp0 = f.hp;
  shell(T, f); const still = hp0 - f.hp; f.hp = hp0;
  F(T, 'baseScoot')(0, f); T.rtTick(.1);
  assert.ok(f.mv > G.time && f.gp, '진지 변환 시작');
  const mv0 = f.mv; shell(T, f); const moving = hp0 - f.hp;
  assert.ok(moving > still * 1.5, `진지 변환 중 피해 ${moving.toFixed(1)} > 진지 안 ${still.toFixed(1)}×1.5`);
  assert.ok(f.mv >= mv0 + 4.9, '행군 정지만큼 늦어짐');
});

test('체력이 절반 아래면 포 한 문을 잃어 포병 사격 포탄이 절반', () => {
  const T = loadGame(); const G = setup(T);
  const f = fort(T, 0, 'fbat'); T.rtTick(.1); assert.equal(f.guns, 2);
  f.hp = F(T, 'FORT').fbat.hp * .55; shell(T, f, .3);
  assert.equal(f.guns, 1, '포 한 문 손실');
  const L0 = (G.shells || []).length; F(T, 'shellBarrage')(0, 5, 5, 6, 1);
  const n = (G.shells || []).length - L0; assert.ok(n > 0 && n <= 3, `포탄 ${n}발`);
});

test('행군 중엔 가까이 지나가는 적 소총수도 포 견인 행렬을 쏜다', () => {
  const T = loadGame(); const G = setup(T);
  const f = fort(T, 0, 'fbat'); F(T, 'baseScoot')(0, f);
  let k = 0; while (f.gp !== 'march' && k++ < 200) T.rtTick(.1);
  assert.equal(f.gp, 'march');
  const hp = f.hp; const e = put(T, 1, 'rifle', f.x + 1, f.z); e.hold = true;
  for (let i = 0; i < 10; i++) { e.x = f.x + 1; e.z = f.z; T.rtTick(.1); }
  assert.ok(f.hp < hp, '총격 피해');
});

test('GEAR2.off면 예전처럼', () => {
  const T = loadGame(); setup(T); F(T, 'GEAR2').off = 1;
  const f = fort(T, 0, 'toc'); const hp = f.hp; F(T, 'fortBlast')(f.x + .9, f.z + .9, .3, 21);
  assert.equal(f.hp, hp);
});
