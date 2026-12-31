// 시험을 여러 대에 나눠 돌린다(CI용). 파일마다 걸리는 시간(test/times.json, 초)을 보고 긴 것부터 가장 한가한 묶음에 넣는다.
//   node tools/shard.mjs 3/8          3번째 묶음을 돌린다
//   node tools/shard.mjs 3/8 --list   무엇이 들어가는지만 본다
//   node tools/shard.mjs --times <폴더>  node --test 로그(*.log)에서 times.json을 다시 만든다
// times.json에 없는 새 시험도 빠지지 않는다: 묶음은 늘 test/*.test.mjs 전체를 나눈 것이고, 모르는 파일은 30초로 친다.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { availableParallelism } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TIMES = join(root, 'test', 'times.json');
export const testFiles = () => readdirSync(join(root, 'test')).filter(f => f.endsWith('.test.mjs')).sort();
export function shards(n, files = testFiles(), times = JSON.parse(readFileSync(TIMES, 'utf8'))) {
  const w = f => times[f.replace('.test.mjs', '')] ?? 30;
  const out = Array.from({ length: n }, () => ({ s: 0, files: [] }));
  for (const f of [...files].sort((a, b) => w(b) - w(a) || (a < b ? -1 : 1))) {
    const g = out.reduce((a, b) => (b.s < a.s ? b : a));
    g.files.push(f); g.s += w(f);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [a, b] = process.argv.slice(2);
  if (a === '--times') {
    const t = {};
    for (const f of testFiles()) {
      const k = f.replace('.test.mjs', '');
      let m = null;
      try { m = readFileSync(join(b, k + '.log'), 'utf8').match(/^(?:#|ℹ) duration_ms ([\d.]+)/m); } catch {}   // 로그가 없는 파일은 비워 둔다
      if (m) t[k] = Math.max(1, Math.round(m[1] / 1000));
    }
    writeFileSync(TIMES, JSON.stringify(t, null, 0).replace(/,/g, ',\n').replace('{', '{\n').replace('}', '\n}') + '\n');
    console.log(`${Object.keys(t).length}개 파일, 합계 ${Object.values(t).reduce((x, y) => x + y, 0)}초`);
  } else {
    const m = /^(\d+)\/(\d+)$/.exec(a || ''), i = m && +m[1], n = m && +m[2];
    if (!m || i < 1 || i > n) { console.error('쓰는 법: node tools/shard.mjs 1/8'); process.exit(2); }
    const g = shards(n)[i - 1];
    console.log(`묶음 ${i}/${n}: 파일 ${g.files.length}개, 예상 ${g.s}초 — ${g.files.join(' ')}`);
    if (b !== '--list') process.exit(spawnSync(process.execPath, ['--test', `--test-concurrency=${availableParallelism()}`, ...g.files.map(f => join('test', f))], { cwd: root, stdio: 'inherit' }).status ?? 1);
  }
}
