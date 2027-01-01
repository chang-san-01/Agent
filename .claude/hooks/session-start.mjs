#!/usr/bin/env node
/**
 * SessionStart hook.
 *
 * Injects two things into the agent's context:
 *   1. The Superpowers bootstrap (using-superpowers skill), so skills auto-trigger.
 *   2. A short snapshot of the project's harness state (active OpenSpec changes, specs, commands).
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function read(file) {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

function listDir(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
}

const usingSuperpowers =
  read(path.join(root, '.claude', 'skills', 'using-superpowers', 'SKILL.md')) ||
  'Superpowers skills live in .claude/skills/. Invoke a relevant skill before acting.';

const activeChanges = listDir(path.join(root, 'openspec', 'changes')).filter(
  (name) => name !== 'archive',
);
const specs = listDir(path.join(root, 'openspec', 'specs'));

const projectContext = [
  '# my-first-project harness',
  '',
  'Layers: harness (AGENTS.md + hooks + scripts/verify.mjs) -> OpenSpec (openspec/) -> Superpowers (.claude/skills/).',
  '',
  '- Before any creative or non-trivial work: use the `brainstorming` skill.',
  '- Behavior changes: open an OpenSpec change first (`/openspec-propose`), then plan with `writing-plans` into `docs/superpowers/plans/`.',
  '- Implement test-first (`test-driven-development`); review (`requesting-code-review`); verify with `npm run verify` (`verification-before-completion`).',
  '- When a change is done, archive it (`/openspec-archive-change`) so `openspec/specs/` stays the source of truth.',
  '- Never weaken tests, hooks, or settings to make checks pass.',
  '',
  `Active OpenSpec changes: ${activeChanges.length ? activeChanges.join(', ') : '(none)'}`,
  `OpenSpec specs: ${specs.length ? specs.join(', ') : '(none)'}`,
  'Verification: `npm test`, `npm run spec:validate`, `npm run verify` (Stop hook runs it automatically).',
].join('\n');

const additionalContext = `<EXTREMELY_IMPORTANT>
You have superpowers.

**Below is the full content of your 'using-superpowers' skill - your introduction to using skills. For all other skills, use the 'Skill' tool (full list lives in .claude/skills/):**

${usingSuperpowers}
</EXTREMELY_IMPORTANT>

${projectContext}`;

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'SessionStart',
      additionalContext,
    },
  }) + '\n',
);
