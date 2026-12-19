// 묶음 K-2: 킬체인(06zf-kill) — 탐지 → 식별 → 지정 → 사격 → 피해 평가, 적 기지 시설 노리기
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, cfg = {}) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false, ...cfg });
  const G = T.G; G.nats[0].auto = false; G.nats[1].auto = false; G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1);   // 첫 틱에 출발 지역 탄약 보급소(ASP)
  // v8부터 포병 진지·지휘소·헬기장은 거점을 점령해야 해금(06ze objUnlock). 시험에선 두 세력 모두 해금해 완공 상태로 놓는다.
  for (const n of [0, 1]) {
    const own = G.objs.map(o => G.map[o.r][o.c].owner);
    G.objs.forEach(o => { G.map[o.r][o.c].owner = n; });
    for (const k of ['fbat', 'toc', 'farp']) {
      const sp = F(T, 'baseObjSpot')(n, k, F(T, 'baseOthers')(n, k)) || F(T, 'baseSpot')(n, k, F(T, 'baseOthers')(n, k));
      const f = F(T, 'baseMake')(n, k, sp, 1);
      G.base[n][k] = { id: f.id, n: 0, at: 0, needObj: 0 };
    }
    G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = own[i]; });
  }
  G.units = []; G.kc = {}; T.bump();
  return G;
}
const fort = (T, n, k) => F(T, 'baseF')(n, k);
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.path = []; u.hold = true; return u; };
const kcT = (T, n, f) => T.G.kc && T.G.kc[n] && T.G.kc[n].list.get('f' + f.id);
function tick(T, sec) { for (let i = 0; i < sec * 10; i++) { T.rtTick(.1); } }
// 적 시설에서 d칸 떨어진, 지도 안쪽 방향 자리
function near(T, f, d) { const N = T.N; const vx = N / 2 - f.x, vz = N / 2 - f.z, L = Math.hypot(vx, vz) || 1; return [f.x + vx / L * d, f.z + vz / L * d]; }

test('드론이 가까이 보면 적 시설을 식별하고, 멀리서는 모르고, 무엇으로 봤는지 남긴다', () => {
  const T = loadGame(); const G = setup(T);
  const toc = fort(T, 1, 'toc');
  put(T, 0, 'rifle', ...near(T, toc, 15)); T.bump(); tick(T, 1);
  assert.equal(kcT(T, 0, toc), undefined, '시야(14칸) 밖 소총분대는 모른다(시설은 이제 옥상이 아니라 땅 위라 12칸 직선 길에선 보일 수 있다)');
  // 시설이 건물 그늘(마당)에 숨어 있으니 드론은 거의 머리 위(1칸)까지 와야 본다
  put(T, 0, 'drone', ...near(T, toc, 1)); T.bump(); tick(T, 1);
  const K = kcT(T, 0, toc); assert.ok(K, '표적 목록에 오름'); assert.equal(K.lv, 3); assert.equal(K.src, 'drone'); assert.equal(K.ty, 'toc'); assert.equal(K.ph, 'nom');
});

test('전자전팀은 적 지휘소 전파 방향을 잡아 탐지(1단계, 오차 있음)만 한다', () => {
  const T = loadGame(); const G = setup(T);
  const toc = fort(T, 1, 'toc');
  const ew = put(T, 0, 'ew', ...near(T, toc, 11)); T.bump(); tick(T, 1);
  const K = kcT(T, 0, toc); assert.ok(K, 'DF 탐지'); assert.equal(K.lv, 1); assert.equal(K.src, 'ew');
  assert.ok(Math.hypot(K.x - toc.x, K.z - toc.z) > .5, '좌표 오차');
  assert.equal(F(T, 'kcAt')(0, Math.floor(K.z), Math.floor(K.x)), null, '식별 전에는 칠 수 없음');
  void ew;
});

