// 브라우저 없이 게임 로직을 돌리는 테스트 하네스.
import vm from 'node:vm';
import { bundleJs } from '../build.mjs';

// loadGame마다 다른, 그러나 매번 같은 시드. 시험 파일은 따로 된 프로세스에서 위에서부터 차례로 돌기 때문에
// n번째 loadGame은 언제나 같은 난수열을 받는다. seedRandom을 안 부른 시험도 CI에서 가끔 깨지지 않고, 깨지면 로컬에서 그대로 재현된다.
// TRIAD_SEED=숫자 로 기본 시드를 바꿔 돌리면 주사위에 기대는 시험을 찾을 수 있다.
let loads = 0;
const BASE_SEED = Number(process.env.TRIAD_SEED ?? 0x5eed) >>> 0;
function seededMath(seed) {
  let a = seed >>> 0;
  const M = Object.create(Math);
  M.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return M;
}

export function loadGame() {
  // DONT_CONTEXTIFY(Node 22.8+): 전역을 읽을 때마다 바깥 객체를 거치지 않는 보통 전역을 쓴다. 게임은 함수가 모두 전역이라 이 차이가 크다
  const plain = vm.constants && vm.constants.DONT_CONTEXTIFY;
  const ctx = vm.createContext(plain || {});
  Object.assign(ctx, { console, setTimeout, clearTimeout, Math: seededMath(BASE_SEED + Math.imul(++loads, 0x9E3779B1)), Date, JSON });
  const code = bundleJs() + `
;globalThis.__T = {
  get G() { return G; }, set G(v) { G = v; }, get N() { return N; },
  newGame, eye, orderFort, fortBlast, fortCovers, coverOf, inBox, rtTick, rtRun, aiThink, pathTo, orderMove, orderMoveTo, orderGroupMove, pathPts, orderAttack, rtShoot, ROUND_S, reach, attack, shootBldg, calcDmg, canHit, los, visSet, seen, mkUnit, unitAt, cell, key, kr, kc, nbrs, dist, mcost,
  UT, TT, SUP, WPN, FORT, OBJK, OBJ_KIND, MED, COVK, sndPlace, sndRoom, shellLaunch, shellTick, breachPt, breach, ignite, fireTick, TYPES, SIZES, buy, deploySpots, support, canSupport, moveUnit, damageBldg, income, objCount, checkOver, inZone, zoneSpots, genMap, targetsOf, bump,
};`;
  vm.runInContext(code, ctx, { filename: 'triad-bundle.js' });
  Object.defineProperty(ctx.__T, '__get', { value: name => ctx[name] });
  Object.defineProperty(ctx.__T, '__set', { value: (name, fn) => { ctx[name] = fn; } });
  // const/let로 선언된 전역(화살표 함수 등)은 ctx에 없으니 코드로 읽는다
  Object.defineProperty(ctx.__T, '__eval', { value: src => vm.runInContext(src, ctx) });
  return ctx.__T;
}

// 무작위를 고정한다: 이 게임 안의 Math.random만 시드 난수로 바꾼다(다른 테스트에는 영향 없음).
// 결과가 주사위에 달린 테스트가 가끔 실패하지 않게 쓴다.
export function seedRandom(T, seed = 1) {
  T.__set('Math', seededMath(seed));
}

// 모든 세력을 AI로 두고(관전 모드) 실시간 한 판을 0.1초씩 끝까지 돌린다.
export async function playAI(T, cfg = {}) {
  T.newGame({ slots: cfg.slots || ['ai', 'ai', 'none', 'none'], size: cfg.size || 's', diff: cfg.diff || 'normal', fog: cfg.fog ?? true, speed: 0, seed: cfg.seed, force: cfg.force, maxR: cfg.maxR, layout: cfg.layout, relief: cfg.relief, clime: cfg.clime, armies: cfg.armies });
  const t0 = Date.now();
  const check = cfg.check;
  for (let i = 0; i < 20000 && !T.G.over; i++) { T.rtTick(0.1); if (check && i % 10 === 0) check(T.G); }
  return { ms: Date.now() - t0 };
}
