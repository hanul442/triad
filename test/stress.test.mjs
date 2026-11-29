// 병사 전투 스트레스(06c5-stress) 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n);
function setup(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  T.G.units = []; T.G.props = []; T.G.covers = [];
  const G = T.G;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.nats[0].cp = 0; G.nats[1].cp = 0; G.nats[0].auto = false; G.nats[1].auto = false;
  T.bump(); return G;
}
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; return u; };

test('긴장: 제압·총격에 오르고, 조용하면 가라앉고, 정예는 덜 오른다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 4.5), b = put(T, 0, 'rifle', 8.5, 4.5); b.rank = 3; T.bump();
  const tick = F(T, 'stzTick');
  for (let i = 0; i < 10; i++) { G.time = 10 + i * .1; a.supp = b.supp = 2; a._hitT = b._hitT = G.time; tick(a, .1); tick(b, .1); }
  assert.ok(a.stz > 40, `신병 ${a.stz}`);
  assert.ok(b.stz < a.stz * .6, `정예 ${b.stz}`);
  const s = a.stz; a.supp = 0;
  for (let i = 0; i < 30; i++) { G.time = 20 + i * .1; tick(a, .1); }
  assert.ok(a.stz < s - 25, `가라앉음 ${a.stz}`);
});

test('손떨림·마구 쏘기: 긴장하면 명중이 떨어진다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 4.5), d = put(T, 1, 'rifle', 7.5, 4.5); T.bump(); G.time = 5;
  const p0 = F(T, 'hitP')(a, d).p;
  a.stz = 100; const p1 = F(T, 'hitP')(a, d).p;
  a._wild = 1; const p2 = F(T, 'hitP')(a, d).p;
  assert.ok(p1 < p0 * .75 && p2 < p1, `${p0} ${p1} ${p2}`);
});

test('얼어붙은 분대는 움직이지도 쏘지도 않는다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 4.5); put(T, 1, 'rifle', 7.5, 4.5); T.bump(); G.time = 5;
  a._frz = 8; a.path = [[10.5, 4.5]]; const x0 = a.x; const cd0 = a.cd;
  F(T, 'rtMove')(a, .5); F(T, 'rtFight')(a);
  assert.equal(a.x, x0); assert.equal(a.cd, cd0);
  G.time = 9; F(T, 'rtMove')(a, .5); assert.ok(a.x > x0, '풀리면 다시 움직임');
});

test('외침: 분대원이 쓰러지면 위생병을 부르고, 분대장이 쓰러지면 분대장을 부른다', () => {
  const T = loadGame(); const G = setup(T);
  const a = put(T, 0, 'rifle', 4.5, 4.5), e = put(T, 1, 'rifle', 7.5, 4.5); T.bump(); G.time = 5;
  for (let i = 0; i < 6 && !(a.ws || []).some(w => w.s !== 'ok'); i++) { G.time = 5 + i * 5; F(T, 'harm')(a, 1.2, e, { kind: 'bullet' }); }
  const Q = T.__eval('stzQ()');
  assert.ok(Q.some(q => q.id === a.id && (q.k === 'medic' || q.k === 'lead')), JSON.stringify(Q));
  assert.ok(a.stz > 0);
});

test('AI 판 한 판: 오류 없이 외침과 긴장이 생긴다', () => {
  const T = loadGame(); seedRandom(T, 7);
  F(T, 'specStart')({ n: 2, size: 's', seed: 7 });
  for (let i = 0; i < 1500 && !T.G.over; i++) T.rtTick(.1);
  assert.equal((T.G.errs || []).length, 0, (T.G.errs || [])[0]);
  const tac = T.G.tac || {};
  assert.ok(Object.keys(tac).some(k => k.startsWith('stz_say_')), '외침');
});
