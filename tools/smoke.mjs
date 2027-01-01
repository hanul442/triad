// 브라우저 연기 시험: 실제 브라우저(Playwright Chromium)로 게임을 열고 AI끼리 하는 판(관전)을 게임 시간 60초 돌려
// 콘솔 오류·페이지 예외가 하나도 없는지 본다. CI(.github/workflows/ci.yml)가 npm test 뒤에 돌린다.
//   node tools/smoke.mjs [게임 초=60] [크기=m] [시드=3]
// - 저장소를 작은 http 서버로 연다(file://로는 three.js 모듈을 못 불러온다). .js는 text/javascript로 보내야 한다.
// - 밖으로 나가는 요청(글꼴·CDN)은 빈 응답으로 막는다: 네트워크 상태와 상관없이 같은 결과가 나오게.
// - 게임 안에서 잡아 둔 오류(G.errs)도 오류로 센다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SECS = +(process.argv[2] || 60), SIZE = process.argv[3] || 'm', SEED = +(process.argv[4] || 3);
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { console.error('playwright가 필요합니다: npm i -D playwright && npx playwright install chromium'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const server = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  const f = join(root, p || 'index.html');
  if (!f.startsWith(root)) { res.writeHead(403); res.end(); return; }
  try { const b = await readFile(f); res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const errors = [];
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
let code = 0;
try {
  // 그래픽카드 없이 그리니 화면이 클수록 느리다(1280×800이면 게임 60초에 실제 6분). 보는 것은 오류뿐이라 작은 화면으로 충분하다
  const ctx = await browser.newContext({ viewport: { width: 800, height: 520 }, serviceWorkers: 'block' });
  await ctx.route(u => !u.href.startsWith(base), r => {
    const t = r.request().resourceType();
    r.fulfill({ status: 200, contentType: t === 'stylesheet' ? 'text/css' : t === 'script' ? 'text/javascript' : 'text/plain', body: '' });
  });
  // 그래픽카드가 없으면 저사양으로 시작하므로, 후처리 셰이더까지 시험하려고 '보통'으로 고정한다
  await ctx.addInitScript(() => { try { localStorage.setItem('triad-lite', 'off'); } catch {} });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + (e.stack || e.message || e)));
  await page.goto(base + '/index.html', { waitUntil: 'load' });
  // 첫 화면이 뒤에 3D 전투를 그리느라 셰이더를 준비하는 동안 쪽이 통째로 멈춘다. 그래픽카드가 없으면 빠른 기계도 20초, 느린 CI 기계는 30초를 넘긴다.
  // 이 시험은 오류를 보는 것이지 빠르기를 재는 것이 아니므로 넉넉히 기다린다
  await page.waitForFunction(() => typeof specStart === 'function' && typeof specBegin === 'function', null, { timeout: 120000 });
  await page.evaluate(([size, seed]) => { specStart({ size, seed }); specBegin(); }, [SIZE, SEED]);
  const t0 = Date.now(), cap = Math.max(300, SECS * 15) * 1000;   // CI 소프트웨어 WebGL에서 게임 60초에 실제 ~6분 걸린다
  let st = null;
  while (Date.now() - t0 < cap) {
    await page.waitForTimeout(2000);
    st = await page.evaluate(() => ({ t: G ? G.time || 0 : 0, over: !!(G && G.over), units: G ? G.units.length : 0, v3: !!(typeof V3 !== 'undefined' && V3.on), errs: G && G.errs ? G.errs.slice(0, 5) : [], nerr: G && G.errs ? G.errs.length : 0 }));
    if (st.t >= SECS || st.over) break;
  }
  const wall = ((Date.now() - t0) / 1000).toFixed(0);
  console.log(`게임 시간 ${st.t.toFixed(1)}초 (실제 ${wall}초), 부대 ${st.units}, 3D ${st.v3 ? '켜짐' : '꺼짐'}${st.over ? ', 판 끝남' : ''}`);
  for (const e of st.errs) errors.push('G.errs: ' + String(e).split('\n')[0]);
  if (st.nerr > st.errs.length) errors.push(`G.errs: … 그 밖 ${st.nerr - st.errs.length}개`);
  if (!(st.t >= SECS || st.over)) { errors.push(`시간 안에 게임 시간 ${SECS}초를 못 채움(${st.t.toFixed(1)}초)`); }
  if (!st.v3) errors.push('3D 화면이 켜지지 않음');
} catch (e) { errors.push('시험 실패: ' + (e.stack || e)); }
finally { await browser.close(); server.close(); }
if (errors.length) { console.error(`오류 ${errors.length}개`); for (const e of errors) console.error('  ' + e); code = 1; }
else console.log('콘솔 오류 0개');
process.exit(code);
