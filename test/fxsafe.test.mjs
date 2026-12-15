// 화면 훅(FXH) 오류가 게임 규칙을 멈추지 않는다 + 벽 구멍 연출(falScarFx)이 오류 없이 돈다
// 2026-12-15: falScarFx의 `const lat`가 주석에 먹혀 브라우저에서 벽 구멍마다 오류 → 같은 폭탄·포탄이 매 틱 다시 터졌다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

function setup(T) {
  seedRandom(T, 5);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; G.units = []; G.radio = false;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  for (let r = 8; r <= 12; r++) for (let c = 8; c <= 12; c++) G.map[r][c] = { t: 'bldg', f: 4, bmax: 30, bhp: 30, owner: null, obj: null, smoke: 0, blk: 7, ks: 'office' };
  T.bump(); return G;
}

test('연출 함수가 오류를 내도 폭탄은 한 번씩만 터지고 목록에서 빠진다', () => {
  const T = loadGame(); const G = setup(T);
  const FXH = T.__eval('FXH'); let n = 0, s = 0;
  FXH.bomb = () => { n++; throw new Error('연출 오류'); };
  FXH.scar = () => { s++; throw new ReferenceError('lat is not defined'); };
  const warn = console.warn; console.warn = () => {};
  try { T.__eval('jetRun')(0, 10, 10); for (let i = 0; i < 80; i++) T.rtTick(0.1); } finally { console.warn = warn; }
  assert.equal(n, 3, `폭탄 연출 ${n}번(세 발이면 3번)`);
  assert.equal((G.bombs || []).length, 0, '터진 폭탄은 지워진다');
});

test('포탄 연출이 오류를 내도 포탄은 한 번만 터진다', () => {
  const T = loadGame(); const G = setup(T);
  const FXH = T.__eval('FXH'); FXH.scar = () => { throw new Error('연출 오류'); };
  let booms = 0; const sb = T.__get('shellBoom'); T.__set('shellBoom', function () { booms++; return sb.apply(this, arguments); });
  const warn = console.warn; console.warn = () => {};
  try { T.shellLaunch({ x0: 2.5, z0: 2.5, tx: 10.5, tz: 10.5, spread: 0, n: 0, type: 'spg', T: .6 });
    for (let i = 0; i < 40; i++) T.rtTick(0.1); } finally { console.warn = warn; }
  assert.equal(booms, 1, `포탄이 ${booms}번 터짐`);
  assert.equal((G.shells || []).length, 0, '터진 포탄은 지워진다');
});

test('벽 구멍 연출(falScarFx)은 오류 없이 조각을 만든다', () => {
  const T = loadGame(); setup(T);
  const made = []; T.__set('chk', o => made.push(o)); T.__set('falDust', () => {});
  T.__eval('V3.on=true;V3.T=V3.T||{};');
  const f = T.__eval('falScarFx');
  for (const s of [0, 1, 2, 3, 4]) f(10, 10, { s, t: .5, u: .5, fl: 1, R: .25 }, 5);
  assert.ok(made.length > 10, `조각 ${made.length}`);
  assert.ok(made.every(o => Number.isFinite(o.x) && Number.isFinite(o.vx) && Number.isFinite(o.vz)), '좌표·속도가 수');
});
