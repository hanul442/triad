// 묶음 K-1: 물리 기지(06ze-base) — 지휘소·탄약 보급소·포병 화력진지·헬기 전진기지
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const F = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(T, seed = 3, unlockAll = true) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed, fog: false });
  const G = T.G; G.nats[0].auto = false; G.nats[1].auto = false; G.nats[0].autoBuy = false; G.nats[1].autoBuy = false; G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1);   // 첫 틱에 출발지 ASP 배치
  if (unlockAll) {
    // 테스트용: 양측에 거점 확보 상태를 주고 전진 기지 3종(fbat/toc/farp)을 완공 상태로 배치
    G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 3 ? 0 : null; });
    for (const k of ['fbat', 'toc', 'farp']) {
      const sp = F(T, 'baseObjSpot')(0, k, F(T, 'baseOthers')(0, k)) || F(T, 'baseSpot')(0, k, F(T, 'baseOthers')(0, k));
      const f = F(T, 'baseMake')(0, k, sp, 1);
      G.base[0][k] = { id: f.id, n: 0, at: 0, needObj: 0, _last: { x: f.x, z: f.z } };
    }
  }
  G.units = []; T.bump();
  return G;
}
const fort = (T, n, k) => F(T, 'baseF')(n, k);
// 관측 드론은 표적 칸 위에 둔다(보급 트럭은 스스로 움직일 수 있다)
const mid = T => { const G = T.G, N = T.N; for (let d = 0; d < N; d++) for (const [r, c] of [[N / 2 + d, N / 2], [N / 2 - d, N / 2], [N / 2, N / 2 + d], [N / 2, N / 2 - d]]) { const x = G.map[Math.floor(r)] && G.map[Math.floor(r)][Math.floor(c)]; if (x && (x.t === 'road' || x.t === 'plaza')) return [Math.floor(c) + .5, Math.floor(r) + .5]; } };
const put = (T, n, ty, x, z) => { const u = T.mkUnit(n, ty, Math.floor(z), Math.floor(x)); u.x = x; u.z = z; u.path = []; return u; };

test('출발 지역엔 탄약 보급소만 먼저 서고, 거점 1·2·3곳 점령 시 평지붕 건물에 전진 기지가 해금된다', () => {
  const T = loadGame(); const G = setup(T, 3, false);
  for (const n of [0, 1]) {
    const a = fort(T, n, 'asp');
    assert.ok(a && a.prog === 1 && T.inZone(n, Math.floor(a.z), Math.floor(a.x)), '출발 지역 탄약 보급소');
    for (const k of ['fbat', 'toc', 'farp']) assert.equal(fort(T, n, k), null, '거점 점령 전 잠금');
  }
  // 거점 1곳 점령 -> fbat 해금
  G.map[G.objs[0].r][G.objs[0].c].owner = 0;
  T.rtTick(.2);
  const fb = fort(T, 0, 'fbat');
  assert.ok(fb, '거점 1곳 점령 후 포병진지 설치 시작');
  if (fb.inBldg) {
    const cell = G.map[Math.floor(fb.z)][Math.floor(fb.x)];
    assert.equal(cell.t, 'bldg');
    assert.ok(!F(T, 'gableRoof')(cell) && cell.ks !== 'ware' && !cell.lm, '평지붕 건물에만 설치');
  }
});

