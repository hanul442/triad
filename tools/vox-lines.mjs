// 녹음 목소리 무전: 게임이 말할 수 있는 무전 문장을 모아 조각(문구·낱말) 목록을 만든다.
// 사용: node tools/vox-lines.mjs [판 수=6] > /tmp/vox-inv.json
//   - 문장표(07z-vox2 voxVariants)를 여러 부대·병종·상황으로 부르고, AI끼리 몇 판을 돌려 실제로 나오는 교신도 모은다.
//   - 겁먹은 말투(07z-vox3)도 섞는다. 숫자는 군대식 한국어로 읽은 뒤(voxSayKo) 조각으로 끊는다(07z-vox4 vox4Phr).
//   - 출력: {phr:{열쇠:{n,hc,uc,ux,p}}, word:{열쇠:{n,...}}, lines:N}. n=나온 횟수, hc=본부 침착·uc=부대 침착·ux=부대 급함 횟수, p=가장 흔한 끝 문장부호.
import { loadGame, seedRandom } from '../test/harness.mjs';

const GAMES = +(process.argv[2] || 6);
const phr = {}, word = {};
let lines = 0;
const fn = (T, n) => T.__get(n) ?? T.__eval(n);
// 누가 말하나: 본부·포대(h) / 부대(u). 말투: 침착(c) / 급함(x)
let HQ = null;
function add(T, txt, urgent, hq) {
  if (!txt) return;
  const sp = (hq ? 'h' : 'u') + (urgent ? 'x' : 'c');
  const say = fn(T, 'voxSayKo')(txt);
  lines++;
  for (const ph of fn(T, 'vox4Phr')(say)) {
    const e = phr[ph.k] || (phr[ph.k] = { n: 0, ps: {} });
    e.n++; e[sp] = (e[sp] || 0) + 1; e.ps[ph.p] = (e.ps[ph.p] || 0) + 1;
    for (const w of ph.k.split(' ')) { const x = word[w] || (word[w] = { n: 0 }); x.n++; x[sp] = (x[sp] || 0) + 1; }
  }
}
const isHq = (T, k) => { HQ = HQ || new Set([...T.__eval('VOX_HQ_SAYS'), ...T.__eval('VOX_FDC_SAYS'), 'sayagain']); return HQ.has(k); };
function addPan(T, k, it, u) {
  add(T, it.ko || it.txt, false, isHq(T, k) || !u);
  if (!u || fn(T, 'VOX3_HQ').has(k)) return;
  const ko = fn(T, 'vox3Ko');
  for (const pan of [.5, .75, .9]) {
    const s = ko(it.ko || it.txt, pan, k); add(T, s, true, false);
    if (pan >= .8) add(T, fn(T, 'vox3Cut')(s), true, false);
  }
}

