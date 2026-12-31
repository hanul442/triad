// 막힌 차량의 앞뒤 조작(05b2): 벽을 등지고 길과 직각으로 선 차도 스스로 빠져나온다
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

test('차량 조작: 계획은 짧은 호 몇 개이고, 끝 자리가 유한하다', () => {
  const T = loadGame(); seedRandom(T, 3);
  T.__get('specStart')({ size: 's', seed: 5 });
  const n = T.__eval(`(()=>{let n=0;for(let i=0;i<600;i++){rtTick(.1);for(const u of G.units)if(u._mnv){n++;const m=u._mnv;if(!m.L.length||m.L.length>4||!m.L.every(q=>q.every(Number.isFinite))||!Number.isFinite(u.x+u.z+u.hd))throw new Error('bad '+JSON.stringify(m));}}return n;})()`);
  assert.ok(n > 0, '조작이 한 번도 쓰이지 않았다');
  assert.ok(T.__eval('G.units.every(u=>Number.isFinite(u.x+u.z))'));
});