test('포병 화력진지가 없으면 포병 사격을 못 부르고, 다시 세워지면 된다. 포탄은 진지에서 날아간다', () => {
  const T = loadGame(); const G = setup(T);
  const p0 = mid(T); const e = put(T, 1, 'sup', ...p0); const eye = () => { const d = put(T, 0, 'drone', p0[0], p0[1]); d.hold = true; T.bump(); return d; }; eye(); T.bump();
  const r = Math.floor(e.z), c = Math.floor(e.x);
  G.nats[0].cp = 99; G.nats[0].supT = 0;
  const fb = fort(T, 0, 'fbat');
  assert.ok(T.canSupport(0, 'arty', r, c));
  G.shells = []; assert.ok(T.support(0, 'arty', r, c));
  assert.ok(G.shells.length > 0 && G.shells.every(s => Math.hypot(s.x0 - fb.x, s.z0 - fb.z) < .3), '진지에서 발사');
  // 부순다
  F(T, 'fortRemove')(fb, 'blast'); T.rtTick(.1);
  G.nats[0].supT = 0;
  assert.equal(T.canSupport(0, 'arty', r, c), false, '진지 없으면 못 부름');
  assert.match(T.SUP.arty.desc, /포병 화력진지/);
  for (let i = 0; i < 1200; i++) T.rtTick(.1);   // 60초 뒤 재건 시작 + 40초 짓기
  const nb = fort(T, 0, 'fbat'); assert.ok(nb && nb.prog >= 1, '다시 세움');
  assert.ok(Math.hypot(nb.x - fb.x, nb.z - fb.z) > .9, '다른 자리');
  G.nats[0].supT = 0; G.nats[0].cp = 99; eye();
  assert.ok(T.canSupport(0, 'arty', r, c));
});

test('포병 화력진지는 1분 반에 세 번 쏘면 진지를 옮긴다(그동안 못 부름)', () => {
  const T = loadGame(); const G = setup(T);
  const p0 = mid(T); const e = put(T, 1, 'sup', ...p0); const eye = () => { const d = put(T, 0, 'drone', p0[0], p0[1]); d.hold = true; T.bump(); return d; }; eye(); T.bump(); const r = Math.floor(e.z), c = Math.floor(e.x);
  const fb = fort(T, 0, 'fbat'); const x0 = fb.x, z0 = fb.z;
  for (let i = 0; i < 3; i++) { G.nats[0].cp = 99; G.nats[0].supT = 0; assert.ok(T.support(0, 'arty', r, c)); }
  assert.ok(fb.mv > G.time, '진지 변환 중');
  G.nats[0].supT = 0; assert.equal(T.canSupport(0, 'arty', r, c), false);
  for (let i = 0; i < 320; i++) T.rtTick(.1);
  assert.ok(Math.hypot(fb.x - x0, fb.z - z0) > 1, '옮김');
  G.nats[0].supT = 0; G.nats[0].cp = 99; eye(); assert.ok(T.canSupport(0, 'arty', r, c));
});

test('탄약 보급소가 부서지면 유폭하고, 출발 지역 탄약 보충이 멈춘다', () => {
  const T = loadGame(); const G = setup(T);
  const a = fort(T, 0, 'asp');
  const u = put(T, 0, 'rifle', a.x, a.z); u.am = 5;
  const v = put(T, 0, 'rifle', a.x + .3, a.z); v.am = 5;
  for (let i = 0; i < 20; i++) T.rtTick(.1);
  assert.ok(v.am > 5, '살아 있으면 찬다');
  F(T, 'fortRemove')(a, 'blast'); T.rtTick(.1);
  assert.ok((G.cook || []).length >= 3, '연쇄 유폭 예약');
  const w = put(T, 0, 'mg', a.x + .1, a.z + 2.5 > T.N ? a.z - 2.5 : a.z); w.am = 5;
  const z = put(T, 0, 'rifle', 0.5, 0.5 + Math.floor(T.N / 2)); if (!T.inZone(0, z.r, z.c)) { z.x = a.x; z.z = a.z; }
  z.am = 5; for (let i = 0; i < 30; i++) T.rtTick(.1);
  assert.ok(z.am <= 5.0001, '보충 멈춤');
});

