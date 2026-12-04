// 나라 말 무전(07z-vox5): 국적별 언어·절차어, 한국어 해석, 무전식 숫자 읽기, 겁먹은 무전, 국적과 장비
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadGame, seedRandom } from './harness.mjs';

const fn = (T, n) => T.__get(n) ?? T.__eval(n);
const LANGS = ['en', 'ru', 'zh', 'ja', 'de', 'fr', 'es', 'it'];
const SCRIPT = { en: /[A-Za-z]/, ru: /[А-Яа-яЁё]/, zh: /[一-鿿]/, ja: /[぀-ヿ一-鿿]/, de: /[A-Za-zÄÖÜäöüß]/, fr: /[A-Za-zÀ-ÿ]/, es: /[A-Za-zÁ-úñ]/, it: /[A-Za-zÀ-ù]/ };
const OVER = { en: /Over|Out/, ru: /Приём|Конец связи/i, zh: /完毕/, ja: /送れ|終わり/, de: /Kommen|Ende/i, fr: /À vous|Terminé/i, es: /Cambio|Corto/i, it: /Passo|Chiudo/i };

function setup(armies) {
  const T = loadGame(); seedRandom(T, 9);
  T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 2, armies });
  const G = T.G;
  const u = G.units.find(x => x.nat === 0 && x.type === 'rifle') || T.mkUnit(0, 'rifle', 3, 3);
  const e = G.units.find(x => x.nat === 1) || T.mkUnit(1, 'rifle', 8, 8);
  return { T, G, u, e };
}

