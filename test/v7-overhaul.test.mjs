// V7 통합 검증: 헬기 공중보급/MEDEVAC · 동적 엄폐(차량/크레이터/개인호) · EW 드론 재밍 · 3단계 자세 · CQB 수류탄 · 3D 연출
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, seed = 5) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed, fog: false });
  const G = T.G;
  G.nats[0].auto = false; G.nats[1].auto = false;
  G.nats[0].autoBuy = false; G.nats[1].autoBuy = false;
  G.wx = 'clear'; G.wxLock = true;
  seedRandom(T, 11);
  G.units = [];
  T.bump();
  return G;
}
const put = (T, n, ty, x, z) => {
  const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x));
  u.x = x; u.z = z; u.path = [];
  return u;
};

test('V7-1: 수송헬기 공중보급(SUP.airdrop)과 항공 의무후송(SUP.medevac)이 정상 작동한다', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 10.5, 10.5);
  u.hold = true;
  T.rtTick(0.1);
  u.am = 2; u.mor = 50;
  if (u.ws && u.ws.length) u.ws[0].s = 'hw';
  else u.ws = [{ s: 'hw' }, { s: 'ok' }, { s: 'ok' }];
  const foe = put(T, 1, 'rifle', 12.5, 10.5);
  foe.hold = true;

  G.nats[0].cp = 99; G.nats[0].supT = 0;
  assert.ok(T.SUP.airdrop && T.SUP.medevac, 'SUP.airdrop / SUP.medevac 등록됨');
  F(T, 'siloQueueHeli')(0, 'airdrop', 10, 10);
  F(T, 'siloQueueHeli')(0, 'medevac', 10, 10);
  for (let i = 0; i < 45; i++) T.rtTick(0.1);
  const morBefore = u.mor;
  if (u.ws && u.ws.length) u.ws[0].s = 'hw';
  for (let i = 0; i < 15; i++) T.rtTick(0.1);

  assert.ok(u.am > 10, `공중보급으로 탄약 충전됨 (현재 ${u.am})`);
  assert.ok(u.mor > morBefore, `공중보급/후송으로 사기 상승 (${morBefore.toFixed(1)} -> ${u.mor.toFixed(1)})`);
  assert.ok((G.med || []).length >= 1, '병원 치료 대기열에 등록됨');
  assert.ok((foe.supp || 0) > 0, '헬기 도어건 제압 적용');
});

test('V7-2: 장갑차 뒤 엄폐·포탄 크레이터·개인호(Foxhole) 및 EW 드론 재밍 격추가 작동한다', () => {
  const T = loadGame(); const G = setup(T);
  G.covers = [];
  const inf = put(T, 0, 'rifle', 12.5, 12.5);
  const apc = put(T, 0, 'ifv', 13.0, 12.5);
  assert.equal(F(T, 'dynCoverOf')(inf), 'apc', '아군 장갑차 뒤 엄폐 인식');

  // 장갑차 제거 후 크레이터 엄폐
  G.units = G.units.filter(u => u !== apc);
  G.craters = [{ x: 12.5, z: 12.5, r: 0.4 }];
  assert.equal(F(T, 'dynCoverOf')(inf), 'crater', '포탄 크레이터 엄폐 인식');

  // 전자전(EW) 차량이 반경 내 적 FPV 드론 재밍 격추
  const ew = put(T, 0, 'ew', 15.5, 15.5);
  const fpv = put(T, 1, 'fpv', 18.5, 15.5);
  for (let i = 0; i < 55; i++) {
    if (G.units.includes(fpv)) { fpv.x = 18.5; fpv.z = 15.5; fpv.path = []; }
    T.rtTick(0.1);
  }
  assert.ok(!G.units.includes(fpv), 'EW 재밍으로 적 FPV 드론 추락');
});

test('V7-3: 보병 3단계 자세(기립/웅크림/포복), CQB 수류탄, 자율 연막, 탄약 공유가 작동한다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 10.5, 10.5);
  const b = put(T, 0, 'rifle', 11.2, 10.5);
  const e = put(T, 1, 'rifle', 12.0, 10.5);
  a.hold = true; b.hold = true; e.hold = true;
  a.am = 2; b.am = 40;

  // 수류탄 투척 + 연막 전개
  assert.equal(F(T, 'defThrowGrenade')(a, e.x, e.z), true, '수류탄 투척 성공');
  assert.equal(F(T, 'defThrowSmoke')(a, a.x, a.z), true, '연막 전개 성공');
  for (let i = 0; i < 15; i++) T.rtTick(0.1);

  assert.ok(a.am > 2, `인접 분대로부터 탄약 공유받음 (현재 ${a.am})`);
  assert.ok((e.supp || 0) > 0, '수류탄 폭발로 적 제압');
  assert.ok(['stand', 'crouch', 'prone'].includes(a._stance), '3단계 자세 상태 유지');
  assert.ok((G.callouts || []).length >= 1, '전장 말풍선 생성됨');
});

test('V7-4: Three.js 3D 연출(v3DefSync)이 오류 없이 렌더링되고 런타임 오류가 없다', () => {
  const T = loadGame(); const G = setup(T);
  const u = put(T, 0, 'rifle', 10.5, 10.5);
  u.path = [[14.5, 10.5]];
  u._fox = { x: 10.5, z: 10.5 };
  G.airDrops = [{ x: 12.5, z: 12.5, t: 0, exp: 30 }];
  G.grenades = [{ id: 1, nat: 0, src: u.id, x0: 10.5, z0: 10.5, x1: 12.0, z1: 10.5, t0: 0, T: 1 }];

  const count = T.__eval(`(function(TH){
    V3.T = TH;
    V3.scene = new TH.Scene();
    V3.on = true;
    UI.sel = G.units[0];
    v3DefSync();
    return V3.defG ? V3.defG.children.length : -1;
  })`)(THREE);

  assert.ok(count >= 5, `3D 연출 메시 생성됨 (${count}개)`);
  assert.equal((G.errs || []).length, 0, '런타임 에러 0건');
});
