#!/usr/bin/env node
/**
 * Stop hook.
 *
 * Runs `scripts/verify.mjs --quiet` before the agent finishes a turn.
 * If verification fails, the Stop is blocked so the agent keeps working on
 * the failure (Claude Code enforces a retry cap).
 *
 * Skip with HARNESS_SKIP_VERIFY=1 when you intentionally want to stop on a
 * failing state (e.g. mid-refactor, or the user asked to stop anyway).
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.HARNESS_SKIP_VERIFY === '1') process.exit(0);

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  // No stdin payload; continue with verification.
}

// Avoid an infinite stop-hook loop: when we already blocked once, let it stop.
if (input.stop_hook_active) process.exit(0);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const result = spawnSync(process.execPath, [path.join(root, 'scripts', 'verify.mjs'), '--quiet'], {
  cwd: root,
  encoding: 'utf8',
  timeout: 120_000,
});

if (result.error) {
  // Spawn failed (e.g. timeout) — do not trap the agent.
  process.stderr.write(`verify-on-stop: ${result.error.message}\n`);
  process.exit(0);
}

if (result.status === 0) process.exit(0);

const detail = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim().slice(-4000);
process.stdout.write(
  JSON.stringify({
    decision: 'block',
    reason: `Verification failed. Fix the issues before finishing, or tell the user what is still failing.\n\n${detail}`,
  }) + '\n',
);