test('적 포병 진지가 쏜 포탄이 우리 곁에 떨어지면 대포병 레이더가 진지를 식별한다', () => {
  const T = loadGame(); const G = setup(T);
  const fb = fort(T, 1, 'fbat');
  const me = put(T, 0, 'rifle', T.N / 2 + .5, T.N / 2 + .5); put(T, 1, 'drone', me.x, me.z); T.bump();
  G.nats[1].cp = 99; G.nats[1].supT = 0;
  assert.ok(T.support(1, 'arty', me.r, me.c));
  tick(T, 2); assert.equal(kcT(T, 0, fb), undefined, '레이더 처리 시간');
  tick(T, 4);
  const K = kcT(T, 0, fb); assert.ok(K, '대포병 레이더 탐지'); assert.equal(K.lv, 3); assert.equal(K.src, 'cbr');
  assert.ok(Math.hypot(K.x - fb.x, K.z - fb.z) < 1.3);
});

test('식별한 시설은 안 보여도 알고 있는 좌표로 화력 지원을 부를 수 있다', () => {
  const T = loadGame(); const G = setup(T);
  const asp = fort(T, 1, 'asp'); const r = Math.floor(asp.z), c = Math.floor(asp.x);
  put(T, 0, 'rifle', T.N / 2 + .5, T.N / 2 + .5); T.bump();
  G.nats[0].cp = 99; G.nats[0].supT = 0;
  assert.equal(T.canSupport(0, 'arty', r, c), false, '모르는 시설');
  const d = put(T, 0, 'drone', ...near(T, asp, 3)); T.bump(); tick(T, 1);
  assert.equal(kcT(T, 0, asp).lv, 3);
  T.G.units = T.G.units.filter(u => u !== d); T.bump(); tick(T, .5);
  assert.equal(F(T, 'visSet')(0).has(F(T, 'key')(r, c)), false, '지금은 안 보임');
  G.nats[0].supT = 0;
  assert.equal(T.canSupport(0, 'arty', r, c), true, '알고 있는 좌표');
  assert.equal(T.canSupport(0, 'heli', r, c), false, '헬기 투입은 해당 없음');
  assert.equal(F(T, 'visSet')(0).has(F(T, 'key')(r, c)), false, '시야는 그대로');
});

test('AI(부관)는 식별한 적 기지 시설을 지휘점수 화력으로 치고, 탄착 뒤 관측자가 있으면 피해를 평가한다', () => {
  const T = loadGame(); const G = setup(T);
  const fb = fort(T, 1, 'fbat');
  const d = put(T, 0, 'drone', ...near(T, fb, 1)); T.bump(); tick(T, 1);   // 포병 진지가 옥상(거점 곁 평지붕)에 서므로, 맞아 무너진 뒤 잔해는 곁 건물에 가린다 → 바로 위에서 본다
  const K = kcT(T, 0, fb); assert.equal(K.lv, 3);
  G.nats[0].auto = true; G.nats[0].cp = 99; G.nats[0].supT = 0;
  assert.ok(F(T, 'kcSupport')(0), '사격 요청');
  assert.equal(K.ph, 'fire'); assert.equal(K.shots, 1); assert.ok(['air', 'arty', 'cruise', 'tbm'].includes(K.fire.kind));
  // 시설을 부수고(맞았다고 치고) 평가 시간을 넘긴다
  F(T, 'fortRemove')(fb, 'blast'); G.nats[0].auto = false;
  tick(T, 16);
  assert.equal(kcT(T, 0, fb), undefined, '파괴 확인 뒤 목록에서 지움');
  assert.ok(G.kc[0].st.kill >= 1);
  void d;
});

