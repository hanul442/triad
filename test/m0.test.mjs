// 마스터 명세 마일스톤 0 (2026-12): 합류 정원, 닫힌 전차 사격, 지원반 점령, 저격수 접촉 이탈, 차량 후진, 전방·완충·후방 구역, 박격포 설명
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const g = (T, n) => T.__get(n) ?? T.__eval(n);
function flat(T, slots = ['human', 'human', 'none', 'none']) {
  T.newGame({ slots, size: 's', seed: 3, fog: false, speed: 0 });
  const G = T.G; G.units = []; G.props = []; G.covers = []; G.craters = []; G.debris = []; G.radio = false;
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 };
  G.elv = null; G.navV = (G.navV || 0) + 1; T.bump(); return G;
}
const unit = (T, n, type, x, z) => { const u = T.mkUnit(n, type, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.cd = 99; if (g(T, 'menInit') && T.UT[type].cls === 'inf') g(T, 'menInit')(u); return u; };

test('M0-2: 낙오자 세 무리가 한 소총분대에 한꺼번에 와도 정원을 넘지 않는다', () => {
  const T = loadGame(); const G = flat(T); seedRandom(T, 2);
  const a = unit(T, 0, 'rifle', 10.5, 10.5);
  const cap = g(T, 'menN')('rifle');
  // 분대를 정원보다 2명 적게
  const M = a._men; for (let i = cap - 2; i < M.length; i++) { a.ws[i].s = 'kia'; g(T, 'manFlags')(a, M[i]); } g(T, 'casSync')(a, null);
  const able = u => g(T, 'strAble')(u);
  const S = [];
  for (let k = 0; k < 3; k++) { const s = g(T, 'strSpawn')(0, 'rifle', 10.5 + .3 * k, 10.9, 2, 'lost'); assert.ok(s); s.jn = a.id; s.path = []; S.push(s); }
  G.time = 50; for (let i = 0; i < 40; i++) T.rtTick(.1);
  assert.ok(able(a) <= cap, `분대 ${able(a)}명 ≤ 정원 ${cap}`);
  assert.equal(able(a), cap, '빈자리는 채운다');
  const left = S.filter(s => G.units.includes(s)).reduce((n, s) => n + able(s), 0);
  assert.equal(left + able(a), cap - 2 + 6, '넘친 인원은 낙오자로 남는다(사라지지 않음)');
});

test('M0-3: 소총·기관총은 해치 닫은 전차를 쏘지 않고, 해치 연 전차는 낮게만 노린다', () => {
  const T = loadGame(); const G = flat(T);
  const r = unit(T, 0, 'rifle', 5.5, 5.5), m = unit(T, 0, 'mg', 5.5, 6.5), k = unit(T, 1, 'tank', 12.5, 5.5);
  G.time = 100; k.supp = 0; k.firedT = -99; k._hitT = -99;
  const raw = g(T, 'rawDmg');
  const open = raw(r, k, false); assert.ok(open > 0, '해치 열림: 낮게 노림');
  k.firedT = G.time; assert.ok(g(T, 'optButtoned')(k));
  assert.equal(raw(r, k, false), 0, '소총: 닫힌 전차 0'); assert.equal(raw(m, k, false), 0, '기관총: 닫힌 전차 0');
  const at = unit(T, 0, 'at', 6.5, 5.5); assert.ok(raw(at, k, false) > 0, '대전차팀은 그대로 쏜다');
});

test('M0-4: 저격수·박격포·대공·전자전·드론팀은 점령하지 못하고, 소총분대는 점령한다', () => {
  const T = loadGame(); const UT = T.UT;
  for (const t of ['sniper', 'mortar', 'aa', 'ew', 'dteam']) if (UT[t]) assert.ok(!UT[t].cap, t);
  for (const t of ['rifle', 'eng', 'mg', 'at', 'tank', 'ifv']) assert.ok(UT[t].cap > 0, t);
});

test('M0-4: AI 저격수는 적 보병이 4칸 안에 오면 연막을 치고 반대쪽으로 빠진다', () => {
  const T = loadGame(); const G = flat(T, ['ai', 'ai', 'none', 'none']); seedRandom(T, 4);
  const s = unit(T, 0, 'sniper', 10.5, 10.5), e = unit(T, 1, 'rifle', 13.5, 10.5);
  g(T, 'snpAI')(0);
  assert.ok(s.path && s.path.length, '이동');
  const end = s.path[s.path.length - 1]; assert.ok(end[0] < s.x, `적 반대쪽(서쪽)으로 ${end}`);
  let smoke = 0; for (let r = 8; r <= 13; r++) for (let c = 9; c <= 14; c++) smoke += G.map[r][c].smoke || 0;
  assert.ok(smoke > 0, '연막');
});

test('M0-5: 막혀 선 차는 경유점이 둘이어도 짧은 뒤쪽 길이면 차를 돌리지 않고 후진한다', () => {
  const T = loadGame(); const G = flat(T);
  const v = unit(T, 0, 'hmv', 10.5, 10.5); v.hd = 0; v.face = 0;
  v.path = [[9.6, 10.6], [8.4, 10.9]]; v._blk = .5;
  T.rtTick(.1); T.rtTick(.1); T.rtTick(.1);
  assert.ok(v.vs < 0, `후진 속도 ${v.vs}`);
  assert.ok(Math.abs(((v.hd % 360) + 360) % 360) < 30 || Math.abs(((v.hd % 360) + 360) % 360 - 360) < 30, `차머리 그대로 ${v.hd}`);
});

test('M0-1: 구역은 세력이 아는 전선 기준으로 전방·완충·후방을 나눈다(G.zone은 저장되지 않음)', () => {
  const T = loadGame(); seedRandom(T, 5);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 'm', seed: 11, fog: true, speed: 0 });
  const G = T.G; for (let i = 0; i < 60; i++) T.rtTick(.1);
  const at = g(T, 'zoneAt'); const Z = g(T, 'zoneOf')(0); assert.ok(Z && Z.z.length);
  const n = { front: 0, buffer: 0, rear: 0 }; for (const v of Z.z) n[['front', 'buffer', 'rear'][v]]++;
  assert.ok(n.rear > 0 && n.front > 0, JSON.stringify(n));
  assert.ok(!Object.keys(G).includes('zone'), '비열거');
  // 자기 배치 가장자리(서쪽)는 후방
  assert.equal(at(0, 1.5, T.N / 2), 'rear');
  assert.ok(['front', 'buffer', 'rear'].includes(at(0, T.N / 2, T.N / 2)));
  assert.equal((G.errs || []).length, 0, (G.errs || []).join('\n'));
});

test('M0-1: 화면 전선은 안개 너머 실제 적을 쓰지 않는다(세력이 아는 영역)', () => {
  const T = loadGame(); const G = flat(T); G.fog = true;
  const a = unit(T, 0, 'rifle', 3.5, 10.5), b = unit(T, 1, 'rifle', 20.5, 10.5);
  const calc = g(T, 'frCalc'); const s0 = T.__get('seen'); T.__set('seen', (e, n, vs) => e.nat === n);
  G.mem = {}; const F = calc(0); T.__set('seen', s0);
  const i = 10 * T.N + 20; assert.notEqual(F.own[i], 1, '안 보이는 적 자리는 적 땅으로 칠하지 않음');
});

test('M0-7: 박격포 설명의 관측 지연이 실제로 쓰는 값(06e-polish가 바꾼 1.5초·5초)과 같다', () => {
  const T = loadGame(); const [fast, call] = T.__eval('[OBS.fast,OBS.call]');
  assert.deepEqual([fast, call], [1.5, 5]);
  assert.ok(T.UT.mortar.desc.includes(`본 적은 ${fast}초`) && T.UT.mortar.desc.includes(`무전 요청 ${call}초`), T.UT.mortar.desc);
});
