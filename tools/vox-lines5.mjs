// 나라 말 무전(07z-vox5) 녹음 조각 목록: 언어 하나의 무전 문장을 모아 문구·낱말로 끊는다.
// 사용: node tools/vox-lines5.mjs en [반복=1500] > /tmp/vox-en.json   → python3 tools/vox-make.py /tmp/vox-en.json --lang en
//   - 문장표를 여러 부대·병종·상황으로 부르고 겁먹은 말투·끊긴 무전도 섞는다. 숫자는 그 나라 무전식으로 읽은 뒤(vx5Say) 끊는다(vx5Phr).
//   - 꼭 있어야 하는 낱말(거리 10~1000미터, 좌표 숫자, 호출부호 번호)도 넣는다.
//   - 출력은 tools/vox-lines.mjs와 같은 꼴: {phr:{열쇠:{n,hc,uc,ux,p}}, word:{…}, lines}
import { loadGame, seedRandom } from '../test/harness.mjs';

const L = process.argv[2] || 'en';
const REP = +(process.argv[3] || 1500);
const ARMY = { en: 'us', ru: 'ru', zh: 'cn', ja: 'jp', de: 'de', fr: 'fr', es: 'es', it: 'it' }[L];
const fn = (T, n) => T.__get(n) ?? T.__eval(n);
const phr = {}, word = {};
let lines = 0;
const T = loadGame(); seedRandom(T, 7);
T.newGame({ slots: ['ai', 'ai', 'ai', 'ai'], size: 'm', seed: 11, armies: [ARMY, ARMY, ARMY, ARMY] });
const G = T.G, line = fn(T, 'vx5Line'), say = fn(T, 'vx5Say'), split = fn(T, 'vx5Phr'), pan = fn(T, 'vx5Pan'), cut = fn(T, 'vx5Cut');
const HQ = new Set([...T.__eval('VX5_HQ_SAYS'), ...T.__eval('VX5_FDC_SAYS')]);
function add(txt, urgent, hq) {
  if (!txt) return; const sp = (hq ? 'h' : 'u') + (urgent ? 'x' : 'c'); lines++;
  for (const ph of split(say(L, txt))) {
    const e = phr[ph.k] || (phr[ph.k] = { n: 0, ps: {} }); e.n++; e[sp] = (e[sp] || 0) + 1; e.ps[ph.p] = (e.ps[ph.p] || 0) + 1;
    for (const w of ph.k.split(' ')) { const x = word[w] || (word[w] = { n: 0 }); x.n++; x[sp] = (x[sp] || 0) + 1; }
  }
}
const types = Object.keys(T.UT).filter(t => T.UT[t] && !T.UT[t].noBuy);
const mk = (n, t, i) => { try { return T.mkUnit(n, t, 2 + (i % 20), 2 + ((i * 7) % 20)); } catch { return null; } };
const U = [];
for (let n = 0; n < 4; n++) for (let i = 0; i < types.length; i++) { const u = mk(n, types[i], i + n * 3); if (u) U.push(u); }
for (let n = 0; n < 4; n++) for (let i = 0; i < 12; i++) { const u = mk(n, 'rifle', i * 3 + n); if (u) U.push(u); }
const objs = (G.objs || []).map(o => o.name);
const R = a => a[Math.floor(Math.random() * a.length)];
const keys = ['order', 'ack', 'jam', 'run', 'contact', 'cas', 'medevac', 'medack', 'pin', 'fall', 'rally', 'spot', 'air', 'sup', 'fdc', 'shot', 'splash', 'eom',
  'rounds', 'breach', 'clear', 'ammo', 'inpos', 'kill', 'gone', 'cap', 'lost', 'arr', 'sitq', 'sitrep', 'test', 'succ', 'ace', 'barrel', 'amb', 'sayagain'];
for (let rep = 0; rep < REP; rep++) {
  const u = R(U), e = R(U.filter(x => x.nat !== u.nat)), n = u.nat;
  const x = Math.random() * 60, z = Math.random() * 60;
  u.x = 1 + Math.random() * 60; u.z = 1 + Math.random() * 60; e.x = u.x + (Math.random() - .5) * 30; e.z = u.z + (Math.random() - .5) * 30;
  const ob = R(objs);
  const O = {
    order: { u, kind: R(['move', 'atk', 'hold', 'bldg', 'stop', 'floor']), tgt: e, x, z, more: Math.random() < .3 ? 1 + Math.floor(Math.random() * 4) : 0 },
    ack: { u, kind: R(['atk', 'move', 'hold']) }, jam: { u }, run: { u }, contact: { u, e, f0: Math.random() < .6 ? Math.random() * 360 : undefined },
    cas: { u, hw: Math.floor(Math.random() * 4), kia: Math.floor(Math.random() * 3) }, medevac: { u, hw: 1 + Math.floor(Math.random() * 4) }, medack: { u, nat: n },
    pin: { u, e: Math.random() < .7 ? e : null }, fall: { u }, rally: { u }, spot: { u, e },
    air: { nat: n, kind: R(['air', 'gunship', 'heli', 'cruise', 'tbm']), x, z }, sup: { nat: n, kind: R(['arty', 'smoke']), x, z }, fdc: { nat: n, x, z },
    shot: { nat: n }, splash: { nat: n }, eom: { nat: n }, rounds: { u }, breach: { u }, clear: { u }, ammo: { u }, inpos: { u },
    kill: { u, e }, gone: { u }, cap: { u, obj: ob }, lost: { nat: n, obj: ob }, arr: { u }, sitq: { nat: n }, sitrep: { u }, test: { nat: n },
    succ: { u }, ace: { u, rep: { ammo: R(['green', 'amber', 'red']), cas: Math.floor(Math.random() * 3), eq: R(['green', 'amber']) } }, barrel: { u }, amb: { u, near: Math.random() < .5 },
    sayagain: { u, nat: n },
  };
  if (!O.cas.hw && !O.cas.kia) O.cas.hw = 1;
  for (const k of keys) {
    let it = null; try { it = line(L, k, O[k]); } catch { } if (!it) continue;
    const hq = HQ.has(k); add(it.txt, false, hq);
    if (!hq && O[k].u && !['sayagain'].includes(k)) for (const p of [.5, .75, .9]) { const s = pan(L, it.txt, p, k); add(s, true, false); if (p >= .8) add(cut(L, s, .55 + Math.random() * .15), true, false); }
  }
}
// 꼭 있어야 하는 낱말: 거리·숫자
const W = [];
for (let m = 0; m <= 1000; m += 10) for (const w of say(L, String(m)).split(' ')) W.push(w);
for (let d = 0; d <= 100; d++) for (const w of say(L, String(d)).split(' ')) W.push(w);
for (const w of W) { const x = word[w.toLowerCase()] || (word[w.toLowerCase()] = { n: 0 }); x.n++; }
const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
for (const e of Object.values(phr)) { e.p = top(e.ps); delete e.ps; }
process.stdout.write(JSON.stringify({ lang: L, lines, phr, word }));
process.stderr.write(`${L}: 교신 ${lines}줄, 문구 ${Object.keys(phr).length}개, 낱말 ${Object.keys(word).length}개\n`);
