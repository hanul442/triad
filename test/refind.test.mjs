import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';
// 레퍼런스 사진대로 지은 산업 시설: 발전소·냉각탑·변전소·물류 창고·공단 사무동
test('산업 시설은 정면과 지붕이 있고 이름표에 이어져 있다', () => {
  const T = loadGame();
  for (const k of ['power', 'cooling', 'warehouse', 'substation']) {
    assert.equal(T.__eval(`typeof REF_F.${k}+typeof REF_R.${k}`), 'functionfunction', k);
    assert.ok(T.__eval(`Object.values(LMK_OF).includes('${k}')`), k);
  }
  assert.equal(T.__eval(`typeof REF_F.office+typeof refPlantR`), 'functionfunction');
});
test('공장식 사무동은 공업 단지 건물만이고, 구청·면사무소는 그대로다', () => {
  const T = loadGame(); const P = T.__eval('REF_PLANT');
  for (const n of ['공단 관리소', '노조 회관', '제철소 본관', '설계 사무소']) { assert.ok(P.test(n), n); assert.equal(T.__eval('LMK_OF')[n], 'office', n); }
  for (const n of ['구청', '면사무소', '주민센터', '시청 별관']) assert.ok(!P.test(n), n);
});