test('관측자가 없으면 평가 불가 → 드론을 보내 확인한다', () => {
  const T = loadGame(); const G = setup(T);
  const toc = fort(T, 1, 'toc');
  const d = put(T, 0, 'drone', ...near(T, toc, 3)); T.bump(); tick(T, 1);
  const K = kcT(T, 0, toc);
  // 드론을 멀리 보낸 뒤 사격했다고 친다
  const far = [T.N / 2 + .5, T.N / 2 + .5]; d.x = far[0]; d.z = far[1]; d.r = Math.floor(d.z); d.c = Math.floor(d.x); d.hold = false; T.bump();
  F(T, 'kcFired')(0, G.kc[0], K, 'sup', 'arty'); K.fire.due = G.time;
  tick(T, 1);
  assert.equal(K.ph, 'bda'); assert.equal(K.res, '?');
  tick(T, 2.5);
  assert.ok(d._kcT && d._kcT.why === 'bda' && d.path.length, '쉬는 드론이 확인하러 간다');
});

test('쉬고 있는 곡사 화기는 사거리 안 식별된 시설을 스스로 쏜다(지휘점수 없이)', () => {
  const T = loadGame(); const G = setup(T);
  const toc = fort(T, 1, 'toc');
  const dr = put(T, 0, 'drone', ...near(T, toc, 1)); T.bump(); tick(T, 1);   // 건물 그늘의 시설은 머리 위에서 식별한 뒤
  [dr.x, dr.z] = near(T, toc, 3); dr.r = Math.floor(dr.z); dr.c = Math.floor(dr.x);    // 아군 위험거리 밖으로 물러난다
  G.forts = G.forts.filter(f => !(f.nat === 1 && f.base && f !== toc)); G.units = G.units.filter(u => u.nat === 0); G.fortV++; T.bump();   // 그사이 나온 적 부대·다른 적 시설을 쏘는 경우를 빼고 지휘소만 본다
  const mv = put(T, 0, 'mortv', ...near(T, toc, 9)); mv.hold = false; mv.cd = 0; T.bump();
  const cp = G.nats[0].cp; const L0 = (G.shells || []).length;
  tick(T, 2.2);
  assert.equal(G.nats[0].cp >= cp, true, '지휘점수 안 씀');
  assert.equal(kcT(T, 0, toc).ph, 'fire');
  // 포탑을 돌리고 포신을 올린 뒤에 나간다(06zt-lay)
  for (let i = 0; i < 250 && !(G.shells || []).some(s => s.src === mv.id); i++) T.rtTick(.1);
  assert.ok((G.shells || []).length > L0, '포탄 발사');
  assert.ok(G.shells.some(s => s.src === mv.id && Math.hypot(s.x1 - toc.x, s.z1 - toc.z) < 2.5));
});

test('안개 속 적 기지 시설은 알 때만 보이고, 지휘소 무인기가 적 출발 지역을 정찰한다', () => {
  const T = loadGame(); const G = setup(T, { fog: true });
  const toc = fort(T, 1, 'toc'); const knows = F(T, 'kcvKnows');
  put(T, 0, 'rifle', T.N / 2 + .5, T.N / 2 + .5); T.bump(); tick(T, .5);
  assert.equal(knows(0, toc), false);
  G.nats[0].auto = true; G.time = 200;
  tick(T, 1);
  const uav = G.units.find(u => u.nat === 0 && u.kcUav);
  assert.ok(uav, '무인기 출격');
  const to = uav.kcUav.to; assert.ok(T.inZone(1, Math.floor(to.z), Math.floor(to.x)) || Math.hypot(to.x - toc.x, to.z - toc.z) < T.N, '적 쪽으로');
  // 시설 곁에서 보면 안다
  G.nats[0].auto = false; put(T, 0, 'drone', ...near(T, toc, 3)); T.bump(); tick(T, 1);
  assert.equal(knows(0, toc), true);
});

test('KC.off면 아무것도 하지 않는다', () => {
  const T = loadGame(); T.__eval('KC.off=1'); const G = setup(T);
  const toc = fort(T, 1, 'toc'); put(T, 0, 'drone', ...near(T, toc, 3)); T.bump(); tick(T, 1);
  assert.equal(kcT(T, 0, toc), undefined);
});
