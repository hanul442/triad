// TRIAD 시가전 빌드: src/를 합쳐 단일 파일 index.html(배포용)과 dist/triad.html(아티팩트용)을 만든다.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const src = p => readFileSync(join(root, 'src', p), 'utf8');
const jsFiles = readdirSync(join(root, 'src', 'js')).filter(f => f.endsWith('.js')).sort();

// 업데이트 로그: src/updates/YYYY-MM-DD-이름.md 를 읽어 [{d,t,b:[...]}] 로 만든다 (쓰는 법은 src/updates/README.md).
export function readUpdates() {
  const dir = join(root, 'src', 'updates');
  let files = [];
  try { files = readdirSync(dir).filter(f => /^\d{4}-\d\d-\d\d.*\.md$/.test(f)).sort(); } catch { return []; }
  const days = {};
  // 같은 날짜 안에서는 파일 이름 역순(나중 이름이 위)
  for (const f of files.reverse()) {
    const d = f.slice(0, 10);
    const list = days[d] || (days[d] = []);
    let cur = null;
    for (const raw of readFileSync(join(dir, f), 'utf8').split(/\r?\n/)) {
      const l = raw.trim();
      if (!l) continue;
      if (l.startsWith('# ')) { cur = { d, t: l.slice(2).trim(), b: [] }; list.push(cur); }
      else if (cur && l.startsWith('- ')) cur.b.push(l.slice(2).trim());
      else if (cur && cur.b.length) cur.b[cur.b.length - 1] += ' ' + l;
    }
  }
  return Object.keys(days).sort().reverse().flatMap(d => days[d]);
}

export function bundleJs() {
  const upd = `/* ---- updates ---- */\nvar UPDATES=${JSON.stringify(readUpdates()).replace(/</g, '\\u003c')};`;
  return [upd, ...jsFiles.map(f => `/* ---- ${f} ---- */\n` + src(join('js', f)))].join('\n');
}

export function build() {
  const head = src('head.html').trim();
  const css = src('style.css').trimEnd();
  const body = src('body.html').trimEnd();
  const js = bundleJs();

  const page = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0d1217">
<meta name="description" content="3D 실시간 시가전 전술 게임. 건물 엄폐·시야 차단·건물 붕괴, 거점 쟁탈, 증원과 화력 지원.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="TRIAD">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icon-192.png">
${head}
<style>
${css}
[hidden]{display:none!important}
</style>
</head>
<body>
${body}
<script>
${js}
</script>
<script>if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});</script>
</body>
</html>
`;
  // 아티팩트: 문서 골격은 호스트가 감싸므로 본문만 쓴다.
  const artifact = `${head.split('\n')[0]}
<meta name="claude:viewport-fit-sides" content="cover">
${head.split('\n').slice(1).join('\n')}
<style>
${css}
</style>

${body}

<script>
${js}
</script>
`;
  writeFileSync(join(root, 'index.html'), page);
  mkdirSync(join(root, 'dist'), { recursive: true });
  writeFileSync(join(root, 'dist', 'triad.html'), artifact);
  return { page, artifact, js };
}

// 부대 표(UT) 스냅숏: 모든 모듈이 UT를 고치고 덧붙인 '최종' 값을 dist/units-snapshot.json에 쓰고 모양을 검사한다.
// 모듈들이 UT를 여기저기서 바꾸므로(05c-modern, 05j-real, 09f-rok 등) 실제로 게임이 쓰는 값은 이 파일을 봐야 안다.
export function checkUnits(UT, TYPES) {
  const bad = [];
  for (const [k, t] of Object.entries(UT)) {
    const why = [];
    if (typeof t.n !== 'string' || !t.n) why.push('이름(n)');
    if (!['inf', 'veh', 'air'].includes(t.cls)) why.push('갈래(cls)');
    if (!Array.isArray(t.rng) || t.rng.length !== 2 || !t.rng.every(Number.isFinite) || t.rng[0] > t.rng[1]) why.push('사거리(rng)');
    if (!Number.isFinite(t.cost) || t.cost < 0) why.push('값(cost)');
    if (!Number.isFinite(t.mv) || t.mv < 0) why.push('이동(mv)');
    if (!(t.vis > 0)) why.push('시야(vis)');
    if (!t.atk || typeof t.atk !== 'object' || !Object.values(t.atk).every(Number.isFinite)) why.push('공격(atk)');   // 맨손(관측 드론)은 {}
    if (why.length) bad.push(`${k}: ${why.join(', ')}`);
  }
  for (const k of TYPES || []) if (!UT[k]) bad.push(`${k}: TYPES에 있는데 UT에 없음`);
  return bad;
}
export async function unitsSnapshot(js) {
  const vm = await import('node:vm');
  const ctx = { console: { log() {}, warn() {}, error() {}, info() {} }, setTimeout, clearTimeout, Math, Date, JSON };
  vm.createContext(ctx);
  vm.runInContext(js + '\n;globalThis.__UT={UT,TYPES};', ctx, { filename: 'triad-bundle.js' });
  const { UT, TYPES } = ctx.__UT;
  const snap = JSON.parse(JSON.stringify(UT));
  writeFileSync(join(root, 'dist', 'units-snapshot.json'), JSON.stringify(snap, null, 1));
  return { snap, bad: checkUnits(UT, TYPES) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { page, js } = build();
  new Function(js); // 문법 검사
  const { snap, bad } = await unitsSnapshot(js);
  if (bad.length) { console.error('부대 표(UT) 오류:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log(`부대 표 ${Object.keys(snap).length}종 → dist/units-snapshot.json`);
  console.log(`index.html ${(page.length / 1024).toFixed(0)}KB, JS 파일 ${jsFiles.length}개`);
}
