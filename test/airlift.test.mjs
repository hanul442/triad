// 의무후송 헬기·보급 헬기(06zu-airlift): 실제 기체, 착륙 지대 안전, 부상자 싣기, 헬기 보급점, 격추, AI 자동 호출
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, seedRandom } from './harness.mjs';

const E = (T, s) => T.__eval(s);
function setup(T, { base = false } = {}) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } G.wx = 'clear'; G.wxLock = true;
  T.G.units = []; T.G.props = []; T.G.covers = []; G.forts = [];
  for (let r = 0; r < T.N; r++) for (let c = 0; c < T.N; c++) { G.map[r][c] = { t: 'road', owner: null, obj: null, smoke: 0 }; }
  G.nats[1].ctrl = 'human'; G.objs = []; G.depot = null; G.ccp = null; if (!base) G.base = null; G.nats[0].cp = 99; G.nats[1].cp = 99; T.bump();
  return G;
}
const run = (T, s, f) => { for (let i = 0; i < s * 10; i++) { T.rtTick(0.1); if (f && f()) return true; } return false; };
const hurt = (T, u, k) => { E(T, 'menOf')(u); E(T, 'casLoad')(u, u._men); for (let i = 0; i < k; i++) { u.ws[i + 1].s = 'hw'; u.ws[i + 1].b = 999; } E(T, 'casSync')(u, null); };

