// CI가 시험을 나눠 돌릴 때(tools/shard.mjs) 빠지거나 겹치는 파일이 없다
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shards, testFiles } from '../tools/shard.mjs';

test('시험 묶음: 모든 시험 파일이 꼭 한 묶음에 들어간다(시간을 모르는 새 파일도)', () => {
  const all = [...testFiles(), 'zz-new.test.mjs'].sort();
  for (const n of [1, 3, 8, 20]) assert.deepEqual(shards(n, all).flatMap(g => g.files).sort(), all);
});

test('시험 묶음: CI가 모든 묶음을 돌린다', () => {
  const y = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  const list = /shard: \[([\d, ]+)\]/.exec(y)[1].split(',').map(Number), n = +/shard\.mjs \$\{\{ matrix\.shard \}\}\/(\d+)/.exec(y)[1];
  assert.deepEqual(list, Array.from({ length: n }, (_, i) => i + 1));
});
