// 녹음 목소리 무전(07z-vox4): 숫자 읽기, 문구 나누기, 조각 고르기, 조각 파일이 실제 교신을 거의 다 덮는지
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadGame, seedRandom } from './harness.mjs';

const fn = (T, n) => T.__get(n) ?? T.__eval(n);

test('무전 숫자를 군대식 한국어로 읽는다', () => {
  const T = loadGame();
  const say = fn(T, 'voxSayKo');
  assert.equal(say('화랑 6, 여기는 화랑 1-2. 북동쪽 120미터, 적 전차 2대. 이상.'), '화랑 육, 여기는 화랑 하나 다시 둘. 북동쪽 백이십 미터, 적 전차 두 대. 이상.');
  assert.equal(say('부상 3명, 전사 1명.'), '부상 세 명, 전사 한 명.');
  assert.equal(say('1번, 좌표 0417.'), '일 번, 좌표 공 넷 하나 칠.');
  assert.equal(say('전투력 70%'), '전투력 칠십 퍼센트');
  assert.equal(say('전차 3호차'), '전차 삼 호차');
  assert.equal(say('탄착 5초 전'), '탄착 오 초 전');
  assert.ok(!/\d/.test(say('3시 방향 40미터, 대전차 2조, 다 4 구역, 외 3개 부대')));
});

test('문구로 나누고 조각을 고른다: 문구 통째 → 낱말, 없으면 null', () => {
  const T = loadGame();
  const phr = fn(T, 'vox4Phr'), plan = fn(T, 'vox4Plan');
  assert.equal(JSON.stringify(phr('적… 적 출현! 교전 — ').map(p => [p.k, p.p])), JSON.stringify([['적', '…'], ['적 출현', '!'], ['교전', '—']]));
  const bank = new Set(['화랑 육', '여기는', '화랑', '하나', '다시', '둘', '이상']);
  const has = k => bank.has(k);
  const q = plan('화랑 육, 여기는 화랑 하나 다시 둘. 이상.', has);
  assert.equal(q.map(x => x.k).join('|'), '화랑 육|여기는|화랑|하나|다시|둘|이상');
  assert.equal(q[0].g, ','); assert.equal(q[1].g, 'w'); assert.equal(q[5].g, '.');
  assert.equal(plan('화랑 육, 모르는 말.', has), null);
});

test('조각 파일이 실제 교신을 거의 다 덮는다(vox/index.json)', { skip: !existsSync(new URL('../vox/index.json', import.meta.url)) }, () => {
  const idx = JSON.parse(readFileSync(new URL('../vox/index.json', import.meta.url), 'utf8'));
  const T = loadGame(); seedRandom(T, 3);
  fn(T, 'specStart')({ n: 2, size: 's', seed: 5 });
  const G = T.G, line = fn(T, 'voxLine'), say = fn(T, 'voxSayKo'), plan = fn(T, 'vox4Plan'), who = fn(T, 'vox4Who'), pan3 = fn(T, 'vox3Ko');
  const sets = {};
  for (const [v, ss] of Object.entries(idx.voices)) for (const [s, ids] of Object.entries(ss)) sets[v + s] = new Set(ids.map(i => idx.keys[i]));
  // 모든 조각 파일이 있다
  for (const [v, ss] of Object.entries(idx.voices)) for (const [s, ids] of Object.entries(ss)) {
    assert.ok(ids.length > 300, `${v}/${s} 조각 ${ids.length}개`);
    for (const i of ids.slice(0, 50)) assert.ok(existsSync(new URL(`../vox/${v}/${s}/${i}.mp3`, import.meta.url)), `${v}/${s}/${i}.mp3`);
  }
  const u = G.units.find(x => x.nat === 0 && x.type === 'rifle'), e = G.units.find(x => x.nat === 1);
  const tank = T.mkUnit(1, 'tank', 3, 3);
  const cases = [['order', { u, kind: 'move', x: 5, z: 5 }], ['order', { u, kind: 'atk', tgt: tank }], ['ack', { u, kind: 'atk' }], ['contact', { u, e }], ['cas', { u, hw: 2 }],
    ['medevac', { u, hw: 2 }], ['pin', { u, e }], ['spot', { u, e: tank }], ['kill', { u, e: tank }], ['clear', { u }], ['ammo', { u }], ['inpos', { u }], ['sup', { nat: 0, kind: 'arty', x: 5, z: 5 }],
    ['fdc', { nat: 0, x: 5, z: 5 }], ['shot', { nat: 0 }], ['sitq', { nat: 0 }], ['sitrep', { u }], ['cap', { u, obj: G.objs[0].name }], ['test', { nat: 0 }]];
  let ok = 0, all = 0; const miss = [];
  for (let r = 0; r < 20; r++) for (const [k, o] of cases) {
    const it = line(k, o); assert.ok(it, k); it.k = k;
    for (const pan of [0, .8]) {
      if (pan && (!o.u || T.__eval('VOX3_HQ').has(k))) continue;
      const txt = pan ? pan3(it.txt, pan, k) : it.txt;
      const v = who({ ...it, txt }), s = pan ? 'x' : 'c';
      const A = sets[v + s] || sets[v + 'c'], B = sets[v + 'c'];
      all++; if (plan(say(txt), x => A.has(x) || B.has(x))) ok++; else miss.push(txt);
    }
  }
  assert.ok(ok / all >= .9, `조각으로 읽는 교신 ${ok}/${all}. 못 읽은 예: ${miss.slice(0, 3).join(' | ')}`);
});
