// 묶음 J 측정: 전차 사각·신관·붕괴가 실제 판에서 얼마나 일어나나. node tools/arcfz.mjs [판수] [크기]
import { loadGame, seedRandom, playAI } from '../test/harness.mjs';
const n = +process.argv[2] || 4, size = process.argv[3] || 'm';
const keys = ['tk_dead', 'tk_up', 'tk_pivot', 'obl_ric', 'obl_heat', 'fz_pd', 'fz_dly', 'fz_prx', 'fz_hi', 'fz_dud', 'fz_dudB', 'fz_uxoClear', 'fz_uxoStep', 'cf_lean', 'cf_pancake', 'cf_chain', 'cf_hold', 'nopen'];
const sum = {}; let errs = 0, len = 0;
for (let g = 0; g < n; g++) {
  const T = loadGame(); seedRandom(T, 100 + g);
  await playAI(T, { size, seed: 500 + g });
  const tac = T.__eval('G.tac') || {};
  for (const k of keys) sum[k] = (sum[k] || 0) + (tac[k] || 0);
  errs += (T.G.errs || []).length; len += T.G.time || 0;
  if ((T.G.errs || []).length) console.log(T.G.errs.slice(0, 2).join('\n'));
}
console.log(`${n}판 ${size}: 평균 ${(len / n / 60).toFixed(1)}분, 오류 ${errs}`);
for (const k of keys) console.log(k.padEnd(12), (sum[k] / n).toFixed(1));
