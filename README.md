# my-first-project

一个按 **Harness + OpenSpec + Superpowers** 理念初始化的 AI Coding 项目模板：让 AI agent 在明确的约束、规格和反馈闭环中工作，而不是"想到哪写到哪"。

## 三层理念

```text
┌─ Harness ──────────────────────────────────────────────┐
│ 约束与反馈：AGENTS.md 入口契约、hooks 护栏、统一验证脚本      │
├─ OpenSpec ─────────────────────────────────────────────┤
│ 规格驱动：openspec/specs（事实来源）+ openspec/changes（变更） │
├─ Superpowers ──────────────────────────────────────────┤
│ 技能与工作流：brainstorm → plan → TDD → review → verify     │
└────────────────────────────────────────────────────────┘
```

一次典型的功能开发会这样流转：

1. **Brainstorm**（`brainstorming`）：澄清"为什么做、给谁用、边界在哪"。
2. **Spec**（OpenSpec：`/openspec-propose`）：在 `openspec/changes/<id>/` 写 `proposal.md`、`specs/`、`design.md`、`tasks.md`，`npm run spec:validate` 通过。
3. **Plan**（`writing-plans`）：实现计划写入 `docs/superpowers/plans/`。
4. **Implement**（`test-driven-development` + `executing-plans` / `subagent-driven-development`）：红 → 绿 → 重构，按任务提交。
5. **Review & Verify**（`requesting-code-review`、`verification-before-completion`）：`npm run verify` 通过。
6. **Archive**（`/openspec-archive-change` → `finishing-a-development-branch`）：归档变更、同步 `openspec/specs/`。

## 快速开始

需要 Node.js ≥ 22.20。

```bash
npm install        # 安装 openspec CLI（devDependency）
npm test           # 运行单元测试
npm run verify     # 测试 + OpenSpec 严格校验
```

在 Claude Code 中打开本项目目录，SessionStart hook 会自动注入 Superpowers 引导；然后：

```text
/openspec-explore                          # 还不确定要做什么
/openspec-propose add-dark-mode            # 已明确要做什么
/openspec-apply-change add-dark-mode       # 开始实现
/openspec-archive-change add-dark-mode     # 归档并更新 specs
```

## 目录结构

```text
.
├── AGENTS.md                 # Agent 入口契约（所有工具）
├── CLAUDE.md                 # Claude Code 入口（@AGENTS.md + 补充）
├── package.json
├── src/                      # 源码（示例：greeting 能力）
├── tests/                    # node:test 测试
├── scripts/verify.mjs        # 统一验证：测试 + OpenSpec 校验
├── openspec/                 # OpenSpec 规格与变更
│   ├── config.yaml
│   ├── specs/greeting/spec.md
│   └── changes/archive/
├── docs/
│   ├── harness.md            # Harness 层说明
│   └── superpowers/{specs,plans}/
└── .claude/
    ├── settings.json         # 权限 + hooks
    ├── hooks/                # session-start / guard-bash / verify-on-stop
    └── skills/               # openspec-* + superpowers 技能
```

## 参考

- OpenSpec: <https://github.com/Fission-AI/OpenSpec>（用户给出的 `Fission-Al/OpenSpec` 实际仓库为 `Fission-AI/OpenSpec`）
- Superpowers: <https://github.com/obra/superpowers>（v7.1.0，MIT）
