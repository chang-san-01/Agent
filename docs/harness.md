# Harness 层说明

Harness 是围绕 AI agent 的"工作台"：它不决定写什么代码，而是保证 agent 在正确的上下文里、受约束地、可验证地工作。本项目的 harness 由四部分组成。

## 1. 入口契约：`AGENTS.md` / `CLAUDE.md`

- `AGENTS.md` 是唯一事实来源：项目概览、命令、标准工作流、红线规则、目录地图。
- `CLAUDE.md` 只做一件事：`@AGENTS.md` 引入契约 + Claude Code 特有说明。
- 原则：只写 agent 无法从代码里推断的信息（意图、约定、命令、红线），不写会随代码漂移的细节。

## 2. 钩子：`.claude/hooks/`（注册在 `.claude/settings.json`）

| 钩子 | 事件 | 作用 |
| --- | --- | --- |
| `session-start.mjs` | SessionStart (`startup\|clear\|compact`) | 注入 `using-superpowers` 引导 + 当前 changes/specs 快照 + 验证命令。让技能在每个新会话自动生效。 |
| `guard-bash.mjs` | PreToolUse (`Bash`) | 拦截高危命令：递归删除根目录/主目录、force push、`git reset --hard`、`git clean -f`、远程脚本直接管道给 shell、破坏性 DDL、磁盘破坏命令、fork bomb。 |
| `verify-on-stop.mjs` | Stop | 回合结束前运行 `scripts/verify.mjs --quiet`；失败则 `decision: block`，把失败输出反馈给 agent 继续修复。`stop_hook_active` 时放行，避免死循环。 |

所有钩子用 Node 编写（无需 bash/cmd 兼容层），输入从 stdin 读取 JSON，输出遵循 Claude Code hooks 协议。

调试与逃生：

- 跳过 Stop 验证：`HARNESS_SKIP_VERIFY=1`。
- 手动触发验证：`node scripts/verify.mjs`。
- 钩子报错不会破坏会话；先在终端里单独运行脚本验证输出。

## 3. 统一验证：`scripts/verify.mjs`

把项目的反馈回路收敛成一个命令，`npm run verify`、Stop hook、CI 都调用它：

1. `node --test`（单元测试）
2. `openspec validate --all --strict --no-interactive`（规格与变更校验）

新增检查（lint、类型检查、构建等）时，在 `verify.mjs` 里追加一步即可；所有入口自动获得新检查。

## 4. 权限与安全边界：`.claude/settings.json`

- `permissions.allow`：低风险常用命令（测试、验证、git 只读与提交等）免确认。
- `permissions.deny`：禁止读取 `.env`、`.env.*`、`secrets/**`。
- 规则：未经用户明确要求，不改动 hooks、settings、verify 脚本来绕过检查。

## 扩展建议

- **加护栏**：在 `guard-bash.mjs` 的 `rules` 里增加 `{ pattern, test?, reason }`，只拦高信号、不可逆的命令。
- **加验证**：在 `scripts/verify.mjs` 中追加检查步骤，保持快速（Stop hook 每次结束都会跑）。
- **加技能**：把新技能放到 `.claude/skills/<name>/SKILL.md`，注明 `name` 与 `description`（何时触发）。
- **换技术栈**：替换 `src/`、`tests/` 与 `verify.mjs` 中的测试命令即可，其余三层结构保持不变。
