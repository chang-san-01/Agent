#!/usr/bin/env node
/**
 * Unified verification entry for the harness.
 *
 * Runs the project's feedback loops:
 *   1. Unit tests (node:test, zero dependencies)
 *   2. OpenSpec validation (specs + in-flight changes)
 *
 * Usage:
 *   node scripts/verify.mjs           # verbose
 *   node scripts/verify.mjs --quiet   # only print failures and the summary
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const quiet = process.argv.includes('--quiet');

function run(label, command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: 'utf8' });
  const ok = result.status === 0;
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();

  if (quiet) {
    if (!ok) {
      console.log(`\n[FAIL] ${label}`);
      if (output) console.log(output);
    }
  } else {
    console.log(`\n[${ok ? 'PASS' : 'FAIL'}] ${label}`);
    if (output) console.log(output);
  }
  return ok;
}

const checks = [];

// 1. Unit tests
checks.push(run('tests (node --test)', process.execPath, ['--test']));

// 2. OpenSpec validation
const openspecBin = path.join(
  root,
  'node_modules',
  '@fission-ai',
  'openspec',
  'bin',
  'openspec.js',
);
if (existsSync(openspecBin)) {
  checks.push(
    run('openspec validate --all --strict', process.execPath, [
      openspecBin,
      'validate',
      '--all',
      '--strict',
      '--no-interactive',
    ]),
  );
} else {
  console.log('\n[SKIP] openspec validate — run `npm install` first');
}

const failed = checks.filter((ok) => !ok).length;
console.log(`\nverify: ${checks.length - failed}/${checks.length} checks passed`);
process.exit(failed > 0 ? 1 : 0);
