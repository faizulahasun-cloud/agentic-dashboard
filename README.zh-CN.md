# Agentic Dashboard

[English](README.md) | 简体中文

一个本地优先、面向 Agent 的 [Obsidian](https://obsidian.md) 每日仪表盘插件。Agentic Dashboard 将水晶玻璃风格仪表盘、结构化每日笔记、任务、会议、简报、收件箱捕获和可复用工作流工件整合在一起，并提供一等的 Obsidian CLI 与 `obsidian://` URI 自动化入口。

**无需 Dataview。无需 Templater。无需其他插件。** 支持桌面端与移动端。

![Agentic Dashboard](./images/preview.gif)

## 功能概览

### 仪表盘
- **Hero 视图** — 支持视频或封面图、实时时钟（12h/24h）、日期/周信息，以及可选天气芯片（Open-Meteo，无需 API Key）。
- **概览卡片** — 今日任务、月历、Vault 统计、会议、最近笔记、收件箱。
- **快速导航** — 从仪表盘直接创建/打开每日笔记、查找笔记、执行常用动作。

### 每日笔记（Journal 展示面）
- 在 `Journal/YYYY-MM-DD.md` 创建或打开每日笔记。
- 每日笔记使用规范模板，包含：`## Tasks`、`## Meetings`、`## To Do`、`## Reflections`、`## Books`、`## Movies`。
- 每日笔记是**当天展示面**：展示当天创建/结束的相关条目（按当前工作流规则），源笔记仍是规范记录。

### Tasks（任务）
- 将快速任务添加到每日笔记 `## Tasks`（兼容路径）。
- 在 `Tasks` 文件夹创建独立任务笔记，支持日期、优先级、重复规则。
- 通过 CLI/URI 切换任务完成状态；任务笔记 frontmatter 状态同步，重复任务会推进。
- 更新任务文本、状态、优先级、到期/计划/开始日期、重复规则和追加内容。

### To Do（待办清单）
- 在专用 `To Do` 文件夹创建 To Do 笔记。
- 更新 To Do 状态、标题、清单项（`append` 或 `replace`）。
- 完成时写入 `finished_date`；重新打开时清除。
- **Task vs To Do：** Task = 计划/何时做；To Do = 清单/要做什么。

### Meetings（会议）
- 创建会议笔记，支持日期/时间、议程、备注、决策、行动项。
- 通过 `append` 或 `replace` 模式更新会议字段与章节。
- 当天创建的会议会出现在每日展示面中。

### Daily Briefing（简报）
- 在 `Daily Briefings` 中创建简报笔记，支持 cadence 及结构化字段（agent、where、how、summary、project_status、reflection、special_news、custom_reminder、focus）。

### Inbox 快速捕获
- 快速捕获 **Thought** 和 **Idea** 到 `Inbox`。
- 快速捕获是 read/unread 收件箱项；通过 `inbox-toggle-read` 切换已读/未读。
- Thought/Idea 不通过 thought/idea 更新命令作为富文本工件编辑。

### Rich Captures（富表单捕获）
- 创建并更新 **Reflection**、**Book**、**Movie**、**To Watch** 结构化笔记。
- 富捕获更新支持状态和类型字段（如 takeaway、author、source）。

### Workflow Artifacts（工作流工件）
- 创建并更新工件笔记：**Article**、**Tool**、**Skill**、**Memory**、**Prompt**、**Project**。
- 面向 Agent 工作流设计：
  - **Article** — 输出/结果笔记。
  - **Tool** — 执行机制/使用的工具流程。
  - **Skill** — 可复用步骤流程。
  - **Memory** — 成功工作记录（何时、何地、用哪个 skill/tool/article，结果如何）。
  - **Prompt** — 可复用提示词工件。
  - **Project** — 项目枢纽/指令笔记。

### Table 工具
- 将 Markdown 表格追加到目标笔记（`table-add`）。
- Table 是目标笔记工具，不需要独立 Tables 文件夹。

### Chatbox（聊天框）
- 通过专用仪表盘弹窗发送仅追加聊天消息（From、To、纯文本消息）。
- 独立 Chatbox 注册表：参与者名称在 chatbox 设置/弹窗中管理（不复用 Tool/Skill/Memory/Prompt 的 agent 标签）。
- 聊天按天存储在 chat 文件夹（`Chat/YYYY-MM-DD.md`），最新消息在顶部。
- `To all` 发送给除发送者外的所有已注册名称。
- Chat 独立于每日展示面；仪表盘聊天卡片按现有仪表盘刷新/计时器更新。

## 心智模型

| 类型 | 用途 | 默认位置 | 每日展示 |
|---|---|---|---|
| Task | 计划工作 / 何时做 | `Tasks`（+ 每日 `## Tasks` 兼容添加） | 当天创建/结束 |
| To Do | 清单 / 做什么 | `To Do` | 当天创建/结束 |
| Meeting | 会议安排 | `Meetings` | 当天创建 |
| Reflection / Book / Movie | 富表单记录 | `Reflections` / `Books` / `Movies` | 当天创建/结束 |
| Thought / Idea | 快速收件箱捕获 | `Inbox` | 收件箱 read/unread（默认不进每日展示） |
| Article / Tool / Skill / Memory / Prompt / Project | 工作流工件 | 各自文件夹 | 规范工件笔记 |
| Table | 向目标笔记追加表格 | 目标笔记 | N/A（工具动作） |
| Chat | 仅追加的用户/Agent 消息 | `Chat`（按天笔记） | 否（独立聊天卡片） |

## 安装

### 社区插件
1. 打开 **设置 → 社区插件**，关闭受限模式。
2. 浏览并搜索 **Agentic Dashboard**，安装并启用。
3. 点击功能区 sparkles 图标，或运行 **Open Agentic Dashboard**。

### 手动安装
从 Release 下载 `main.js`、`manifest.json`、`styles.css` 到：

```text
<vault>/.obsidian/plugins/agentic-dashboard/
```

然后重新加载插件并启用 **Agentic Dashboard**。

## 配置

设置位置：**设置 → Agentic Dashboard**。

### 文件夹
| 设置 | 默认值 | 用途 |
|---|---|---|
| Journal folder | `Journal` | 每日笔记 |
| Meetings folder | `Meetings` | 会议笔记 |
| Tasks folder | `Tasks` | 任务笔记 |
| Briefing folder | `Daily Briefings` | 简报笔记 |
| Inbox folder | `Inbox` | Thought/Idea 捕获 |
| To Do folder | `To Do` | To Do 清单笔记 |
| Books folder | `Books` | 书籍笔记 |
| Movies folder | `Movies` | 电影笔记 |
| Reflections folder | `Reflections` | 反思笔记 |
| Articles folder | `Articles` | 文章笔记 |
| Tools folder | `Tools` | 工具笔记 |
| Skills folder | `Skills` | 技能笔记 |
| Memories folder | `Memories` | 记忆笔记 |
| Prompts folder | `Prompts` | Prompt 笔记 |
| Projects folder | `Projects` | 项目笔记 |
| Chat folder | `Chat` | 按天聊天笔记 |
| Chat participants | 空 | Chatbox 注册名称（From/To 注册表） |

### 仪表盘 / 媒体
| 设置 | 默认值 | 用途 |
|---|---|---|
| Open dashboard at startup | 开启 | 启动 Obsidian 时打开仪表盘 |
| Link notes together | 关闭 | 在受管笔记间添加工作流链接 |
| Hero video path | 空 | Vault 相对路径 Hero 视频 |
| Poster image (desktop/mobile) | 空 | Hero 回退图片 |
| Max tasks shown | `18` | 任务卡片显示上限 |
| Auto refresh (seconds) | `60` | 刷新间隔（`0` 禁用） |
| Show weather | 关闭 | 天气芯片 |
| Weather city / units | 空 / `metric` | Open-Meteo 天气配置 |
| Clock format | `24h` | Hero/仪表盘时间显示（`24h` 或 `12h`） |

## Agent 与自动化

Agentic Dashboard 通过 **Obsidian CLI** 和 **URI actions** 暴露同一套核心工作流。自动化应优先使用这些动作，而不是直接写 Vault 文件。

### Obsidian CLI

需要 Obsidian 桌面端启用 **设置 → General → Command line interface**。使用 `vault="<name>"` 指定目标 Vault。

| 命令 | 用途 | 关键参数 |
|---|---|---|
| `agentic-dashboard` | 打开仪表盘 | — |
| `new-daily` | 创建/打开每日笔记 | `date?` |
| `add-task` | 向每日 `## Tasks` 添加任务（兼容） | `text`, `date?`, `priority?`, `recurrence?` |
| `task` | 创建任务笔记 | `text`, `date?`, `priority?`, `recurrence?` |
| `toggle-task` | 切换任务完成 | `text?`, `path?`, `date?`, `index?` |
| `update-task` | 更新任务 | `query/path/text...`, `new-text?`, `status?`, `priority?`, `due?`, `recurrence?`, `append?` |
| `todo` | 创建 To Do 或追加到目标 | `title/text`, `items?`, `path?` |
| `update-todo` | 更新 To Do | `query/path`, `status?`, `new-title?`, `items?`, `mode=append\|replace?` |
| `meeting` | 创建会议 | `title`, `date?`, `time?`, `agenda?`, `notes?`, `decisions?`, `actions?` |
| `update-meeting` | 更新会议 | `query/path`, `new-title?`, `time?`, `agenda?`, `notes?`, `decisions?`, `actions?`, `mode?` |
| `daily-briefing` | 创建简报 | `cadence?`, `agent?`, `where?`, `how?`, `summary?`, `project_status?`, `reflection?`, `special_news?`, `custom_reminder?`, `focus?` |
| `chat` | 发送仅追加聊天消息 | `from`, `to`, `message`, `date?`（`To all` = 除发送者外所有已注册名称） |
| `capture` | 创建捕获/工件 | `text`, `type?`, 类型字段 |
| `inbox-toggle-read` | 切换 thought/idea read/unread | `query?`, `path?` |
| `update-capture` | 通用捕获更新 | `query/path`, `type?`, 字段（不支持 todo/task/meeting/briefing/daily/table） |
| `update-<type>` | 类型化捕获/工件更新 | `update-reflection`, `update-book`, `update-movie`, `update-to-watch`, `update-article`, `update-tool`, `update-skill`, `update-memory`, `update-prompt`, `update-project` |
| `table-add` | 向目标笔记追加表格 | `path`, `name?`, `rows?`, `cols?` |
| `open-note` | 按路径打开笔记 | `path` |
| `find-note` | 按查询查找/打开笔记 | `query` |

### URI Actions

基础格式：

```text
obsidian://agentic-dashboard?op=<action>&...&x-success=<encoded>&x-error=<encoded>
```

使用 `op=`，不要使用 `action=`（Obsidian 协议处理会覆盖 `action`）。参数值需 URL 编码。

常用 action：`open-dashboard`, `new-daily`, `add-task`, `task`, `toggle-task`, `update-task`, `todo`, `update-todo`, `meeting`, `update-meeting`, `daily-briefing`, `chat`（`chat-send`/`send-chat`/`chatbox` 别名）, `capture`, `inbox-toggle-read`, `update-capture`, `update-reflection`, `update-book`, `update-movie`, `update-to-watch`, `update-article`, `update-tool`, `update-skill`, `update-memory`, `update-prompt`, `update-project`, `table-add`, `open-note`, `find-note`。

#### x-callback-url
- `x-success` 返回动作元数据（`action`，以及适用时的 `type/name/file/path/url`）。
- `x-error` 返回 `errorCode` 和 `errorMessage`。
- 在 Shortcuts/Agent 自动化中使用回调确认完成状态。

## 设计规则

- **Agentic Dashboard 优先：** 用户能通过 Agentic Dashboard 完成的操作，Agent 也应通过 Agentic Dashboard 动作完成。
- **内部 ID 大小写不敏感：** command/action ID 和内部参数键大小写不敏感；用户可见笔记/文件夹名称保留原始大小写。
- **Quick Capture 边界：** Thought/Idea 是收件箱 read/unread 捕获，不通过 thought/idea 更新命令作为富工件编辑。
- **更新边界：** `update-capture` 拒绝 todo/task/meeting/briefing/daily/table；请使用对应专用命令。
- **Daily 展示面是精选视图：** 每日笔记展示当天相关的创建/结束条目，而不是 Vault 全量活动。

## 兼容性

- Obsidian **1.4.0+**
- 桌面端与移动端
- 主题无关；内置 crystal-glass 暗色风格

## 许可证

[MIT](LICENSE) © 2026 MD Fizul Ahasun
