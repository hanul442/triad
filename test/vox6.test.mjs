// 작전 무전(07z-vox6): 작전 개시 하달·복창, 이동 보고, 조립식 교전·후송·보급 보고, 연속 반복 막기, 무전 전용 난수
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, seedRandom } from './harness.mjs';

const fn = (T, n) => T.__get(n) ?? T.__eval(n);
function setup(seed = 5) {
  const T = loadGame(); seedRandom(T, 3);
  fn(T, 'specStart')({ n: 2, size: 's', seed });
  T.rtRun(6);
  const G = T.G;
  const u = G.units.find(x => x.nat === 0 && x.type === 'rifle'), e = G.units.find(x => x.nat === 1);
  return { T, G, u, e, line: fn(T, 'voxLine') };
}
const bad = /undefined|NaN|null|\$\{|\[object/;

test('작전 명령: 대대 5개 항 → 중대 복창 → 부대별 임무와 복창, 모두 한국어', () => {
  const { T, G, u, line } = setup();
  const d = { x: u.x + 8, z: u.z - 6 };
  const want = {
    opq: [{ nat: 0 }, /^백호 6(, | 나와라, )(여기는 )?독수리 6\. 작전 명령 하달/], opok: [{ nat: 0, u: null }, /^독수리 6, (여기는 )?백호 6\./],
    op1: [{ nat: 0 }, /(1항|첫째), 상황\. 적/], op2: [{ nat: 0 }, /(2항|둘째), 임무\. 백호 중대는 .+(을|를) (공격, )?확보한다/],
    op3: [{ nat: 0 }, /(3항|셋째), 실행\. 주공 .+공격개시선 \S+, 통제선 \S+, \S+\./], op4: [{ nat: 0 }, /전투근무지원\. 탄약 보급소 /], op5: [{ nat: 0 }, /암구호 \S+, 답 \S+\./],
    oprb: [{ nat: 0 }, /복창\. 목표 .+공격개시선/], opco: [{ nat: 0 }, /^전 (소대|부대), 여기는 백호 6\./],
    task: [{ nat: 0, u, d }, /^백호 1-1(, | 나와라, )(여기는 )?백호 6\. .*(\d+미터|방위각 \d{3})/], taskrb: [{ u, d }, /^백호 6, (여기는 )?백호 1-1\. 복창, /],
    ready: [{ u }, /준비 완료|이상 무/], opgo: [{ nat: 0 }, /^전 (소대|부대), 여기는 백호 6\./], ld: [{ u }, /\S+ (통과|넘었다)/], pl: [{ u, d, i: 0 }, /통제선 \S+ 통과|\S+ 도착, 계속 간다/],
  };
  const who = { opq: '독수리 6', op1: '독수리 6', op5: '독수리 6', opok: '백호 6', oprb: '백호 6', opco: '백호 6', task: '백호 6', taskrb: '백호 1-1', ld: '백호 1-1' };
  for (const [k, [o, re]] of Object.entries(want)) for (let i = 0; i < 12; i++) {
    const r = line(k, o);
    assert.ok(r, k); assert.ok(/[가-힣]/.test(r.txt) && !/[A-Za-z]{3,}/.test(r.txt), `${k}: ${r.txt}`);
    assert.ok(!bad.test(r.txt + r.who), `${k}: ${r.txt}`);
    assert.match(r.txt, re, k);
    if (who[k]) assert.equal(r.who, who[k], k);
  }
  // 공격개시선·통제선 이름은 한 판 동안 같다
  const ld = line('op3', { nat: 0 }).txt.match(/공격개시선 (\S+),/)[1];
  assert.match(line('ld', { u }).txt, new RegExp(ld));
  assert.match(line('opco', { nat: 0 }).txt, new RegExp(`공격개시선 ${ld}`));
});

test('작전 하달 순서: 길게 듣는 세력은 5개 항과 부대별 임무, 나머지는 짧게', () => {
  const { T, G } = setup();
  const plan = fn(T, 'v6Plan'), op = fn(T, 'v6Op'), leads = fn(T, 'v6Leads');
  plan(0, true); plan(1, false);
  const ks = JSON.parse(JSON.stringify(op(0).seq.map(s => s[0])));
  assert.deepEqual(ks, ['opq', 'opok', 'op1', 'op2', 'op3', 'op4', 'op5', 'oprb', 'opco', '@leads', 'opgo']);
  assert.deepEqual(JSON.parse(JSON.stringify(op(1).seq.map(s => s[0]))), ['opco', 'opgo']);
  const L = JSON.parse(JSON.stringify(leads(0).map(u => [u.nat, u.type])));
  assert.ok(L.length >= 1 && L.length <= 4, JSON.stringify(L));
  assert.ok(L.every(([n]) => n === 0));
});

test('있던 교신도 상황 값을 끼워 조립한다: 방위·거리·층수·규모·탄 종류', () => {
  const { T, G, u, e, line } = setup();
  const tank = T.mkUnit(1, 'tank', 3, 3);
  const up = T.mkUnit(1, 'rifle', 4, 4); up.fl = 2;
  let fl = false, sz = false;
  for (let i = 0; i < 30; i++) {
    const c = line('contact', { u, e: up, f0: 0 }).txt;
    if (/3층/.test(c)) fl = true; if (/분대 규모|개 분대|소대 규모/.test(c)) sz = true;
    assert.match(c, /미터|좌표 \d{4}/);
  }
  assert.ok(fl, '건물 위층 적은 층수를 말한다'); assert.ok(sz, '보병은 규모로');
  // 이동 명령은 방위·거리, 복창은 목적지를 되풀이
  u._v6o = { x: u.x + 6, z: u.z + 6, kind: 'move' };
  for (let i = 0; i < 10; i++) {
    assert.match(line('order', { u, kind: 'move', x: u.x + 6, z: u.z + 6 }).txt, /(남동쪽 \d+미터|방위각 \d{3})/);
    assert.match(line('ack', { u, kind: 'move' }).txt, /(까지 \S+쪽 이동|방향 \d+미터|(으로|로) 간다)/);
  }
  const mg = T.mkUnit(0, 'mg', 5, 5);
  let am = false; for (let i = 0; i < 20; i++) if (/기관총탄/.test(line('ammo', { u: mg }).txt)) am = true;
  assert.ok(am, '기관총 조는 기관총탄');
  for (const k of ['cas', 'kill', 'inpos', 'spot']) for (let i = 0; i < 10; i++) {
    const r = line(k, k === 'cas' ? { u, hw: 1, kia: 1 } : k === 'kill' || k === 'spot' ? { u, e: tank } : { u });
    assert.ok(r && !bad.test(r.txt), `${k}: ${r && r.txt}`);
  }
});

test('같은 문장이 연달아 나오지 않는다', () => {
  const { T, u, e, line } = setup();
  for (const [k, o] of [['contact', { u, e, f0: 0 }], ['inpos', { u }], ['opco', { nat: 0 }], ['kill', { u, e }]]) {
    let prev = null, rep = 0; const S = new Set();
    for (let i = 0; i < 40; i++) { const t = line(k, o).txt; if (t === prev) rep++; prev = t; S.add(t); }
    assert.equal(rep, 0, `${k} 연달아 같은 문장`);
    assert.ok(S.size >= 4, `${k} 문장 ${S.size}가지`);
  }
});

test('문장 고르기는 무전 전용 난수: 전투 쪽 난수를 쓰지 않는다', () => {
  const { T, u, e, line } = setup();
  const M = T.__get('Math'); const r0 = M.random; let n = 0; M.random = () => { n++; return r0(); };
  for (let i = 0; i < 30; i++) for (const [k, o] of [['contact', { u, e }], ['opq', { nat: 0 }], ['task', { nat: 0, u, d: { x: 5, z: 5 } }], ['inpos', { u }], ['ld', { u }]]) line(k, o);
  M.random = r0;
  assert.equal(n, 0, `Math.random ${n}번`);
});

test('나라 말 무전 세력은 새 교신을 건너뛴다(한국어가 끼어들지 않는다)', () => {
  const T = loadGame(); seedRandom(T, 9);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 2, armies: ['us', 'std', 'std', 'std'] });
  const G = T.G, line = fn(T, 'voxLine');
  const u = G.units.find(x => x.nat === 0 && x.type === 'rifle') || T.mkUnit(0, 'rifle', 3, 3);
  assert.equal(line('opq', { nat: 0 }), null);
  assert.equal(line('ld', { u }), null);
  assert.ok(line('opq', { nat: 1 }));
  T.rtRun(20);
  assert.equal((G.errs || []).length, 0);
});

