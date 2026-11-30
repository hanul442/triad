// 국군 무전: 호출부호·절차어·여러 말투·보고 양식(적 상황, 의무후송, 사격 요청, 상황 보고)·군대식 숫자 읽기
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const fn = (T, n) => T.__get(n) ?? T.__eval(n);

test('무전: 사건마다 여러 말투, 모두 한국어', () => {
  const T = loadGame();
  fn(T, 'specStart')({ n: 2, size: 's', seed: 4 });
  const G = T.G, line = fn(T, 'voxLine');
  const u = G.units.find(x => x.nat === 0 && x.type === 'rifle');
  const e = G.units.find(x => x.nat === 1);
  const tank = T.mkUnit(1, 'tank', 3, 3), heli = T.mkUnit(1, 'gunship', 4, 4);
  const amb = T.mkUnit(0, 'amb', 2, 2);
  const obj = G.objs[0].name;
  const cases = {
    order: [{ u, kind: 'move', x: 5, z: 5 }, { u, kind: 'atk', tgt: tank }, { u, kind: 'hold' }, { u, kind: 'bldg', x: 5, z: 5, more: 2 }],
    ack: [{ u, kind: 'atk' }, { u, kind: 'move' }, { u, kind: 'hold' }], jam: [{ u }], run: [{ u }],
    contact: [{ u, e }], cas: [{ u, hw: 2 }, { u, hw: 1, kia: 1 }], medevac: [{ u, hw: 2 }], medack: [{ u, nat: 0 }],
    pin: [{ u, e }, { u }], fall: [{ u }], rally: [{ u }], spot: [{ u, e: tank }, { u, e: heli }],
    air: [{ nat: 0, kind: 'air', x: 5, z: 5 }], sup: [{ nat: 0, kind: 'arty', x: 5, z: 5 }, { nat: 0, kind: 'smoke', x: 5, z: 5 }],
    fdc: [{ nat: 0, x: 5, z: 5 }], shot: [{ nat: 0 }], splash: [{ nat: 0 }], eom: [{ nat: 0 }], rounds: [{ u }], breach: [{ u }], clear: [{ u }],
    ammo: [{ u }], inpos: [{ u }], kill: [{ u, e: tank }, { u, e }, { u, e: heli }], gone: [{ u }], cap: [{ u, obj }], lost: [{ nat: 0, obj }],
    arr: [{ u }], sitq: [{ nat: 0 }], sitrep: [{ u }], test: [{ nat: 0 }],
    succ: [{ u }], ace: [{ u, rep: { ammo: 'amber', cas: 1, eq: 'green' } }], barrel: [{ u }], amb: [{ u, near: true }, { u }],
  };
  for (const [k, list] of Object.entries(cases)) for (const o of list) {
    for (let i = 0; i < 30; i++) {
      const v = line(k, o);
      assert.ok(v && v.txt.length > 4, k);
      assert.ok(/[가-힣]/.test(v.txt) && !/[A-Za-z]{3,}/.test(v.txt), `${k} 한국어: ${v.txt}`);
      assert.equal(v.ko, v.txt); assert.equal(v.whoKo, v.who);
      assert.ok(!/undefined|NaN|null|\$\{/.test(v.txt + v.ko + v.who + v.whoKo), `${k}: ${v.txt} / ${v.ko} / ${v.who}`);
    }
  }
  // 말투 수: 자주 나오는 교신은 세 가지 이상
  for (const k of ['contact', 'kill', 'ack', 'order', 'clear', 'ammo', 'inpos', 'breach']) {
    const s = new Set(); const o = cases[k][0];
    for (let i = 0; i < 60; i++) s.add(line(k, o).txt.replace(/\d+/g, ''));
    assert.ok(s.size >= 3, `${k} 말투 ${s.size}개`);
  }
  // 의무후송 요청 형식, 포격 근접 사격, 구급차가 있으면 출동
  assert.match(line('medevac', { u, hw: 2 }).txt, /의무후송 요청\. 1번, 좌표 \d{4}\. 3번, 긴급 (환자 )?2명/);
  assert.match(line('medack', { u, nat: 0 }).txt, /구급 1호차 (출동|그쪽으로)/);
  const near = T.mkUnit(0, 'rifle', 7, 7);
  let dc = false; for (let i = 0; i < 10; i++) if (/근접 사격/.test(line('sup', { nat: 0, kind: 'arty', x: near.x, z: near.z }).txt)) dc = true;
  assert.ok(dc, '아군 근처 포격은 근접 사격');
  const spot = line('spot', { u, e: tank });
  assert.match(spot.txt, /전차/);
  assert.equal(line('splash', { nat: 0 }).who, '강철비');
  // 접적: 바라보던 쪽을 알면 시계 방향
  const fwd = { ...e, x: u.x + 3, z: u.z };
  let clk = false; for (let i = 0; i < 20; i++) if (/12시 방향/.test(line('contact', { u, e: fwd, f0: 0 }).txt)) clk = true;
  assert.ok(clk, '정면 적은 12시 방향');
  assert.equal(fn(T, 'voxClock')(0, 0, 3), '3시');
  assert.equal(fn(T, 'voxClock')(0, -3, 0), '6시');
});

test('무전: 호출부호는 부대 이름+소대-분대, 지휘관은 6, 숫자는 군대식으로 읽는다', () => {
  const T = loadGame();
  fn(T, 'specStart')({ n: 2, size: 's', seed: 5 });
  const csK = fn(T, 'voxCsKo'), hq = fn(T, 'voxHqKo'), say = fn(T, 'voxSayKo');
  const rs = [1, 2, 3, 4, 5].map(() => T.mkUnit(1, 'rifle', 2, 2)).map(csK);
  assert.ok(rs.some(n => n === '화랑 2-1'), rs.join());
  assert.match(csK(T.mkUnit(0, 'tank', 2, 2)), /^전차 \d+호차$/);
  assert.match(csK(T.mkUnit(0, 'gunship', 2, 2)), /^헬기 \d+호기$/);
  assert.match(csK(T.mkUnit(0, 'mg', 2, 2)), /^기관총 \d+조$/);
  assert.equal(hq(0), '백호 6');
  assert.equal(say('백호 6, 여기는 백호 1-2. 좌표 0417'), '백호 육, 여기는 백호 하나 다시 둘. 좌표 공 넷 하나 칠');
  assert.equal(say('전차 6호차'), '전차 육 호차'); // 녹음 조각(07z-vox4)은 숫자를 모두 낱말로 읽는다
});

test('무전: 포격 요청은 복창·발사·탄착·종료로, 중상자는 9-line과 본부 답으로 이어진다', () => {
  const T = loadGame();
  fn(T, 'specStart')({ n: 2, size: 's', seed: 6 });
  T.__set('document', { getElementById: () => null });
  const G = T.G, ev = fn(T, 'voxEv'), VOX = T.__eval('VOX');
  T.__set('voxHears', () => true);
  G.viewer = 0;
  const u = G.units.find(x => x.nat === 0 && x.type === 'rifle');
  VOX.tm = [];
  ev('sup', { nat: 0, kind: 'arty', x: 6, z: 6 });
  assert.deepEqual(VOX.tm.map(x => x.k), ['fdc', 'shot', 'splash', 'eom']);
  VOX.tm = [];
  ev('cas', { u, hw: 2, kia: 0 });
  assert.deepEqual(VOX.tm.map(x => x.k), ['medevac', 'medack']);
});
