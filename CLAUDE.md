@AGENTS.md

# Claude Code 补充说明

- **Skills**：位于 `.claude/skills/`
  - `openspec-*`：由 `openspec init` 生成（`/openspec-explore`、`/openspec-propose`、`/openspec-apply-change`、`/openspec-archive-change` 等）。
  - Superpowers 技能：从 [obra/superpowers](https://github.com/obra/superpowers) v7.1.0 引入（MIT，见 `.claude/skills/superpowers-LICENSE`），包括 `brainstorming`、`writing-plans`、`test-driven-development`、`systematic-debugging`、`subagent-driven-development`、`executing-plans`、`requesting-code-review`、`receiving-code-review`、`verification-before-completion`、`using-git-worktrees`、`finishing-a-development-branch` 等。
- **Hooks**（已在 `.claude/settings.json` 注册，SessionStart 会自动注入 `using-superpowers` 引导）：
  - `.claude/hooks/session-start.mjs`
  - `.claude/hooks/guard-bash.mjs`
  - `.claude/hooks/verify-on-stop.mjs`
- 需要跳过 Stop hook 的验证时：`HARNESS_SKIP_VERIFY=1`。
- 权威规则与工作流见 `AGENTS.md`（已在上方引入）。
