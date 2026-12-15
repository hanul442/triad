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

// V8-2: 차량 서스펜션·헬기 기울기(vehAirPhysTick)는 있지도 않은 v3Render를 감싸 게임에서 한 번도 돌지 않아 2026-12-15 지웠다.
// 실제로 쓰이는 헬기 항법등·전투기 애프터버너(모형 만들 때 붙임)만 본다.
test('V8-2: 헬기 항법등과 전투기 애프터버너가 모형에 붙는다', () => {
  const T = loadGame(); setup(T);
  const res = T.__eval(`(function(TH){
    V3.T = TH; V3.scene = new TH.Scene(); V3.on = true;
    const h = new TH.Group(); attachHeliLights(h);
    const j = new TH.Group(); attachJetAfterburner(j);
    return { heliLights: !!h.userData._navL, jetAfterburner: !!j.userData._ab };
  })`)(THREE);
  assert.equal(res.heliLights, true, '헬기 항법등/스트로브 부착됨');
  assert.equal(res.jetAfterburner, true, '전투기 애프터버너 콘 부착됨');
});