test('국적마다 그 나라 말로 무전하고, 한국어 해석이 붙는다', () => {
  for (const [army, L] of [['us', 'en'], ['ru', 'ru'], ['cn', 'zh'], ['jp', 'ja'], ['de', 'de'], ['fr', 'fr'], ['es', 'es'], ['it', 'it']]) {
    const { T, G, u, e } = setup([army, 'std', 'std', 'std']);
    const line = fn(T, 'voxLine'), lang = fn(T, 'voxLang');
    assert.equal(lang(0), L); assert.equal(lang(1), 'ko');
    const tank = T.mkUnit(1, 'tank', 3, 3), heli = T.mkUnit(1, 'gunship', 4, 4); T.mkUnit(0, 'amb', 2, 2);
    const obj = G.objs[0].name;
    const cases = {
      order: [{ u, kind: 'move', x: 5, z: 5 }, { u, kind: 'atk', tgt: tank }, { u, kind: 'hold' }, { u, kind: 'bldg', x: 5, z: 5, more: 2 }, { u, kind: 'floor' }],
      ack: [{ u, kind: 'atk' }, { u, kind: 'move' }, { u, kind: 'hold' }], jam: [{ u }], run: [{ u }], contact: [{ u, e, f0: 0 }, { u, e }],
      cas: [{ u, hw: 2 }, { u, hw: 1, kia: 1 }], medevac: [{ u, hw: 2 }], medack: [{ u, nat: 0 }], pin: [{ u, e }, { u }], fall: [{ u }], rally: [{ u }],
      spot: [{ u, e: tank }, { u, e: heli }], air: [{ nat: 0, kind: 'air', x: 5, z: 5 }], sup: [{ nat: 0, kind: 'arty', x: 5, z: 5 }, { nat: 0, kind: 'smoke', x: 5, z: 5 }],
      fdc: [{ nat: 0, x: 5, z: 5 }], shot: [{ nat: 0 }], splash: [{ nat: 0 }], eom: [{ nat: 0 }], rounds: [{ u }], breach: [{ u }], clear: [{ u }], ammo: [{ u }], inpos: [{ u }],
      kill: [{ u, e: tank }, { u, e }, { u, e: heli }], gone: [{ u }], cap: [{ u, obj }], lost: [{ nat: 0, obj }], arr: [{ u }], sitq: [{ nat: 0 }], sitrep: [{ u }], test: [{ nat: 0 }],
      succ: [{ u }], ace: [{ u, rep: { ammo: 'amber', cas: 1, eq: 'green' } }], barrel: [{ u }], amb: [{ u, near: true }, { u }],
    };
    let over = 0, all = 0;
    for (const [k, list] of Object.entries(cases)) for (const o of list) for (let i = 0; i < 6; i++) {
      const v = line(k, o);
      assert.ok(v, `${L} ${k}`); assert.equal(v.lang, L, `${L} ${k}`);
      assert.ok(SCRIPT[L].test(v.txt), `${L} ${k} 원어: ${v.txt}`);
      if (L !== 'en' && L !== 'de' && L !== 'fr' && L !== 'es' && L !== 'it') assert.ok(!/[가-힣]/.test(v.txt), `${L} ${k}: ${v.txt}`);
      assert.ok(/[가-힣]/.test(v.ko), `${L} ${k} 해석: ${v.ko}`);
      assert.ok(!/undefined|NaN|null|\$\{|\[object/.test(v.txt + v.ko + v.who + v.whoKo), `${L} ${k}: ${v.txt} / ${v.ko}`);
      all++; if (OVER[L].test(v.txt)) over++;
    }
    assert.ok(over / all > .4, `${L} 절차어 비율 ${over}/${all}`);
    // 다른 세력(기본 장비)은 한국어 그대로
    const r = line('kill', { u: e, e: u }); assert.ok(r && !r.lang && /[가-힣]/.test(r.txt));
  }
});

test('나라마다 실제 절차어·호출부호를 쓴다', () => {
  const pick = (T, k, o, re, n = 40) => { const line = fn(T, 'voxLine'); for (let i = 0; i < n; i++) { const v = line(k, o); if (re.test(v.txt)) return v; } return null; };
  {
    const { T, u, e } = setup(['us', 'std', 'std', 'std']);
    assert.ok(pick(T, 'order', { u, kind: 'move', x: 5, z: 5 }, /^Warhorse 1-1, (this is )?Warhorse 6\. Move to .+(Over|over)\.$/));
    assert.ok(pick(T, 'ack', { u, kind: 'atk' }, /Wilco/));
    const near = T.mkUnit(0, 'rifle', 7, 7);
    assert.ok(pick(T, 'sup', { nat: 0, kind: 'arty', x: near.x, z: near.z }, /Fire for effect\. Danger close\. Over\./));
    assert.ok(pick(T, 'medevac', { u, hw: 2 }, /nine-line medevac\. Line 1, grid \d{4}\. Line 3, 2 urgent/));
    assert.ok(pick(T, 'spot', { u, e: T.mkUnit(1, 'tank', 3, 3) }, /SPOTREP\. Size, \d+ enemy tanks?\./));
    assert.equal(fn(T, 'vx5Say')('en', 'Warhorse 1-2, grid 0917, 300 meters, 2 urgent.'), 'Warhorse one two, grid zero niner one seven, three hundred meters, two urgent.');
  }
  {
    const { T, u } = setup(['ru', 'std', 'std', 'std']);
    assert.ok(pick(T, 'cas', { u, hw: 2, kia: 1 }, /Трёхсотых 2, двухсотых 1/));
    assert.ok(pick(T, 'order', { u, kind: 'hold' }, /^Гранит-11, (я )?Гранит\. Удерживать позицию\..*Приём\.$/));
    assert.equal(fn(T, 'vx5Say')('ru', 'Гранит-12, квадрат 0417, 300 метров.'), 'Гранит один два, квадрат ноль четыре один семь, триста метров.');
  }
  {
    const { T, u } = setup(['cn', 'std', 'std', 'std']);
    assert.ok(pick(T, 'ack', { u, kind: 'hold' }, /收到/));
    assert.equal(fn(T, 'vx5Say')('zh', '长江12，坐标0170。'), '长江幺两，坐标洞幺拐洞。');
  }
  {
    const { T, u } = setup(['jp', 'std', 'std', 'std']);
    assert.ok(pick(T, 'order', { u, kind: 'hold' }, /送れ/));
    assert.equal(fn(T, 'vx5Say')('ja', '富士12、座標0170。'), '富士ヒトフタ、座標マルヒトナナマル。');
  }
  {
    const { T } = setup(['de', 'std', 'std', 'std']);
    assert.equal(fn(T, 'vx5Say')('de', 'Adler 1-2, Planquadrat 0217, 340 Meter.'), 'Adler eins zwo, Planquadrat null zwo eins sieben, dreihundertvierzig Meter.');
    assert.equal(fn(T, 'vx5Say')('fr', '80 mètres, 71, 2-1'), 'quatre-vingts mètres, soixante et onze, deux un');
    assert.equal(fn(T, 'vx5Say')('es', '500 metros, 21'), 'quinientos metros, veintiuno');
    assert.equal(fn(T, 'vx5Say')('it', '380 metri, 21'), 'trecentottanta metri, ventuno');
  }
});

test('겁먹은 나라 말 무전: 외침·끊김이 원어와 해석에 같이 붙고, 본부가 그 말로 되묻는다', () => {
  const { T, G, u, e } = setup(['us', 'std', 'std', 'std']);
  const pan = fn(T, 'vx5Pan'), cut = fn(T, 'vx5Cut');
  const s = 'Contact! Warhorse 6, this is Warhorse 1-1. Enemy infantry, 2 o\'clock, 300 meters. Engaging. Over.';
  const p = pan('en', s, .9, 'contact');
  assert.match(p, /Taking fire!|Heavy contact!|Rounds coming in!/); assert.ok(p.length > s.length);
  assert.match(cut('en', s, .5), /— $/);
  assert.match(cut('zh', '发现敌人！长江，我是长江11。敌步兵，12点钟方向。', .5), /——$/);
  // voxEv: 긴장한 분대 → it.txt(영어)·it.ko(한국어) 모두 바뀐다
  u.stz = 100; u.supp = 3; u.brk = 1;
  T.__set('voxHears', () => true);
  const VOX = T.__eval('VOX'); VOX.mode = 'beep'; VOX.q.length = 0;
  T.__set('document', {});
  const ev = fn(T, 'voxEv');
  let seenCut = false;
  for (let i = 0; i < 60; i++) {
    VOX.q.length = 0; const it = ev('contact', { u, e, f0: 0 }); if (!it) continue;
    assert.equal(it.lang, 'en'); assert.ok(it.pan >= .8);
    assert.ok(/[A-Za-z]/.test(it.txt) && !/[가-힣]/.test(it.txt), it.txt); assert.ok(/[가-힣]/.test(it.ko), it.ko);
    if (it.brk) { seenCut = true; const sa = VOX.q.find(x => x.k === 'sayagain'); assert.ok(sa && sa.lang === 'en' && /Say again/.test(sa.txt), JSON.stringify(sa)); }
  }
  assert.ok(seenCut, '끊긴 무전이 한 번은 나온다');
});

test('국적: 시작 화면 값, 서방식·동구권식 장비, 모두 한국어 설정', () => {
  const T = loadGame();
  T.newGame({ slots: ['ai', 'ai', 'ai', 'ai'], size: 's', seed: 1, armies: ['ru', 'us', 'cn', 'xx'] });
  assert.equal(T.G.nats.map(n => n.army).join(), 'ru,us,cn,std');
  assert.equal(T.__eval('natEast(0)'), true); assert.equal(T.__eval('natEast(1)'), false); assert.equal(T.__eval('natEast(2)'), true); assert.equal(T.__eval('natEast(3)'), true);
  assert.equal(T.__eval("fleetReal('tank',0)"), 'T-90·T-72'); assert.equal(T.__eval("fleetReal('tank',1)"), 'K2·M1A2');
  assert.equal(T.__eval('armyLoad()').join(), 'rok,ru,us,cn');
  const lang = fn(T, 'voxLang');
  assert.equal(lang(0), 'ru'); fn(T, 'vx5Set')('ko'); assert.equal(lang(0), 'ko'); fn(T, 'vx5Set')('native'); assert.equal(lang(0), 'ru');
  // 모든 병종이 모든 언어에서 호출부호·이름을 가진다
  const cat = fn(T, 'vxCat'), VXL = T.__eval('VXL');
  for (const t of T.TYPES) { const c = cat(t); for (const L of LANGS) { assert.ok(VXL[L].cs[c], `${L} 호출부호 ${t}`); assert.ok(VXL[L].tn[c], `${L} 이름 ${t}`); } }
});

test('나라 말 녹음 조각이 실제 교신을 거의 다 덮는다(vox/<언어>-h·a·b)', () => {
  const idx = JSON.parse(readFileSync(new URL('../vox/index.json', import.meta.url), 'utf8'));
  for (const [L, A] of [['en', 'us'], ['ru', 'ru'], ['de', 'de'], ['fr', 'fr'], ['es', 'es'], ['it', 'it']]) {
    if (!idx.voices[L + '-h']) continue;
    const T = loadGame(); seedRandom(T, 5);
    T.newGame({ slots: ['ai', 'ai', 'none', 'none'], size: 's', seed: 5, armies: [A, 'std', 'std', 'std'] });
    const G = T.G, line = fn(T, 'vx5Line'), say = fn(T, 'vx5Say'), plan = fn(T, 'vx5Plan'), pan = fn(T, 'vx5Pan');
    const set = v => new Set(idx.voices[v].c.map(i => idx.keys[i]));
    const H = set(L + '-h'), U = set(L + '-a');
    for (const v of ['h', 'a', 'b']) for (const i of idx.voices[`${L}-${v}`].c.slice(0, 20)) assert.ok(existsSync(new URL(`../vox/${L}-${v}/c/${i}.mp3`, import.meta.url)), `${L}-${v}/c/${i}.mp3`);
    const u = G.units.find(x => x.nat === 0 && x.type === 'rifle'), e = G.units.find(x => x.nat === 1), tank = T.mkUnit(1, 'tank', 3, 3);
    const cases = [['order', { u, kind: 'move', x: 5, z: 5 }], ['order', { u, kind: 'atk', tgt: tank }], ['ack', { u, kind: 'atk' }], ['contact', { u, e, f0: 30 }], ['cas', { u, hw: 2 }],
      ['medevac', { u, hw: 2 }], ['pin', { u, e }], ['spot', { u, e: tank }], ['kill', { u, e: tank }], ['clear', { u }], ['ammo', { u }], ['inpos', { u }],
      ['sup', { nat: 0, kind: 'arty', x: 5, z: 5 }], ['fdc', { nat: 0, x: 5, z: 5 }], ['shot', { nat: 0 }], ['sitq', { nat: 0 }], ['sitrep', { u }], ['cap', { u, obj: G.objs[0].name }], ['test', { nat: 0 }]];
    const HQ = new Set([...T.__eval('VX5_HQ_SAYS'), ...T.__eval('VX5_FDC_SAYS')]);
    let ok = 0, all = 0; const miss = [];
    for (let r = 0; r < 10; r++) for (const [k, o] of cases) {
      const it = line(L, k, o);
      for (const p of [0, .8]) { if (p && HQ.has(k)) continue; const t = p ? pan(L, it.txt, p, k) : it.txt; all++; if (plan(say(L, t), x => (HQ.has(k) ? H : U).has(x))) ok++; else miss.push(t); }
    }
    assert.ok(ok / all >= .9, `${L} 조각으로 읽는 교신 ${ok}/${all}: ${miss.slice(0, 2).join(' | ')}`);
  }
});
