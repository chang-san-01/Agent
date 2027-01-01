#!/usr/bin/env node
/**
 * PreToolUse hook for Bash.
 *
 * Blocks a small set of destructive or irreversible commands before they run.
 * This is a guardrail, not a sandbox: keep the list short and high-signal.
 */
import { readFileSync } from 'node:fs';

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: reason,
      },
    }) + '\n',
  );
  process.exit(0);
}

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  process.exit(0);
}

if (input.tool_name !== 'Bash') process.exit(0);
const command = String(input.tool_input?.command ?? '');
if (!command.trim()) process.exit(0);

const rules = [
  {
    pattern: /\brm\s+(?:-[a-zA-Z]*\s+)*-?[a-zA-Z]*r[a-zA-Z]*f|\brm\s+(?:-[a-zA-Z]*\s+)*-?[a-zA-Z]*f[a-zA-Z]*r/,
    // Only block when the target is a root/system/home location.
    test: (cmd) =>
      /\brm\s+(?:[^\s]+\s+)*(?:\/|\/\*|~|~\/|\$HOME|%USERPROFILE%|[A-Za-z]:[\\/]?\*?)(?=\s|$)/.test(
        cmd,
      ),
    reason:
      'Refusing to recursively delete a filesystem root, home directory, or drive root. Delete a specific project subdirectory instead.',
  },
  {
    pattern: /\bgit\s+push\b[^\n]*(?:\s--force(?=\s|$)|\s-f(?=\s|$))/,
    reason:
      'Refusing to force-push. Use --force-with-lease on your own feature branch, or ask the user first.',
  },
  {
    pattern: /\bgit\s+reset\s+--hard\b/,
    reason:
      'Refusing `git reset --hard` because it discards uncommitted work. Use `git stash` or ask the user first.',
  },
  {
    pattern: /\bgit\s+clean\s+-[a-zA-Z]*[fd]/,
    reason:
      'Refusing `git clean` because it permanently deletes untracked files. Ask the user first; preview with `git clean -n`.',
  },
  {
    pattern: /\b(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:sh|bash|zsh|pwsh|powershell|iex)\b/i,
    reason:
      'Refusing to pipe a remote script directly into a shell. Download the script, review it, then run it.',
  },
  {
    pattern: /\b(?:DROP|TRUNCATE)\s+(?:DATABASE|TABLE)\b/i,
    reason: 'Refusing destructive database DDL. Ask the user to confirm and run it manually.',
  },
  {
    pattern: /\b(?:mkfs(?:\.\w+)?|diskpart)\b|\bdd\b[^\n]*\bof=\/dev\//,
    reason: 'Refusing disk-level destructive command.',
  },
  {
    pattern: /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/,
    reason: 'Refusing fork bomb.',
  },
];

for (const rule of rules) {
  if (rule.pattern.test(command) && (!rule.test || rule.test(command))) {
    deny(rule.reason);
  }
}

process.exit(0);