test('작전 무전도 녹음 조각으로 거의 다 읽는다(vox/index.json)', () => {
  const idx = JSON.parse(readFileSync(new URL('../vox/index.json', import.meta.url), 'utf8'));
  const { T, G, u, e, line } = setup(7);
  const say = fn(T, 'voxSayKo'), plan = fn(T, 'vox4Plan'), who = fn(T, 'vox4Who');
  const sets = {};
  for (const [v, ss] of Object.entries(idx.voices)) for (const [s, ids] of Object.entries(ss)) sets[v + s] = new Set(ids.map(i => idx.keys[i]));
  const d = { x: u.x + 9, z: u.z - 4 };
  const cases = [['opq', { nat: 0 }], ['opok', { nat: 0, u: null }], ['op1', { nat: 0 }], ['op2', { nat: 0 }], ['op3', { nat: 0 }], ['op4', { nat: 0 }], ['op5', { nat: 0 }], ['oprb', { nat: 0 }],
    ['opco', { nat: 0 }], ['task', { nat: 0, u, d }], ['taskrb', { u, d }], ['ready', { u }], ['opgo', { nat: 0 }], ['ld', { u }], ['pl', { u, d, i: 1 }], ['resup', { u }],
    ['contact', { u, e, f0: 0 }], ['inpos', { u }], ['cas', { u, hw: 1 }], ['kill', { u, e }]];
  let ok = 0, all = 0; const miss = [];
  for (let r = 0; r < 15; r++) for (const [k, o] of cases) {
    const it = line(k, o); it.k = k; const v = who(it); const A = sets[v + 'c'];
    all++; if (plan(say(it.txt), x => A.has(x))) ok++; else miss.push(it.txt);
  }
  assert.ok(ok / all >= .85, `조각으로 읽는 교신 ${ok}/${all}. 못 읽은 예: ${miss.slice(0, 3).join(' | ')}`);
});