test('의무후송 헬기: 부르면 실제 기체가 와서 내려앉고, 중상자를 싣고 후방 병원으로 간다', () => {
  const T = loadGame(); seedRandom(T, 4); const G = setup(T);
  const sq = T.mkUnit(0, 'rifle', 8, 18); sq.hold = true; hurt(T, sq, 3);
  assert.ok(T.canSupport(0, 'medevac', 8, 19), '부를 수 있음');
  assert.ok(T.support(0, 'medevac', 8, 19));
  const S = E(T, 'alS')(0, 'med'); assert.equal(S.st, 'out');
  assert.ok(!T.canSupport(0, 'medevac', 8, 19), '한 대뿐: 임무 중엔 못 부름');
  // 지도 밖에서 출동 준비 뒤 진입
  assert.ok(run(T, 30, () => G.units.some(u => u.type === 'medh')), '헬기가 지도에 나타남');
  const h = G.units.find(u => u.type === 'medh');
  assert.ok(run(T, 60, () => h.alh.ph === 'ground'), `착륙 ${h.alh.ph}`);
  assert.ok(run(T, 40, () => h.alh.ph === 'up' || h.alh.ph === 'xfer'), '이륙');
  assert.ok(h.alh.load.length >= 3, `실은 부상자 ${h.alh.load.length}`);
  assert.equal(sq.ws.filter(w => w.s === 'hw').length, 0, '분대에 남은 중상자 없음');
  assert.ok(run(T, 60, () => !G.units.includes(h)), '후방으로 빠짐');
  assert.ok((G.med || []).some(e => e.k === 'air'), '후방 병원 치료 대기열');
  assert.equal(S.st, 'turn');
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('의무후송 헬기: 착륙 지대에 적이 있으면 내려앉지 않고 기다리다 돌아간다', () => {
  const T = loadGame(); seedRandom(T, 5); const G = setup(T);
  const sq = T.mkUnit(0, 'rifle', 8, 18); sq.hold = true; hurt(T, sq, 2);
  const foe = T.mkUnit(1, 'rifle', 8, 21); foe.hold = true; foe.nocas = 1;
  assert.ok(T.support(0, 'medevac', 8, 18));
  let held = false, landed = false;
  run(T, 160, () => { const h = G.units.find(u => u.type === 'medh'); if (h && h.alh.ph === 'hold') held = true; if (h && h.alh.ph === 'ground') landed = true;
    foe.hp = 10; foe.x = 21.5; foe.z = 8.5; return held && !h && E(T, 'alS')(0, 'med').st !== 'out'; });
  assert.ok(held, '뒤에서 대기함');
  assert.ok(!landed, '내려앉지 않음');
  assert.match(G.log.join('|'), /착륙 지대가 식지 않아 돌아감/);
});

test('의무후송 헬기: 격추되면 실린 부상자도 죽고 교체 기체는 늦게 온다', () => {
  const T = loadGame(); seedRandom(T, 6); const G = setup(T);
  const sq = T.mkUnit(0, 'rifle', 8, 18); sq.hold = true; hurt(T, sq, 2);
  assert.ok(T.support(0, 'medevac', 8, 19));
  run(T, 90, () => { const h = G.units.find(u => u.type === 'medh'); return h && h.alh.load.length >= 2; });
  const h = G.units.find(u => u.type === 'medh'); assert.ok(h && h.alh.load.length >= 2);
  const kia0 = G.nats[0].cas.kia; T.__get('kill')(h, null);
  assert.equal(G.nats[0].cas.kia - kia0, 2, '실린 둘 사망');
  const S = E(T, 'alS')(0, 'med'); assert.equal(S.st, 'lost'); assert.ok(S.t - G.time > 150);
  assert.match(T.SUP.medevac.desc, /교체 기체/);
});

test('보급 헬기: 제자리 비행으로 짐을 내려놓고, 둘레 부대가 탄약·연료를 채운다', () => {
  const T = loadGame(); seedRandom(T, 7); const G = setup(T);
  const tk = T.mkUnit(0, 'tank', 9, 9); tk.hold = true; E(T, 'fuOf')(tk); tk.fu = 100; E(T, 'amOf')(tk); tk.am = 1;
  const rf = T.mkUnit(0, 'rifle', 9, 10); rf.hold = true; E(T, 'amOf')(rf); rf.am = 2;
  assert.ok(T.support(0, 'airdrop', 9, 9));
  let slung = false;
  assert.ok(run(T, 120, () => { const h = G.units.find(u => u.type === 'cargoh'); if (h && h.alh.ph === 'sling') slung = true; return (G.hcache || []).length > 0; }), '짐 내려놓음');
  assert.ok(slung, '제자리 비행으로 내려놓음');
  const o = G.hcache[0]; assert.ok(Math.hypot(o.x - 9.5, o.z - 9.5) < 3.5);
  // 짐 곁으로 옮겨 채운다
  tk.x = o.x + .5; tk.z = o.z; rf.x = o.x - .5; rf.z = o.z; T.bump();
  run(T, 25);
  assert.ok(tk.fu > 600, `연료 ${tk.fu}`); assert.ok(tk.am > 15, `전차 탄약 ${tk.am}`); assert.ok(rf.am > 30, `소총 탄약 ${rf.am}`);
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('보급 헬기 보급점: 적이 차지하면 노획, 포탄이 떨어지면 터진다', () => {
  const T = loadGame(); seedRandom(T, 8); const G = setup(T);
  G.hcache = [{ id: 'x', n: 0, x: 10.5, z: 10.5, ld: 10, fu: 3000, t: 0 }];
  const foe = T.mkUnit(1, 'rifle', 10, 10); foe.hold = true; foe.x = 10.6; foe.z = 10.5; T.bump();
  run(T, 1); assert.equal(G.hcache[0].n, 1, '노획');
  E(T, 'alCacheBlast')(10.5, 10.5, .6); assert.equal(G.hcache.length, 0, '터짐');
});

test('FARP가 있으면 넷째·다섯째 패드에서 뜬다', () => {
  const T = loadGame(); seedRandom(T, 9);
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 'm', seed: 3, fog: false, layout: 'forest' });
  const G = T.G; for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } G.wx = 'clear'; G.wxLock = true;
  T.rtTick(.1);
  for (const k of ['fbat', 'toc', 'farp']) { const sp = E(T, 'baseObjSpot')(0, k, E(T, 'baseOthers')(0, k)) || E(T, 'baseSpot')(0, k, E(T, 'baseOthers')(0, k)); const f = E(T, 'baseMake')(0, k, sp, 1); G.base[0][k] = { id: f.id, n: 0, at: 0, needObj: 0, _last: { x: f.x, z: f.z } }; }
  G.units = []; T.bump(); T.rtTick(.1); G.nats[0].cp = 99;
  const f = E(T, 'baseF')(0, 'farp'); const sl = E(T, 'farpSlots')(f);
  assert.equal(sl.length, 5, '패드 다섯');
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) assert.ok(Math.hypot(sl[i][0] - sl[j][0], sl[i][1] - sl[j][1]) > 1.2, '패드끼리 떨어짐');
  // 우리 땅 가까이의 부상자
  const own = G.units; const sq = T.mkUnit(0, 'rifle', Math.floor(f.z), Math.floor(f.x) + 6); sq.hold = true;
  const r = Math.floor(sq.z), c = Math.floor(sq.x);
  assert.ok(T.support(0, 'medevac', r, c), '부름');
  const h = G.units.find(u => u.type === 'medh'); assert.ok(h, '바로 패드에서 시동');
  assert.ok(Math.hypot(h.x - sl[3][0], h.z - sl[3][1]) < .1, '넷째 패드');
  assert.equal(h.alh.ph, 'spool');
  assert.equal((G.errs || []).length, 0, String(G.errs));
});

test('AI는 의료 시설에서 먼 곳에 중상자가 몰리면 의무후송 헬기를 부른다', () => {
  const T = loadGame(); seedRandom(T, 10); const G = setup(T);
  G.nats[0].ctrl = 'ai';
  const a = T.mkUnit(0, 'rifle', 14, 14), b = T.mkUnit(0, 'rifle', 14, 15); for (const u of [a, b]) { u.hold = true; hurt(T, u, 2); }
  const ccp = T.__get('ccpOf')(0); assert.ok(Math.hypot(ccp.x - 14.5, ccp.z - 14.5) > 8, '의료 시설에서 멂');
  E(T, 'alAI')(0);
  assert.equal(E(T, 'alS')(0, 'med').st, 'out', '자동 호출');
});