// 1) 문장표를 직접 부른다
{
  const T = loadGame(); seedRandom(T, 7);
  fn(T, 'specStart')({ n: 4, size: 'm', seed: 11 });
  const G = T.G, line = fn(T, 'voxLine');
  const types = Object.keys(T.UT).filter(t => T.UT[t] && !T.UT[t].noBuy);
  const mk = (n, t, i) => { try { return T.mkUnit(n, t, 2 + (i % 20), 2 + ((i * 7) % 20)); } catch { return null; } };
  const U = [];
  for (let n = 0; n < 4; n++) for (let i = 0; i < types.length; i++) { const u = mk(n, types[i], i + n * 3); if (u) U.push(u); }
  // 소총 분대는 소대 번호가 여럿 나오게 더 만든다
  for (let n = 0; n < 4; n++) for (let i = 0; i < 12; i++) { const u = mk(n, 'rifle', i * 3 + n); if (u) U.push(u); }
  const objs = (G.objs || []).map(o => o.name).concat(fn(T, 'OBJ_NAMES') || []);
  const R = a => a[Math.floor(Math.random() * a.length)];
  const keys = ['order', 'ack', 'jam', 'run', 'contact', 'cas', 'medevac', 'medack', 'pin', 'fall', 'rally', 'spot', 'air', 'sup', 'fdc', 'shot', 'splash', 'eom',
    'rounds', 'breach', 'clear', 'ammo', 'inpos', 'kill', 'gone', 'cap', 'lost', 'arr', 'sitq', 'sitrep', 'test', 'succ', 'ace', 'barrel', 'amb',
    // 작전 무전(07z-vox6)
    'opq', 'opok', 'op1', 'op2', 'op3', 'op4', 'op5', 'oprb', 'opco', 'task', 'taskrb', 'ready', 'opgo', 'ld', 'pl', 'logi', 'resup', 'ambgo',
    // 새 장비·절차 무전(07zzi-vox7)
    'mhGo', 'mhHot', 'mhLz', 'mhLand', 'mhUp', 'mhDel', 'mhAbort', 'chDrop', 'telSet', 'telFire', 'telAll', 'telRl', 'lay', 'scoot',
    'kcDet', 'kcId', 'kcBda', 'baseLost', 'collapse', 'uas', 'fuel', 'hlift', 'hland', 'avlb', 'mclv', 'mclvOk', 'plt'];
  const FT = ['toc', 'asp', 'fbat', 'farp', 'cpost'], RES = ['kill', 'moved', 'dmg', 'miss', '?'];
  const PLT = ['전투력 흑(20%) — 전투 불능, 교대로 철수 후 재편성', '전투력 적(45%) — 공격 한계점, 현 위치 방어 전환', '전투력 황(70%) 회복 — 임무 재개', '철수 완료, 재편성 중',
    '재편성 끝, 전투력 흑(30%) — 예비로 현 위치 경계', '재편성 끝, 전투력 적(50%) — 현 위치 방어', '재편성 끝, 전투력 황(70%) — 임무 재개'];
  const WHY = ['피격 — 임무 버리고 이탈', '착륙 지대가 식지 않아 돌아감', '착륙 지대 적 사격 — 긴급 이륙'];
  for (let rep = 0; rep < 900; rep++) {
    const u = R(U), e = R(U.filter(x => x.nat !== u.nat)), n = u.nat;
    const x = Math.random() * 60, z = Math.random() * 60;
    u.x = 1 + Math.random() * 60; u.z = 1 + Math.random() * 60; e.x = u.x + (Math.random() - .5) * 30; e.z = u.z + (Math.random() - .5) * 30;
    const ob = R(objs);
    const O = {
      order: { u, kind: R(['move', 'atk', 'hold', 'bldg', 'stop', 'floor']), tgt: e, x, z, more: Math.random() < .3 ? 1 + Math.floor(Math.random() * 4) : 0 },
      ack: { u, kind: R(['atk', 'move', 'hold']) }, jam: { u }, run: { u }, contact: { u, e, f0: Math.random() * 360 },
      cas: { u, hw: Math.floor(Math.random() * 4), kia: Math.floor(Math.random() * 3) }, medevac: { u, hw: 1 + Math.floor(Math.random() * 4) }, medack: { u, nat: n },
      pin: { u, e: Math.random() < .7 ? e : null }, fall: { u }, rally: { u }, spot: { u, e },
      air: { nat: n, kind: R(['air', 'gunship', 'heli', 'cruise', 'tbm', 'medevac', 'airdrop', 'flare']), x, z }, sup: { nat: n, kind: R(['arty', 'smoke']), x, z }, fdc: { nat: n, x, z },
      shot: { nat: n }, splash: { nat: n, pre: Math.random() < .5 ? 1 : 0, now: 1 }, eom: { nat: n }, rounds: { u }, breach: { u }, clear: { u }, ammo: { u }, inpos: { u },
      kill: { u, e }, gone: { u }, cap: { u, obj: ob }, lost: { nat: n, obj: ob }, arr: { u }, sitq: { nat: n }, sitrep: { u }, test: { nat: n },
      opq: { nat: n }, opok: { nat: n, u: null }, op1: { nat: n }, op2: { nat: n }, op3: { nat: n }, op4: { nat: n }, op5: { nat: n }, oprb: { nat: n }, opco: { nat: n },
      task: { nat: n, u, d: Math.random() < .25 ? null : { x, z } }, taskrb: { u, d: Math.random() < .25 ? null : { x, z } }, ready: { u }, opgo: { nat: n }, ld: { u },
      pl: { u, d: { x, z }, i: Math.floor(Math.random() * 2), foe: Math.random() < .5 }, logi: { s: R(U.filter(q => q.nat === n)), e: u, nat: n }, resup: { u },
      ambgo: { a: R(U.filter(q => q.nat === n)), p: [x, z], cs: fn(T, 'voxCsKo')(R(U.filter(q => q.nat === n))), nat: n },
      mhGo: { nat: n, k: R(['med', 'cargo']), x, z, pad: Math.random() < .5, hc: R(['메디온 1호기', '보급헬기 1호기']) }, mhHot: { u }, mhLz: { u }, mhLand: { u }, mhUp: { u, cnt: 1 + Math.floor(Math.random() * 6), dest: Math.random() < .5 ? ob : null },
      mhDel: { u, cnt: 1 + Math.floor(Math.random() * 6) }, mhAbort: { u, why: R(WHY), load: Math.floor(Math.random() * 4) }, chDrop: { u },
      telSet: { nat: n, tc: fn(T, 'v7Tel')(n), kind: R(['tbm', 'cruise']), sec: R([9, 14]) }, telFire: { nat: n, tc: fn(T, 'v7Tel')(n), kind: R(['tbm', 'cruise']), sec: 3 + Math.floor(Math.random() * 20) },
      telAll: { nat: n, kind: R(['tbm', 'cruise']), sec: 3 + Math.floor(Math.random() * 20), x, z }, telRl: { nat: n, tc: fn(T, 'v7Tel')(n) }, lay: { nat: n, sec: 4 + Math.floor(Math.random() * 30) }, scoot: { nat: n },
      kcDet: { nat: n, T: { k: 'fort', ty: R(FT), x, z, lv: 1 }, src: R(['ew', 'eye']), who: fn(T, 'voxCsKo')(u) }, kcId: { nat: n, T: { k: 'fort', ty: R(FT), x, z, lv: 3 }, src: 'drone', who: R([fn(T, 'voxCsKo')(u), '대포병 레이더']) },
      kcBda: { nat: n, T: { k: 'fort', ty: R(FT), x, z, lv: 3 }, res: R(RES), done: Math.random() < .3, who: fn(T, 'voxCsKo')(u) }, baseLost: { nat: n, k: R(FT.slice(0, 4)) },
      collapse: { u, x, z, own: Math.random() < .5 ? 1 + Math.floor(Math.random() * 3) : 0, foe: Math.random() < .5 ? 1 : 0 }, uas: { u, d: { ...e, type: R(['drone', 'fpv']) } },
      fuel: { u, pc: 5 + 5 * Math.floor(Math.random() * 4) }, hlift: { nat: n, u, obj: ob }, hland: { u, obj: ob }, avlb: { u, gap: Math.random() < .5 }, mclv: { u }, mclvOk: { u, x, z },
      plt: { u, nat: n, s: R(PLT), pw: `${fn(T, 'voxHqName')(n)} ${1 + Math.floor(Math.random() * 4)}`, pct: R(['20%', '45%', '68%', '70%', '']) },
      succ: { u }, ace: { u, rep: { ammo: R(['green', 'amber', 'red']), cas: Math.floor(Math.random() * 3), eq: R(['green', 'amber']) } }, barrel: { u }, amb: { u, near: Math.random() < .5 },
    };
    u._v6o = Math.random() < .5 ? { x, z, kind: 'move' } : { tgt: e, kind: 'atk' }; if (Math.random() < .3) T.G.time = 2 + Math.random() * 100;
    if (rep % 150 === 0) T.G._v6 = null;
    try { fn(T, 'alS')(n, 'med').st = Math.random() < .5 ? 'out' : 'ready'; } catch { }
    for (const k of keys) { if (k === 'cas' && !O.cas.hw && !O.cas.kia) O.cas.hw = 1; let it = null; try { it = line(k, O[k]); } catch { } if (it) addPan(T, k, it, O[k].u); }
    // 본부가 되묻는 말(07z-vox3)
    try { const before = G.units; const q = T.__eval('VOX.q'); q.length = 0; fn(T, 'vox3SayAgain')({ nat: n }, u); for (const it of q) add(T, it.ko || it.txt, false, true); q.length = 0; } catch { }
  }
}

