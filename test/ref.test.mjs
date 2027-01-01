// 레퍼런스 모양: 짝이 맞는지, 저사양·그림 없는 환경에서는 꺼지는지, 박격포반 호만 포상으로 바뀌는지
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

test('새 지붕·정면은 모두 실제로 있는 거점 모양에 붙는다', () => {
  const T = loadGame(); const ids = JSON.parse(T.__eval('JSON.stringify([Object.keys(REF_R),Object.keys(REF_F),Object.keys(LMKB)])'));
  for (const k of [...ids[0], ...ids[1]]) assert.ok(ids[2].includes(k), k);
  assert.equal(T.__eval('JSON.stringify(Object.keys(RFT_B).filter(k=>k!=="mortar"&&!FORT[k]))'), '[]');
});
test('저사양이면 새 모양을 쓰지 않는다', () => {
  const T = loadGame(); assert.equal(T.__eval('V3.T=V3.T||{};LITE.on=true;refOn()'), false); assert.equal(T.__eval('LITE.on=true;refCell(1,1)'), false);
});
test('개인호는 박격포반 것만 포상으로 그린다', () => {
  const T = loadGame();
  assert.equal(T.__eval(`G={units:[{type:'mortar',nat:0,x:5,z:5},{type:'rifle',nat:0,x:9,z:9}]};rftKind({k:'scrape',nat:0,x:5.1,z:5})`), 'mortar');
  assert.equal(T.__eval(`rftKind({k:'scrape',nat:0,x:9,z:9})`), null); assert.equal(T.__eval(`rftKind({k:'scrape',nat:1,x:5,z:5})`), null); assert.equal(T.__eval(`rftKind({k:'bunker'})`), 'bunker');
});
test('보통 건물의 새 외벽: 필지마다 하나, 거점 관공서·옛 도심·저사양은 예전 그대로, 난수를 쓰지 않는다', () => {
  const T = loadGame(); const k = (x, lite) => T.__eval(`LITE.on=${!!lite};V3.T=V3.T||{};rctKind(${JSON.stringify(Object.assign({ t: 'bldg', f: 4, blk: 77 }, x))},5)`);
  assert.equal(k({ ks: 'shop' }), 7); assert.ok([4, 5].includes(k({ ks: 'tower' }))); assert.ok([12, 13].includes(k({ ks: 'factory' })));
  assert.equal(k({ ks: 'shop' }, 1), 0); assert.equal(k({ ks: 'civic', obb: 1 }), 0); assert.equal(k({ ks: 'villa', old: 1 }), 0); assert.equal(k({ ks: 'villa', lkc: '#fff' }), 0);
  T.__eval('LITE.on=false;globalThis.__n=0;globalThis.__r=Math.random;Math.random=()=>{globalThis.__n++;return .5;}');
  const a = k({ ks: 'panel' }); assert.equal(a, k({ ks: 'panel' })); assert.equal(T.__eval('globalThis.__n'), 0); T.__eval('Math.random=globalThis.__r');
  for (let w = 4; w < T.__eval('RCT.N'); w++) assert.equal(T.__eval(`typeof RCTW[${w}]`), 'function', `외벽 ${w}`);
});
