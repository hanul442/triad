// 무전 갈아엎기(07zzi-vox7): 새 장비·절차 무전 문장, 지원 종류별 말, 9줄 후송 분류, 포격 무전이 실제 포탄 시각을 따르는지
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, seedRandom } from './harness.mjs';

const fn = (T, n) => T.__get(n) ?? T.__eval(n);
const bad = /undefined|NaN|null|\$\{|\[object/;
function setup() {
  const T = loadGame(); seedRandom(T, 3);
  fn(T, 'specStart')({ n: 2, size: 's', seed: 5 }); T.rtRun(6);
  const G = T.G; const u = G.units.find(x => x.nat === 0 && x.type === 'rifle'), e = G.units.find(x => x.nat === 1);
  return { T, G, u, e, line: fn(T, 'voxLine') };
}

test('새 교신 27종: 모두 한국어 문장이 나오고 말하는 쪽이 맞다', () => {
  const { T, u, e, line } = setup();
  const tank = T.mkUnit(0, 'tank', 3, 3), mh = T.mkUnit(0, 'medh', 4, 4); mh.mh = { k: 'med', ph: 'go', load: [] };
  const F = { k: 'fort', ty: 'toc', x: 10, z: 12, lv: 3 };
  const C = {
    mhGo: [{ nat: 0, k: 'med', x: 10, z: 10, pad: 1, hc: '메디온 1호기' }, '메디온 1호기'], mhHot: [{ u: mh }, '메디온 1호기'], mhLz: [{ u: mh }], mhLand: [{ u: mh }], mhUp: [{ u: mh, cnt: 2 }],
    mhDel: [{ u: mh, cnt: 2 }], mhAbort: [{ u: mh, why: '피격 — 임무 버리고 이탈', load: 1 }], chDrop: [{ u: mh }],
    telSet: [{ nat: 0, tc: '현무 1', kind: 'tbm', sec: 14 }, '현무 1'], telFire: [{ nat: 0, tc: '현무 1', kind: 'cruise', sec: 9 }, '현무 1'], telAll: [{ nat: 0, kind: 'tbm', sec: 9, x: 5, z: 5 }, '백호 6'],
    telRl: [{ nat: 0, tc: '현무 1' }], lay: [{ nat: 0, sec: 8 }, '강철비'], scoot: [{ nat: 0 }, '강철비'],
    kcDet: [{ nat: 0, T: { ...F, lv: 1 }, src: 'ew', who: '전자전 1조' }, '전자전 1조'], kcId: [{ nat: 0, T: F, src: 'cbr', who: '대포병 레이더' }, '대포병 레이더'], kcBda: [{ nat: 0, T: F, res: 'kill', who: '드론 1조' }],
    baseLost: [{ nat: 0, k: 'asp' }, '백호 6'], collapse: [{ u, x: u.x, z: u.z, own: 1, foe: 0 }, '백호 1-1'], uas: [{ u, d: { ...e, type: 'fpv' } }], fuel: [{ u: tank, pc: 15 }, '전차 1호차'],
    hlift: [{ nat: 0, u, obj: '시청' }, '백호 6'], hland: [{ u, obj: '시청' }], avlb: [{ u: tank, gap: 1 }], mclv: [{ u: tank }], mclvOk: [{ u: tank, x: 5, z: 5 }],
    plt: [{ u, nat: 0, s: '전투력 적(45%) — 공격 한계점, 현 위치 방어 전환', pw: '백호 1', pct: '45%' }, '백호 1'],
  };
  assert.equal(Object.keys(C).length, 27);
  for (const [k, [o, who]] of Object.entries(C)) for (let i = 0; i < 6; i++) {
    const r = line(k, o); assert.ok(r, k);
    assert.ok(/[가-힣]/.test(r.txt) && !/[A-Za-z]{3,}/.test(r.txt) && !bad.test(r.txt + r.who), `${k}: ${r.txt}`);
    if (who) assert.equal(r.who, who, k);
  }
  assert.match(line('baseLost', { nat: 0, k: 'toc' }).txt, /지휘소/);
  assert.match(line('kcBda', { nat: 0, T: F, res: 'moved', who: 'x' }).txt, /옮겨|이탈|비었다/);
});

test('지원 종류마다 다른 말: 의무후송·보급·조명탄은 "몸 낮춰라"가 아니다', () => {
  const { line } = setup();
  for (let i = 0; i < 8; i++) {
    assert.match(line('air', { nat: 0, kind: 'medevac', x: 5, z: 5 }).txt, /^메디온/);
    assert.match(line('air', { nat: 0, kind: 'airdrop', x: 5, z: 5 }).txt, /^보급헬기/);
    assert.match(line('air', { nat: 0, kind: 'flare', x: 5, z: 5 }).txt, /조명/);
    for (const k of ['medevac', 'airdrop', 'flare']) assert.ok(!/몸 낮춰/.test(line('air', { nat: 0, kind: k, x: 5, z: 5 }).txt));
  }
});

test('9줄 의무후송 요청에 후송 분류, 헬기가 나가 있으면 본부 답이 헬기', () => {
  const { T, u, line } = setup();
  for (let i = 0; i < 6; i++) assert.match(line('medevac', { u, hw: 2 }).txt, /3번, 긴급 \d명/);
  fn(T, 'alS')(0, 'med').st = 'out';
  for (let i = 0; i < 6; i++) assert.match(line('medack', { u, nat: 0 }).txt, /메디온|의무후송 헬기/);
});

test('나라 말 세력은 새 교신을 건너뛴다, 드론은 적 상황 보고로 또 부르지 않는다', () => {
  const { T, u, e, line } = setup();
  T.__set('voxLang', () => 'en');
  assert.equal(line('telSet', { nat: 0, tc: '현무 1', kind: 'tbm', sec: 14 }), null);
  T.__set('voxLang', () => 'ko');
  const d = T.mkUnit(1, 'drone', 5, 5);
  assert.equal(line('spot', { u, e: d }), null);
});

function gearGame(T) {
  T.newGame({ slots: ['human', 'human', 'none', 'none'], size: 's', seed: 3, fog: false });
  const G = T.G; for (const n of [0, 1]) { G.nats[n].auto = false; G.nats[n].autoBuy = false; } G.wx = 'clear'; G.wxLock = true; seedRandom(T, 7);
  T.rtTick(.1);
  G.objs.forEach((o, i) => { G.map[o.r][o.c].owner = i < 3 ? 0 : null; });
  for (const k of ['fbat', 'toc', 'farp']) {
    const sp = fn(T, 'baseObjSpot')(0, k, fn(T, 'baseOthers')(0, k)) || fn(T, 'baseSpot')(0, k, fn(T, 'baseOthers')(0, k));
    const f = fn(T, 'baseMake')(0, k, sp, 1); G.base[0][k] = { id: f.id, n: 0, at: 0, needObj: 0, _last: { x: f.x, z: f.z } };
  }
  G.units = []; T.bump();
  // 무전이 켜진 화면처럼: 문서가 있고 내 세력 무전이 들린다. 교신은 모아 둔다
  T.__eval('globalThis.document={getElementById:()=>null}');
  T.__set('voxHears', () => true); T.__set('voxGap', () => true);
  const said = []; const line = fn(T, 'voxLine');
  T.__set('voxEv', (k, o) => { const it = line(k, o); if (it) said.push({ k, t: G.time, ...it }); return it; });
  const d = T.mkUnit(0, 'drone', Math.floor(T.N / 2), Math.floor(T.N / 2)); d.hold = true; T.bump();
  G.nats[0].cp = 999; G.nats[0].supT = 0;
  return { G, said };
}
const ticks = (T, s) => { for (let i = 0; i < s * 10; i++) T.rtTick(.1); };

test('포격 무전은 실제 포탄 시각을 따른다: 발사는 첫 포탄 때, 사격 종료는 마지막 탄착 뒤', () => {
  const T = loadGame(); const { G } = gearGame(T); const VOX = T.__eval('VOX'); VOX.tm.length = 0;
  const r = Math.floor(T.N / 2), c = Math.floor(T.N / 2);
  assert.ok(T.support(0, 'arty', r, c));
  const S = (G.shells || []).filter(s => s.n === 0); assert.ok(S.length);
  const t0 = Math.min(...S.map(s => s.t0)), end = Math.max(...S.map(s => s.t0 + s.T));
  const shot = VOX.tm.find(x => x.k === 'shot'), eom = VOX.tm.find(x => x.k === 'eom'), sp = VOX.tm.find(x => x.k === 'splash');
  assert.ok(shot && eom && sp, VOX.tm.map(x => x.k).join(','));
  assert.ok(Math.abs(shot.at - Math.max(G.time + 1.4, t0)) < .01, `발사 ${shot.at} 첫 포탄 ${t0}`);
  assert.ok(eom.at >= end, '사격 종료는 마지막 탄착 뒤');
  assert.equal(VOX.tm.filter(x => x.k === 'shot').length, 1, '옛 고정 시각 발사는 지운다');
});

test('미사일: 본부가 발사 차량에 임무를 주고, 발사 차량이 세움·발사를 보고한다', () => {
  const T = loadGame(); const { G, said } = gearGame(T);
  const r = Math.floor(T.N / 2), c = Math.floor(T.N / 2);
  assert.ok(T.support(0, 'tbm', r, c));
  const a = said.find(x => x.k === 'air'); assert.ok(a, '사격 임무'); assert.match(a.txt, /^현무 1/);
  ticks(T, 90);
  const ks = said.map(x => x.k);
  assert.ok(ks.includes('telSet'), ks.join(',')); assert.ok(ks.includes('telFire'), ks.join(','));
  assert.ok(ks.indexOf('telSet') < ks.indexOf('telFire'));
  assert.equal(said.find(x => x.k === 'telFire').who, '현무 1');
});

test('녹음 조각이 새 교신을 거의 다 덮는다(vox/index.json)', () => {
  const idx = JSON.parse(readFileSync(new URL('../vox/index.json', import.meta.url), 'utf8'));
  const { T, u, e, line } = setup();
  const say = fn(T, 'voxSayKo'), plan = fn(T, 'vox4Plan'), who = fn(T, 'vox4Who');
  const sets = {}; for (const [v, ss] of Object.entries(idx.voices)) for (const [s, ids] of Object.entries(ss)) sets[v + s] = new Set(ids.map(i => idx.keys[i]));
  const tank = T.mkUnit(0, 'tank', 3, 3), mh = T.mkUnit(0, 'medh', 4, 4); mh.mh = { k: 'med', ph: 'go', load: [] };
  const F = { k: 'fort', ty: 'fbat', x: 10, z: 12, lv: 3 }, ob = T.G.objs[0].name;
  const cases = [['mhGo', { nat: 0, k: 'med', x: 10, z: 10, pad: 1, hc: '메디온 1호기' }], ['mhHot', { u: mh }], ['mhLand', { u: mh }], ['mhUp', { u: mh, cnt: 2 }], ['mhAbort', { u: mh, why: '피격', load: 1 }],
    ['telSet', { nat: 0, tc: '현무 1', kind: 'tbm', sec: 14 }], ['telFire', { nat: 0, tc: '현무 1', kind: 'cruise', sec: 9 }], ['telAll', { nat: 0, kind: 'tbm', sec: 9, x: 5, z: 5 }], ['lay', { nat: 0, sec: 8 }],
    ['kcId', { nat: 0, T: F, src: 'cbr', who: '대포병 레이더' }], ['kcBda', { nat: 0, T: F, res: 'dmg', who: '드론 1조' }], ['baseLost', { nat: 0, k: 'toc' }], ['collapse', { u, x: u.x, z: u.z, own: 1 }],
    ['uas', { u, d: { ...e, type: 'drone' } }], ['fuel', { u: tank, pc: 15 }], ['hlift', { nat: 0, u, obj: ob }], ['avlb', { u: tank, gap: 1 }], ['mclvOk', { u: tank, x: 5, z: 5 }],
    ['plt', { u, nat: 0, s: '전투력 흑(20%) — 전투 불능', pw: '백호 1', pct: '20%' }], ['air', { nat: 0, kind: 'medevac', x: 5, z: 5 }], ['medevac', { u, hw: 2 }]];
  let ok = 0, all = 0; const miss = [];
  for (let r = 0; r < 15; r++) for (const [k, o] of cases) {
    const it = line(k, o); assert.ok(it, k); it.k = k; const v = who(it); const A = sets[v + 'c'];
    all++; if (plan(say(it.txt), x => A.has(x))) ok++; else miss.push(it.txt);
  }
  assert.ok(ok / all >= .9, `덮는 비율 ${(ok / all * 100).toFixed(0)}% 예: ${miss.slice(0, 3).join(' / ')}`);
});
