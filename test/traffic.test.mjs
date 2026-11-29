// 길 막힘·마주침·길 겹침(06i4-traffic): 실제 지도 무리 이동(tools/traffic.mjs)과 막힌 길 우회(tools/jamcase.mjs detour)
import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../tools/traffic.mjs';
import { runCase } from '../tools/jamcase.mjs';

test('길을 꽉 막고 선 차가 있으면 다른 길로 돌아가 도착한다(차를 뚫고 지나가지 않는다)', () => {
  let minD = 9;
  const r = runCase('detour', 70, 1, T => { const G = T.G; const h = G.units.find(u => u.type === 'hmv'), b = G.units.find(u => u.type === 'tank'); if (h && b) minD = Math.min(minD, Math.hypot(h.x - b.x, h.z - b.z)); });
  assert.ok(r[0].t != null, '못 감 @' + r[0].at.join(','));
  assert.ok(minD > .3, '막은 전차와 너무 가까이 붙어 지나감 ' + minD.toFixed(2));
});

test('교차로에서 네 무리가 엇갈려 지나가도 거의 모두 목적지에 닿는다(시가지)', () => {
  const r = run('cross', 208, 150);   // 시가지 지도. 고치기 전: 16부대 중 4부대가 대열 자리에 선 채 멈춤
  assert.ok(r && r.n >= 12, '장면을 못 만듦');
  assert.ok(r.late <= 2, `못 간 부대 ${r.late}/${r.n}: ${r.ex.join(' / ')}`);
});

test('두 무리가 같은 길에서 마주 오며 자리를 맞바꿔도 멈춰 서지 않는다', () => {
  const r = run('swap', 209, 150);   // 항구 지도. 고치기 전: 16부대 중 7부대가 2분 반 안에 못 감
  assert.ok(r && r.n >= 12, '장면을 못 만듦');
  assert.ok(r.late <= 2, `못 간 부대 ${r.late}/${r.n}: ${r.ex.join(' / ')}`);
});

test('무리 이동: 자리를 지나친 차량·동행 보병이 되돌아가거나 후진하기를 되풀이하지 않는다(06i5)', () => {
  // 교외·공업 지도에서 두 무리가 맞바꾸기. 고치기 전(10칸당): 차량 후진 7.0·3.3초, 보병 되돌기 2.1·2.9번
  const a = { vRev: 0, vDist: 0, iBack: 0, iDist: 0, late: 0 };
  for (const s of [202, 203]) { const r = run('swap', s, 150); assert.ok(r, '장면을 못 만듦'); for (const k in a) a[k] += r[k] || 0; }
  const vRev = 10 * a.vRev / a.vDist, iBack = 10 * a.iBack / a.iDist;
  assert.ok(vRev < 3, `차량 후진 10칸당 ${vRev.toFixed(2)}초`);
  assert.ok(iBack < 1.7, `보병 되돌기 10칸당 ${iBack.toFixed(2)}번`);
  assert.ok(a.late <= 2, `못 간 부대 ${a.late}`);
});