test('헬기 전진기지가 없으면 헬기를 못 부르고, 전투기는 2대가 출격하면 90초 재무장', () => {
  const T = loadGame(); const G = setup(T);
  const p0 = mid(T); const e = put(T, 1, 'sup', ...p0); const eye = () => { const d = put(T, 0, 'drone', p0[0], p0[1]); d.hold = true; T.bump(); return d; }; eye(); T.bump(); const r = Math.floor(e.z), c = Math.floor(e.x);
  G.nats[0].cp = 99; G.nats[0].supT = 0;
  assert.ok(T.canSupport(0, 'gunship', r, c));
  F(T, 'fortRemove')(fort(T, 0, 'farp'), 'blast'); T.rtTick(.1);
  assert.equal(T.canSupport(0, 'gunship', r, c), false);
  for (let i = 0; i < 2; i++) { G.nats[0].supT = 0; G.nats[0].cp = 99; assert.ok(T.support(0, 'air', r, c), `출격 ${i + 1}`); }
  G.nats[0].supT = 0; assert.equal(T.canSupport(0, 'air', r, c), false, '2대 다 나감');
  // 기다리는 동안 상대가 스스로 들이는 부대는 치운다: 운에 따라 대공 차량이 들어와 전투기를 떨어뜨리면 '돌아옴'이 실패했다
  for (let i = 0; i < 910; i++) { T.rtTick(.1); if (i % 10 === 0) G.units = G.units.filter(u => u.nat === 0 || u === e); }
  G.nats[0].supT = 0; G.nats[0].cp = 99; eye(); assert.ok(T.canSupport(0, 'air', r, c), '돌아옴');
});

test('지휘소를 잃으면 화력 지원 재정비가 길어진다(대체 지휘소가 있으면 덜)', () => {
  const T = loadGame(); const G = setup(T);
  const p0 = mid(T); const e = put(T, 1, 'sup', ...p0); const eye = () => { const d = put(T, 0, 'drone', p0[0], p0[1]); d.hold = true; T.bump(); return d; }; eye(); T.bump(); const r = Math.floor(e.z), c = Math.floor(e.x);
  G.nats[0].cp = 99; G.nats[0].supT = 0; T.support(0, 'smoke', r, c);
  const base = G.nats[0].supT - G.time;
  F(T, 'fortRemove')(fort(T, 0, 'toc'), 'blast'); T.rtTick(.1);
  G.nats[0].supT = 0; T.support(0, 'smoke', r, c);
  assert.ok(Math.abs(G.nats[0].supT - G.time - base) < .01, '연막은 그대로');
  G.nats[0].supT = 0; T.support(0, 'arty', r, c);
  const slow = G.nats[0].supT - G.time;
  put(T, 0, 'rexton', 1.5, 1.5);
  G.nats[0].supT = 0; G.nats[0].cp = 99; for (let i = 0; i < 40; i++) T.rtTick(.1);
  eye(); G.nats[0].supT = 0; fort(T, 0, 'fbat').mv = 0; fort(T, 0, 'fbat')._sh = [];
  T.support(0, 'arty', r, c); const alt = G.nats[0].supT - G.time;
  assert.ok(slow > base * 1.7, `대체 없음 ${slow} vs ${base}`);
  assert.ok(alt < slow && alt > base * 1.2, `대체 지휘소 ${alt}`);
});

test('적 공병이 지키는 이 없는 시설에 붙으면 부순다. 곁에 우리 보병이 있으면 못 한다', () => {
  const T = loadGame(); const G = setup(T);
  const f = fort(T, 0, 'farp'); const g = put(T, 0, 'rifle', f.x, f.z + 1);
  const eng = put(T, 1, 'eng', f.x + .3, f.z);
  for (let i = 0; i < 30; i++) { eng.x = f.x + .3; eng.z = f.z; eng.path = []; T.rtTick(.1); }
  assert.equal(fort(T, 0, 'farp'), f, '지키면 버팀');
  T.G.units = T.G.units.filter(u => u !== g);
  for (let i = 0; i < 80 && fort(T, 0, 'farp'); i++) { if (T.G.units.includes(eng)) { eng.x = f.x + .3; eng.z = f.z; eng.path = []; } T.rtTick(.1); }
  assert.equal(fort(T, 0, 'farp'), null, '부서짐');
});

test('AI 대전 한 판이 오류 없이 돈다', () => {
  const T = loadGame(); seedRandom(T, 2);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 9, fog: true, speed: 0 });
  for (let i = 0; i < 3000 && !T.G.over; i++) T.rtTick(.1);
  assert.deepEqual(JSON.parse(JSON.stringify(T.G.errs.filter(e => /base|06ze/.test(e)))), []);
  assert.ok(T.G.base && Object.keys(T.G.base).length === 2);
});
