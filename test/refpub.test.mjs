import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';
// 레퍼런스 사진대로 지은 거점 2: 병원·소방서·학교·경기장·공항·쇼핑몰
test('새 거점 여섯 종류는 정면과 지붕이 모두 있고, 층수 표와 이름표에 이어져 있다', () => {
  const T = loadGame();
  for (const k of ['hospital', 'fire', 'school', 'stadium', 'airport', 'terminal', 'mall']) {
    assert.equal(T.__eval(`typeof REF_F.${k}+typeof REF_R.${k}`), 'functionfunction', k);
    assert.ok(T.__eval(`Object.values(LMK_OF).includes('${k}')`), k);
  }
  for (const k of ['stadium', 'airport', 'terminal', 'mall']) assert.deepEqual([...T.__eval(`OBJB[OBJB.of.${k}]`)], ['office', 2, 2], `${k}은 넓고 낮은 2층`);
});
test('경기장 지붕 둘레 점은 같은 간격이라 주름이 고르다', () => {
  const T = loadGame(); const P = T.__eval('refSqPts(144,7)'); assert.equal(P.length, 144);
  const d = P.map((p, i) => { const q = P[(i + 1) % 144]; return Math.hypot(p[0] - q[0], p[1] - q[1]); });
  assert.ok(Math.max(...d) / Math.min(...d) < 1.25, `${Math.min(...d)}~${Math.max(...d)}`);
});
