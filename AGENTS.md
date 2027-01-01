# AGENTS.md — my-first-project

本文件是这个仓库里所有 AI coding agent 的统一入口契约。Claude Code 通过 `CLAUDE.md` 引入本文件；Codex、Cursor 等直接读取 `AGENTS.md`。

## 理念：Harness + OpenSpec + Superpowers

这个项目按三层组织，各司其职：

| 层 | 解决的问题 | 载体 |
| --- | --- | --- |
| **Harness（约束与反馈）** | 让 agent 稳定、可验证地工作：入口契约、守卫钩子、统一验证命令 | `AGENTS.md`、`CLAUDE.md`、`.claude/settings.json`、`.claude/hooks/`、`scripts/verify.mjs` |
| **OpenSpec（规格驱动）** | 先对齐"做什么"，再写代码；规格是行为的事实来源 | `openspec/specs/`、`openspec/changes/`、`.claude/skills/openspec-*` |
| **Superpowers（技能与工作流）** | 教 agent 如何思考与执行：头脑风暴、写计划、TDD、调试、评审、收尾 | `.claude/skills/`（从 obra/superpowers 引入）、`docs/superpowers/` |

## 项目概览

- 技术栈：Node.js ≥ 22.20，ESM（`"type": "module"`），零运行时依赖，测试用内置 `node:test`。
- 代码入口：`src/index.js`；测试：`tests/*.test.js`。
- 规格：`openspec/specs/<capability>/spec.md`（已实现的行为）。
- 变更：`openspec/changes/<change-id>/`（进行中的变更：`proposal.md`、`specs/`、`design.md`、`tasks.md`）。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm test` | 运行单元测试（`node --test`） |
| `npm run spec:validate` | 严格校验所有 specs 和 changes |
| `npm run verify` | 统一验证入口：测试 + OpenSpec 校验（Stop hook 会自动运行） |
| `npm run spec:list` | 列出进行中的 changes |
| `npm run spec:list-specs` | 列出已有 specs |
| `openspec show "<id>" --type spec` | 查看某个能力规格 |
| `openspec status --change "<id>"` | 查看某个 change 的产物完成度 |

## 标准工作流

1. **理解需求** — 先加载 `brainstorming` 技能，澄清意图、约束与取舍，再动手。小改动可直接确认后实施。
2. **写规格（OpenSpec）** — 行为有变化时，用 `/openspec-propose <change-id>` 在 `openspec/changes/<change-id>/` 下产出 `proposal.md`、`specs/<capability>/spec.md`、`design.md`、`tasks.md`；用 `npm run spec:validate` 校验。纯重构/工具/文档类变更在 `.openspec.yaml` 标注 `skip_specs: true`。
3. **写计划（Superpowers）** — 加载 `writing-plans` 技能，把实现计划写到 `docs/superpowers/plans/YYYY-MM-DD-<feature>.md`；设计文档放 `docs/superpowers/specs/`。
4. **测试先行实现** — 加载 `test-driven-development`：先写失败测试，再写最小实现。按计划执行时加载 `executing-plans` 或 `subagent-driven-development`。任务完成即更新 `tasks.md` 复选框并提交。
5. **评审与验证** — 用 `requesting-code-review` / `receiving-code-review`；收尾前加载 `verification-before-completion`，运行 `npm run verify` 并如实报告结果。
6. **归档与收尾** — 用 `/openspec-archive-change` 将 change 归档到 `openspec/changes/archive/`，同步更新 `openspec/specs/`；用 `finishing-a-development-branch` 结束分支。

> 优先级：用户的直接指示 > `AGENTS.md`（本文件） > Superpowers 技能 > 默认行为。OpenSpec 技能负责规格产物的格式与流程，Superpowers 技能负责思考、计划、TDD 与评审，两者冲突时以更严格者为准。

## 不可协商的规则

- **先规格、后代码**：改变系统行为的代码必须对应 `openspec/changes/` 中的变更和 `tasks.md` 中的任务；不要绕过变更流程直接改 `openspec/specs/`。
- **测试是证据**：不得删除、跳过或弱化测试来让检查通过；新行为必须先有失败的测试。
- **完成前必须验证**：`npm run verify` 必须通过；无法通过时如实说明失败项，不得声称完成。
- **不得削弱护栏**：未经用户明确要求，不得修改 `.claude/hooks/**`、`.claude/settings.json`、`scripts/verify.mjs` 或 `.claude/skills/` 来绕过检查。
- **Git 安全**：不 force push，不改写已共享的历史；提交信息说清"为什么"。
- **范围克制**：遵循 YAGNI 与 DRY；发现范围外的问题先提出，不顺手扩大改动。
- **不提交密钥**：`.env`、令牌、私钥等不得进入仓库。

## 目录地图

```text
my-first-project/
├── AGENTS.md                 # 本文件：Agent 统一入口契约
├── CLAUDE.md                 # Claude Code 入口（引入 AGENTS.md）
├── README.md
├── package.json              # 脚本：test / verify / spec:*
├── src/                      # 源码
├── tests/                    # 测试（node:test）
├── scripts/
│   └── verify.mjs            # 统一验证：测试 + OpenSpec 校验
├── openspec/                 # OpenSpec：规格驱动
│   ├── config.yaml           # schema、上下文与产物规则
│   ├── specs/                # 已实现能力的行为规格（事实来源）
│   └── changes/              # 进行中的变更；archive/ 为已归档变更
├── docs/
│   ├── harness.md            # Harness 层说明与扩展指南
│   └── superpowers/
│       ├── specs/            # brainstorming 产出的设计文档
│       └── plans/            # writing-plans 产出的实现计划
└── .claude/
    ├── settings.json         # 权限与 hooks 注册
    ├── hooks/                # session-start / guard-bash / verify-on-stop
    └── skills/               # openspec-* 技能 + superpowers 技能
```

## Hooks 说明

- **SessionStart**：注入 `using-superpowers` 引导和项目状态（进行中的 changes、已有 specs、验证命令）。
- **PreToolUse (Bash)**：拦截高危命令（递归删除根目录/主目录、force push、`git reset --hard`、`git clean -f`、远程脚本直接管道给 shell、破坏性 DDL 等）。
- **Stop**：结束回合前自动运行 `scripts/verify.mjs --quiet`，失败则阻止结束并要求继续修复。紧急情况下可设 `HARNESS_SKIP_VERIFY=1` 跳过。

## 如何扩展

- 新增验证项：编辑 `scripts/verify.mjs`（例如加 lint、类型检查）。
- 新增护栏：在 `.claude/hooks/guard-bash.mjs` 的 `rules` 里加规则，并在 `.claude/hooks/` 里写单测（可选）。
- 更新 OpenSpec 技能：运行 `npx @fission-ai/openspec update`。
- 更新 Superpowers 技能：从 `obra/superpowers` 的 `skills/` 重新复制到 `.claude/skills/`，并把文本中的 `superpowers:` 前缀去掉（本地技能不带命名空间）。
