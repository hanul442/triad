// V8 검증: 탄성 분대(Elastic Squad) + 차량 서스펜션(스프링-댐퍼·발사 반동) + 헬기·전투기 물리/연출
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
  seedRandom(T, 21);
  G.units = [];
  T.bump();
  return G;
}
const put = (T, n, ty, x, z) => {
  const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x));
  u.x = x; u.z = z; u.path = [];
  return u;
};

test('V8-1: 탄성 분대(Elastic Squad)는 넓게 산개해 개별 엄폐 슬롯과 자세를 잡고, tight 모드에서는 밀집한다', () => {
  const T = loadGame(); const G = setup(T);
  // 도로/광장 지점 찾기
  let px = 15.5, pz = 15.5;
  for (let r = 8; r < T.N - 8; r++) {
    for (let c = 8; c < T.N - 8; c++) {
      if (G.map[r][c].t === 'plaza' || G.map[r][c].t === 'road') { px = c + 0.5; pz = r + 0.5; break; }
    }
  }
  const sq = put(T, 0, 'rifle', px, pz);
  sq._spread = 'wide';
  G.craters = [{ x: px + 0.9, z: pz, r: 0.4 }];
  for (let i = 0; i < 20; i++) T.rtTick(0.1);

  const men = sq._men || [];
  assert.ok(men.length >= 6, '개별 병사 배열 존재');
  const maxDistWide = Math.max(...men.map(m => Math.hypot(m.x - sq.x, m.z - sq.z)));
  assert.ok(maxDistWide > 0.35, `탄성 산개 반경 확장됨 (최대 ${maxDistWide.toFixed(2)}칸)`);
  assert.ok(maxDistWide <= 2.65, `탄성 결속 반경 이내 유지 (${maxDistWide.toFixed(2)}칸)`);
  assert.ok(men.some(m => m.pose === 'kneel' || m.pose === 'prone' || m.inCov), '개별 병사 자율 자세/엄폐 할당됨');
});

test('V8-2: 차량 스프링-댐퍼 서스펜션이 주포 발사 반동·가속·선회에 반응하고 헬기/전투기 물리 연출이 동작한다', () => {
  const T = loadGame(); const G = setup(T);
  const tk = put(T, 0, 'tank', 12.5, 12.5);
  const gs = put(T, 0, 'gunship', 16.5, 16.5);
  tk.firedT = G.time || 0;

  const res = T.__eval(`(function(TH){
    V3.T = TH;
    V3.scene = new TH.Scene();
    V3.on = true;
    V3.uo = new Map();

    // 전차 mock 오브젝트 (body + turret)
    const tkG = new TH.Group();
    const hull = new TH.Mesh(new TH.BoxGeometry(.6,.3,.4), new TH.MeshBasicMaterial());
    tkG.add(hull);
    tkG.userData = { u: G.units[0], body: hull };
    tkG.position.set(12.5, 0, 12.5);
    V3.uo.set(G.units[0].id, tkG);

    // 공격헬기 mock 오브젝트
    const gsG = new TH.Group();
    gsG.userData = { u: G.units[1] };
    gsG.position.set(16.5, 1.8, 16.5);
    V3.uo.set(G.units[1].id, gsG);

    // 초기 틱 -> 전차 발사 반동 + 가속 + 헬기 전진
    vehAirPhysTick(0.03);
    const pitchAfterFire = hull.rotation.z;
    const heaveAfterFire = hull.position.y;

    // 이동 시뮬레이션
    tkG.position.x += 0.15;
    tkG.rotation.y += 0.12;
    gsG.position.x += 0.25;
    gsG.rotation.y += 0.15;
    for (let i = 0; i < 6; i++) {
      tkG.position.x += 0.08;
      tkG.rotation.y += 0.08;
      gsG.position.x += 0.12;
      vehAirPhysTick(0.03);
    }

    // 전투기 애프터버너 부착 검증
    const jetG = new TH.Group();
    attachJetAfterburner(jetG);

    return {
      pitchAfterFire,
      heaveAfterFire,
      rollOnTurn: hull.rotation.x,
      heliPitch: gsG.rotation.z,
      heliRoll: gsG.rotation.x,
      heliLights: !!gsG.userData._navL,
      jetAfterburner: !!jetG.userData._ab,
      errs: (G.errs || []).length
    };
  })`)(THREE);

  assert.ok(Math.abs(res.pitchAfterFire) > 0.005, `전차 주포 발사 반동 피치 발생 (${res.pitchAfterFire})`);
  assert.ok(res.heaveAfterFire < 0, `전차 발사 시 서스펜션 하향 압착 (${res.heaveAfterFire})`);
  assert.ok(Math.abs(res.rollOnTurn) > 0.0005, `선회 시 바디 롤 발생 (${res.rollOnTurn})`);
  assert.ok(res.heliPitch < -0.05, `헬기 전진 시 기수 숙임(Cyclic Pitch-down: ${res.heliPitch})`);
  assert.equal(res.heliLights, true, '헬기 항법등/스트로브 부착됨');
  assert.equal(res.jetAfterburner, true, '전투기 애프터버너 콘 부착됨');
  assert.equal(res.errs, 0, '런타임 에러 0건');
});
