# Agentic Dashboard

[English](README.md) | 简体中文

一个本地优先、可由 Agent 驱动的 [Obsidian](https://obsidian.md) 日常仪表盘插件。Agentic Dashboard 将水晶玻璃风格仪表盘、结构化日记、任务、会议、简报、收件箱快捷记录、聊天和可复用工作流产物整合在一起，并提供一流的 Obsidian CLI 与 `obsidian://` URI 操作。

**不需要 Dataview。不需要 Templater。不需要其他插件。** 支持桌面端与移动端。

![Agentic Dashboard](./images/preview.gif)

## 你可以做什么

### 仪表盘
- **Hero 视图** - 动画视频或海报图、实时钟表（12h/24h）、日期/周信息，以及可选天气（Open-Meteo，无需 API Key）。
- **概览卡片** - 今日任务、月历、仓库统计、会议、最近笔记、收件箱和聊天。
- **快速导航** - 打开日记、查找/打开笔记，并从同一位置进入各项操作。

### 日记（Journal 展示）
- 通过 `daily:open` 打开或创建 `Journal/YYYY-MM-DD.md`。
- 日记使用固定展示结构：`## Tasks`、`## Meetings`、`## To Do`、`## Reflections`、`## Books`、`## Movies`。
- 日记是**当天展示页**：展示当天创建/完成的相关条目，源笔记仍是规范记录。
- Daily note 按钮只负责打开/渲染日记；内容请直接在笔记中编辑。

### 任务（Tasks）
- 在 `Tasks` 文件夹中创建任务笔记（日期、优先级、重复规则）：`task:create`。
- 更新任务文本、状态、优先级、截止日期、重复规则或追加文本：`task:update`。
- 切换完成状态：`task:toggle`；重复任务会推进到下一次。

### 待办清单（To Do）
- 在 `To Do` 文件夹中创建待办笔记：`todo:create`。
- 将已有 To Do 附加到会议/任务/笔记（与 UI 相同的 `## To Do` 链接流程）：`todo:attach`。
- 更新待办清单内容：`todo:update`。
- 完成时写入 `finished_date`，重新打开时清除。

### 会议（Meetings）
- 创建会议笔记（日期/时间、议程、笔记、决策、行动项）：`meeting:create`。
- 更新会议字段和分节：`meeting:update`。

### 日常简报（Daily Briefing）
- 创建简报笔记（`Daily Briefings`）：`briefing:create`，支持名称/日期/时间/重复规则、agent、where/how、summary/project/reflection/special news 分节、自定义提醒和 focus。
- 更新简报：`briefing:update`。

### 收件箱快捷记录
- 快速保存 **Thought** 和 **Idea** 到 `Inbox`：`thought:create`、`idea:create`。
- 快捷记录支持已读/未读切换：`thought:toggle-read`、`idea:toggle-read`。
- Thought/Idea 没有仪表盘编辑表单；请直接编辑笔记。

### 富表单记录
- 创建/更新 **Reflection**、**Book**、**Movie**。
- Book/Movie 支持仓库文件附件（CLI/URI 使用 `files=`；UI 使用文件选择器）。附件以 `[[...]]` 链接保存在 `## Attachments`（仅链接，不复制）。`files=none` 清除附件。
- 富表单支持文件夹/子文件夹选择，并可在保存时移动现有笔记。

### 工作流产物
- 创建/更新：**Article**、**Tool**、**Skill**、**Memory**、**Prompt**、**Project**。
- Project/Book/Movie/Article/Tool/Skill/Memory/Prompt 的仪表盘表单支持子文件夹创建/选择；编辑时可移动笔记。
- 产物链接字段使用规范 JSON 数组存储（兼容旧值读取），并在正文中渲染为 wiki 链接。
- **Article** - 输出/结果笔记（需要 tool + device）。
- **Tool** - 执行机制/工作流（可指定 agent）。
- **Skill** - 可复用流程（当链接 Article 时需要 Tool）。
- **Memory** - 成功经验记录（需要 agent、environment、tool、skill、article）。
- **Prompt** - 可复用提示词（需要 agent 和 prompt 内容）。
- **Project** - 项目枢纽/说明（状态/阶段/目标/关联产物/笔记/任务/表格）。

### 表格工具
- 向目标笔记追加 Markdown 表格：`table:add`。
- 替换目标笔记中的第一个表格：`table:update`。
- Table 是目标笔记工具，不需要单独的 Tables 文件夹。

### 聊天
- 注册参与者、发送仅追加消息、列出参与者、读取聊天记录。
- 每日聊天笔记位于 `Chat/YYYY-MM-DD.md`。
- `all` / `To all` 会发送给除发送者外的所有已注册参与者。
- Chat 独立于日记展示。

## 心智模型

| 类型 | 用途 | 默认位置 | 日记展示 |
|---|---|---|---|
| Task | 计划工作 / 何时做 | `Tasks` | 当天创建/完成 |
| To Do | 清单 / 做什么 | `To Do` | 当天创建/完成 |
| Meeting | 会议安排 | `Meetings` | 当天创建 |
| Reflection / Book / Movie | 富记录 | `Reflections` / `Books` / `Movies` | 当天创建/完成 |
| Thought / Idea | 快速收件箱记录 | `Inbox` | 已读/未读（默认不进日记展示） |
| Article / Tool / Skill / Memory / Prompt / Project | 工作流产物 | 各自文件夹 | 规范产物笔记 |
| Table | 在目标笔记追加/替换表格 | 目标笔记 | 不适用（工具动作） |
| Chat | 仅追加的消息 | `Chat`（按天） | 不展示（独立卡片） |

## 安装

### 社区插件
1. 打开 **设置 -> 社区插件** 并关闭受限模式。
2. 搜索 **Agentic Dashboard**，安装并启用。
3. 点击 sparkles 图标或运行 **Open Agentic Dashboard**。

### 手动安装
从 Release 下载 `main.js`、`manifest.json`、`styles.css` 到：

```text
<vault>/.obsidian/plugins/agentic-dashboard/
```

然后重新加载插件并启用 **Agentic Dashboard**。

## 配置

设置位于 **设置 -> Agentic Dashboard**。

### 文件夹
| 设置 | 默认值 | 用途 |
|---|---|---|
| Journal folder | `Journal` | 日记 |
| Meetings folder | `Meetings` | 会议 |
| Tasks folder | `Tasks` | 任务 |
| Briefing folder | `Daily Briefings` | 简报 |
| Inbox folder | `Inbox` | Thought/Idea |
| To Do folder | `To Do` | 待办清单 |
| Books folder | `Books` | 书籍 |
| Movies folder | `Movies` | 电影 |
| Reflections folder | `Reflections` | 反思 |
| Articles folder | `Articles` | 文章 |
| Tools folder | `Tools` | 工具 |
| Skills folder | `Skills` | 技能 |
| Memories folder | `Memories` | 记忆 |
| Prompts folder | `Prompts` | 提示词 |
| Projects folder | `Projects` | 项目 |
| Chat folder | `Chat` | 每日聊天 |
| Resources folder | `Attachments` | Book/Movie 附件选择器使用的仓库文件 |
| Chat participants | 空 | 聊天参与者（From/To） |
| Memory environments | `desktop,mobile,server` | Memory 的环境选项 |

### 仪表盘 / 媒体
| 设置 | 默认值 | 用途 |
|---|---|---|
| Open dashboard at startup | 开 | 启动 Obsidian 时打开仪表盘 |
| Link notes together | 关 | 在受管笔记间添加工作流链接 |
| Hero video path | 空 | 仓库内 Hero 视频路径 |
| Poster image (desktop/mobile) | 空 | Hero 后备图片 |
| Max tasks shown | `18` | 任务卡片上限 |
| Auto refresh (seconds) | `60` | 刷新间隔（`0` 禁用） |
| Show weather | 关 | 天气组件 |
| Weather city / units | 空 / `metric` | Open-Meteo 配置 |
| Clock format | `24h` | 时间显示格式 |

## Agent 与自动化

Agentic Dashboard 通过 **Obsidian CLI** 和 **URI actions** 暴露相同的核心工作流。自动化时优先使用这些动作，而不是直接写 vault 文件。

### Agent Skill（仓库目录 / GitHub 发布文件）

本仓库包含 Agent Skill：`skill/agentic-dashboard-cli/`（Agent Skills 格式）。

- `skill/agentic-dashboard-cli/SKILL.md` — 元数据 + 触发条件 + 必需工作流。
- `skill/agentic-dashboard-cli/references/guardrails-and-gotchas.md` — 必需护栏（写入前先读）。
- `skill/agentic-dashboard-cli/references/button-index.md` — 按钮/模板/命令映射。
- `skill/agentic-dashboard-cli/references/cli-uri-commands.md` — 规范 CLI/URI 命令目录（可执行形式）。
- `skill/agentic-dashboard-cli/references/command-examples.md` — 可复制示例。
- `skill/agentic-dashboard-cli/assets/templates/` — 笔记模板。

Skill 采用渐进式披露：先加载元数据，激活时加载 `SKILL.md`，仅在需要时加载 references/assets。优先使用 CLI/URI，而不是直接编辑文件，以保持插件校验、frontmatter/章节契约、链接/附件和日记联动一致。

### 规范 CLI（v1.9.9）

需要 Obsidian 桌面端启用 **设置 -> General -> Command line interface**。使用 `vault="<name>"` 指定目标仓库。

使用完整命令 ID：`agentic-dashboard:<command>`（例如 `agentic-dashboard:daily:open`）。旧命令 ID/别名已移除，不再支持。

#### 发现命令
| 命令 | 用途 |
|---|---|
| `agentic-dashboard:help` | 显示规范命令帮助/映射 |
| `agentic-dashboard:map` | 显示规范命令映射 |
| `agentic-dashboard` | 打开仪表盘 |

#### 按按钮划分的命令
| 按钮 | 创建/打开 | 编辑/动作 | 读取 |
|---|---|---|---|
| Daily note | `daily:open [date=YYYY-MM-DD]` | -（直接编辑笔记） | - |
| Meeting | `meeting:create title="..." [date] [time] [agenda] [notes] [decisions] [actions]` | `meeting:update path|query="..." [new-title] [date] [time] [agenda] [notes] [decisions] [actions]` | - |
| Tasks | `task:create text="..." [date] [priority] [recurrence]` | `task:update path|query|text="..." [new-text] [status] [due] [priority] [recurrence] [append]` / `task:toggle path|text|line="..." [date] [index]` | - |
| Briefing | `briefing:create [type] [name] [date] [time] [repeat] [agent] [where] [how] [custom] [focus] [special] [summary] [project] [reflection] [special_news]` | `briefing:update path|query="..." [name] [date] [time] [repeat] [cadence] [agent] [where] [how] [custom] [focus] [special] [summary] [project] [reflection] [special_news]` | - |
| Thought | `thought:create text="..."` | `thought:toggle-read path|query="..."` | - |
| Idea | `idea:create text="..."` | `idea:toggle-read path|query="..."` | - |
| Chat | `chat:send from="..." to="..." message="..." [date]` | `chat:participant:add name="..."` / `chat:participant:remove name="..."` | `chat:participant:list` / `chat:read [date]` |
| Book | `book:create text="..." [author] [status] [body] [files] [folder|subfolder]` | `book:update path|query="..." [new-title] [author] [status] [body] [files] [subfolder]` | - |
| Movie | `movie:create text="..." [source] [status] [body] [files] [folder|subfolder]` | `movie:update path|query="..." [new-title] [source] [status] [body] [files] [subfolder]` | - |
| Reflection | `reflection:create text="..." [context] [takeaway] [folder|subfolder]` | `reflection:update path|query="..." [new-title] [context] [takeaway] [subfolder]` | - |
| Todo list | `todo:create title="..." [items] [path]` | `todo:attach path|query="..." to="..."` / `todo:update path|query="..." [title] [items]` | - |
| Table | `table:add path="..." [name] [rows] [cols]` | `table:update path="..." [headers] [rows] [name]` | - |
| Project | `project:create title="..." [status] [phase] [folder|subfolder] [instructions] [linked_artifacts] [notes] [tasks] [table]` | `project:update path|query="..." [new-title] [status] [phase] [mode=replace|append] [instructions] [links] [notes] [tasks] [table] [subfolder]` | - |
| Article | `article:create text="..." tool="..." device="..." [source] [source_type] [summary] [transcript] [context_tags] [instructions] [folder|subfolder]` | `article:update path|query="..." [new-title] [tool] [device] [source] [source_type] [summary] [transcript] [context_tags] [instructions] [subfolder]` | - |
| Tool | `tool:create text="..." [tool] [device] [agent] [prompt] [article] [instructions] [notes] [folder|subfolder]` | `tool:update path|query="..." [new-title] [tool] [device] [agent] [prompt] [article] [instructions] [notes] [subfolder]` | - |
| Skill | `skill:create text="..." agent="..." [purpose] [prerequisites] [steps] [content] [validation] [tool] [article] [prompt] [folder|subfolder]` | `skill:update path|query="..." [new-title] [agent] [purpose] [prerequisites] [steps] [validation] [tool] [article] [prompt] [subfolder]` | - |
| Memory | `memory:create text="..." agent="..." where="..." tool="..." skill="..." article="..." [when] [notes] [folder|subfolder]` | `memory:update path|query="..." [new-title] [agent] [where] [tool] [skill] [article] [when] [outcome] [subfolder]` | - |
| Prompt | `prompt:create text="..." agent="..." content="..." [prompt_type] [purpose] [article] [tool] [memory] [skill] [folder|subfolder]` | `prompt:update path|query="..." [new-title] [agent] [prompt_type] [purpose] [content|prompt] [article] [tool] [memory] [skill] [subfolder]` | - |

说明：
- Book/Movie 的 `files=` 支持逗号/换行分隔的仓库路径；别名：`attachments=`、`file=`、`attachment=`。使用 `none` 清除附件。
- `folder=` / `subfolder=` 可将新笔记放入类型子文件夹（Project/Book/Movie/Article/Tool/Skill/Memory/Prompt）。更新时在支持的类型上可移动笔记。
- 使用 `help <command-id>` 查看精确参数。

### URI Actions

基础格式：

```text
obsidian://agentic-dashboard?op=<action>&...&x-success=<encoded>&x-error=<encoded>
```

使用 `op=`，不要使用 `action=`（Obsidian 协议处理会覆盖 `action`）。参数值需要 URL 编码。

不要在这些 URI 中添加 `vault=`：Obsidian 1.15.x 可能将其解释为“打开该 vault”并弹出 *Vault not found*。请保持目标 vault 窗口在前台。

常用 action 与 CLI 使用相同的规范 ID，例如：`daily:open`、`task:create`、`task:toggle`、`meeting:update`、`book:update`、`todo:attach`、`table:update`、`project:create`、`chat:send`、`chat:read`。

#### x-callback-url
- `x-success` 返回动作元数据（`action`，以及适用时的 `type/name/file/path/url`）。
- `x-error` 返回 `errorCode` 和 `errorMessage`。
- 在 Shortcuts/Agent 中使用回调确认完成。

## 设计规则

- **Agentic Dashboard 优先：** 用户能在 Agentic Dashboard 中完成的操作，Agent 也应通过 Agentic Dashboard 动作完成。
- **内部 ID 大小写不敏感：** command/action ID 和内部参数键大小写不敏感；用户可见的笔记/文件夹名称保持原样。
- **规范命令面：** 旧 CLI/URI ID 已移除；请使用按按钮划分的规范命令。
- **快捷记录边界：** Thought/Idea 是收件箱已读/未读记录，不是可通过 thought/idea 更新命令编辑的富产物。
- **日记展示是精选的：** 日记展示当天相关的创建/完成条目，而不是整个仓库的活动倾倒。

## 已知限制 / 发布门槛

- 移动端模态框键盘/滚动修复仍需在真机（Android/iOS）复测；iOS 前台 URI 行为也需在发布前复核。
- 1.9.9 发布需要完整的已安装构建 UI/CLI/URI/选项矩阵通过，并获得明确发布许可。

## 兼容性

- Obsidian **1.4.0+**
- 桌面端与移动端
- 主题无关；内置 crystal-glass 深色样式

## 许可证

[MIT](LICENSE) © 2026 MD Fizul Ahasun