// 2) AI끼리 몇 판: 실제로 나오는 교신
for (let g = 0; g < GAMES; g++) {
  const T = loadGame(); seedRandom(T, 100 + g);
  const line = fn(T, 'voxLine');
  T.__set('voxHears', () => true); T.__set('voxNear', () => true); T.__set('voxGap', () => true);
  const ev = (k, o) => {
    let it = null; try { it = line(k, o); } catch { }
    if (!it) return null; addPan(T, k, it, o && o.u);
    try {
      if (k === 'cas' && o.hw > 0 && o.u) { for (const k2 of ['medevac', 'medack']) { const x = line(k2, { u: o.u, hw: o.hw, nat: o.u.nat }); if (x) add(T, x.ko || x.txt, false, k2 === 'medack'); } }
      if (k === 'sup' && o.kind === 'arty') for (const k2 of ['fdc', 'shot', 'splash', 'eom']) { const x = line(k2, { nat: o.nat, x: o.x, z: o.z }); if (x) add(T, x.ko || x.txt, false, true); }
    } catch { }
    return it;
  };
  T.__set('voxEv', ev);
  T.newGame({ slots: ['ai', 'ai', g % 2 ? 'ai' : 'none', 'none'], size: g % 3 ? 'm' : 's', diff: 'normal', fog: true, speed: 0, seed: 300 + g });
  const scan = fn(T, 'voxScan');
  for (let i = 0; i < 9000 && !T.G.over; i++) { T.rtTick(0.1); if (i % 10 === 0) { try { scan(); } catch { } } }
}

// 3) 꼭 있어야 하는 낱말: 거리(십~천 미터), 거점 이름과 '까지'·'에' 붙은 꼴
{
  const T = loadGame(); const sino = fn(T, 'vxSino'), names = fn(T, 'OBJ_NAMES') || T.__eval('OBJ_NAMES');
  const W = [];
  for (let m = 10; m <= 1000; m += 10) W.push(sino(m));
  const ro = fn(T, 'vxRo');
  for (const n of names) { W.push(n, n + '까지', n + '에', n + ro(n), n + '을', n + '를'); for (const w of n.split(' ')) W.push(w); const ws = n.split(' '); W.push(ws[ws.length - 1] + '까지', ws[ws.length - 1] + '에'); }
  for (const w of W) { const x = word[w] || (word[w] = { n: 0 }); x.n++; }
}
const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
for (const e of Object.values(phr)) { e.p = top(e.ps); delete e.ps; }
process.stdout.write(JSON.stringify({ lines, phr, word }));
process.stderr.write(`교신 ${lines}줄, 문구 ${Object.keys(phr).length}개, 낱말 ${Object.keys(word).length}개\n`);
