# Agentic Dashboard

English | [简体中文](README.zh-CN.md)

A local-first, agent-ready daily dashboard for [Obsidian](https://obsidian.md). Agentic Dashboard combines a crystal-glass dashboard view, structured daily notes, tasks, meetings, briefings, inbox captures, chat, and reusable workflow artifacts - with first-class Obsidian CLI and `obsidian://` URI actions.

**No Dataview. No Templater. No external plugins required.** Works on desktop and mobile.

![Agentic Dashboard](./images/preview.gif)

## What You Can Do

### Dashboard
- **Hero view** - animated video or poster image, live clock (12h/24h), date/week, and optional weather chip (Open-Meteo, no API key).
- **At-a-glance cards** - today's tasks, monthly calendar, vault stats, meetings, recent notes, inbox, and chat.
- **Fast navigation** - open daily notes, find/open notes, and jump into dashboard actions from one place.

### Daily Notes (Journal Showcase)
- Open or create the daily note in `Journal/YYYY-MM-DD.md` (`daily:open`).
- Daily notes use a canonical showcase layout with sections: `## Tasks`, `## Meetings`, `## To Do`, `## Reflections`, `## Books`, `## Movies`.
- The daily note is a **day showcase**: it surfaces items created/ended that day (per workflow rules), while the source notes remain the canonical records.
- The Daily note button opens/renders the note; edit the note directly in Obsidian.

### Tasks
- Create dedicated task notes in the `Tasks` folder with date, priority, and recurrence (`task:create`).
- Update task text, status, priority, due date, recurrence, and appended text (`task:update`).
- Toggle task completion (`task:toggle`); recurring tasks advance to the next occurrence.

### To Do (Inventory Checklist)
- Create To Do notes in the `To Do` folder (`todo:create`).
- Attach an existing To Do note to a meeting/task/note using the same `## To Do` link flow as the UI (`todo:attach`).
- Update To Do checklist content (`todo:update`).
- Completing a To Do sets `finished_date`; reopening clears it.

### Meetings
- Create meeting notes with date/time, agenda, notes, decisions, and action items (`meeting:create`).
- Update meeting fields and sections (`meeting:update`, replace by default for section content).

### Daily Briefing
- Create briefing notes in `Daily Briefings` (`briefing:create`) with cadence/name, date/time, repeat rule, agent, where/how, summary/project/reflection/special-news sections, custom reminder, and focus.
- Update existing briefing notes (`briefing:update`).

### Inbox Quick Captures
- Capture **Thought** and **Idea** quickly into `Inbox` (`thought:create`, `idea:create`).
- Quick captures are read/unread inbox items; toggle read/unread (`thought:toggle-read`, `idea:toggle-read`).
- Thought/Idea are quick captures (no dashboard edit form); edit the note directly in Obsidian.

### Rich Captures
- Create and update structured notes for **Reflection**, **Book**, and **Movie**.
- Book/Movie support vault file attachments (`files=` in CLI/URI; picker in UI). Attachments are stored as `[[...]]` links in `## Attachments` (link-only, no copy). `files=none` clears attachments.
- Rich captures support folder/subfolder placement and moving existing notes between subfolders or back to the type root.

### Workflow Artifacts
- Create and update artifact notes: **Article**, **Tool**, **Skill**, **Memory**, **Prompt**, **Project**.
- Folder/subfolder create/select is available in dashboard modals for Project/Book/Movie/Article/Tool/Skill/Memory/Prompt; existing notes can be moved on save.
- Artifact note-link fields use canonical JSON-array storage (with backward-compatible reads for legacy values) and render as wiki links in note bodies.
- **Article** - output/result note (requires tool + device).
- **Tool** - execution mechanism/workflow (agent-aware).
- **Skill** - repeatable procedure (tool required when article is linked).
- **Memory** - successful-works record (requires agent, environment, tool, skill, article).
- **Prompt** - reusable prompt artifact (requires agent and prompt content).
- **Project** - project hub/instructions (status/phase/instructions/linked artifacts/notes/tasks/table).

### Table Tool
- Append a markdown table to a target note (`table:add`).
- Replace the first table in a target note (`table:update`).
- Table is a target-note tool; it does not require a dedicated tables folder.

### Chatbox
- Register participants, send append-only chat messages, list participants, and read chat notes.
- Per-day chat notes under `Chat/YYYY-MM-DD.md`.
- `To all` / `all` sends to all registered participants except the sender.
- Chat is separate from the daily showcase.

## Mental Model

| Type | Purpose | Default location | Daily showcase |
|---|---|---|---|
| Task | Scheduled work / when | `Tasks` | Created/ended that day |
| To Do | Checklist / what | `To Do` | Created/ended that day |
| Meeting | Scheduled meeting | `Meetings` | Created that day |
| Reflection / Book / Movie | Rich-form records | `Reflections` / `Books` / `Movies` | Created/ended that day |
| Thought / Idea | Quick inbox capture | `Inbox` | Read/unread inbox (not daily showcase by default) |
| Article / Tool / Skill / Memory / Prompt / Project | Workflow artifacts | Dedicated folders | Canonical artifact notes |
| Table | Append/replace table in target note | Target note | N/A (tool action) |
| Chat | Append-only agent/user messages | `Chat` (per-day notes) | No (separate chat card) |

## Install

### Community Plugins
1. Open **Settings -> Community plugins** and turn Restricted mode off.
2. Browse for **Agentic Dashboard**, install, and enable it.
3. Click the sparkles ribbon icon or run **Open Agentic Dashboard**.

### Manual Install
Download `main.js`, `manifest.json`, and `styles.css` from a release into:

```text
<vault>/.obsidian/plugins/agentic-dashboard/
```

Then reload plugins and enable **Agentic Dashboard**.

## Configuration

Settings are under **Settings -> Agentic Dashboard**.

### Folders
| Setting | Default | Purpose |
|---|---|---|
| Journal folder | `Journal` | Daily notes |
| Meetings folder | `Meetings` | Meeting notes |
| Tasks folder | `Tasks` | Task notes |
| Briefing folder | `Daily Briefings` | Briefing notes |
| Inbox folder | `Inbox` | Thought/Idea captures |
| To Do folder | `To Do` | To Do checklist notes |
| Books folder | `Books` | Book notes |
| Movies folder | `Movies` | Movie notes |
| Reflections folder | `Reflections` | Reflection notes |
| Articles folder | `Articles` | Article notes |
| Tools folder | `Tools` | Tool notes |
| Skills folder | `Skills` | Skill notes |
| Memories folder | `Memories` | Memory notes |
| Prompts folder | `Prompts` | Prompt notes |
| Projects folder | `Projects` | Project notes |
| Chat folder | `Chat` | Per-day chat notes |
| Resources folder | `Attachments` | Vault files used by Book/Movie attachment picker |
| Chat participants | empty | Registered chatbox names (From/To registry) |
| Memory environments | `desktop,mobile,server` | Environment options for Memory notes |

### Dashboard / Media
| Setting | Default | Purpose |
|---|---|---|
| Open dashboard at startup | on | Open dashboard on Obsidian start |
| Link notes together | off | Add workflow links between managed notes |
| Hero video path | empty | Vault-relative hero video |
| Poster image (desktop/mobile) | empty | Fallback hero image |
| Max tasks shown | `18` | Task card cap |
| Auto refresh (seconds) | `60` | Refresh interval (`0` disables) |
| Show weather | off | Weather chip |
| Weather city / units | empty / `metric` | Open-Meteo weather config |
| Clock format | `24h` | Hero/dashboard time display (`24h` or `12h`) |

## Agent & Automation

Agentic Dashboard exposes the same core workflow through **Obsidian CLI** and **URI actions**. For automation, prefer these actions over direct vault-file writes.

### Agent skill (GitHub release asset / repo folder)

This repo ships an Agent Skill at `skill/agentic-dashboard-cli/` (Agent Skills format).

- `skill/agentic-dashboard-cli/SKILL.md` — metadata + trigger + required workflow.
- `skill/agentic-dashboard-cli/references/guardrails-and-gotchas.md` — required guardrails (read before writes).
- `skill/agentic-dashboard-cli/references/button-index.md` — button-to-command/template map.
- `skill/agentic-dashboard-cli/references/cli-uri-commands.md` — canonical CLI/URI command catalog (executable forms).
- `skill/agentic-dashboard-cli/references/command-examples.md` — copy/adapt examples.
- `skill/agentic-dashboard-cli/assets/templates/` — note templates.

The skill uses progressive disclosure: metadata is small, `SKILL.md` loads on activation, and references/assets load only when needed. Use CLI/URI commands instead of direct file edits so plugin validation, frontmatter/section contracts, links/attachments, and daily linking stay consistent.

### Canonical CLI (v1.9.8)

Requires Obsidian desktop with **Settings -> General -> Command line interface** enabled. Target a specific vault with `vault="<name>"`.

Use the full command ID as `agentic-dashboard:<command>` (for example `agentic-dashboard:daily:open`). Legacy command IDs/aliases were removed and are not supported.

#### Discovery
| Command | Purpose |
|---|---|
| `agentic-dashboard:help` | Show canonical command help/map |
| `agentic-dashboard:map` | Show canonical command map |
| `agentic-dashboard` | Open dashboard |

#### Per-button commands
| Button | Create/Open | Edit/Action | Read |
|---|---|---|---|
| Daily note | `daily:open [date=YYYY-MM-DD]` | - (edit the note directly) | - |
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

Notes:
- `files=` accepts comma/newline-separated vault paths for Book/Movie attachments; aliases: `attachments=`, `file=`, `attachment=`. Use `none` to clear.
- `folder=` / `subfolder=` place a new note under a type subfolder (Project/Book/Movie/Article/Tool/Skill/Memory/Prompt). On update, subfolder moves the note when supported.
- `meeting:update`, `briefing:update`, and artifact updates use `mode=replace` behavior unless documented otherwise.
- Use `help <command-id>` for the exact parameter list.

### URI Actions

Base format:

```text
obsidian://agentic-dashboard?op=<action>&...&x-success=<encoded>&x-error=<encoded>
```

Use `op=`, not `action=` (`action` is overwritten by Obsidian protocol handling). URL-encode parameter values.

Do **not** add `vault=` to these URIs: Obsidian 1.15.x can interpret it as "open that vault" and raise a *Vault not found* dialog. Keep the target vault's window focused instead.

Common actions use the same canonical IDs as CLI, for example: `daily:open`, `task:create`, `task:toggle`, `meeting:update`, `book:update`, `todo:attach`, `table:update`, `project:create`, `chat:send`, `chat:read`.

#### x-callback-url
- `x-success` receives action metadata (`action`, and when applicable `type/name/file/path/url`).
- `x-error` receives `errorCode` and `errorMessage`.
- Use callbacks to confirm completion in Shortcuts/agents.

## Design Rules

- **Agentic Dashboard first:** if a user can do it in Agentic Dashboard, agents should do it through Agentic Dashboard actions.
- **Case-insensitive internal IDs:** command/action IDs and internal param keys are case-insensitive; user-visible note/folder names keep their original casing.
- **Canonical command surface:** legacy CLI/URI IDs are removed; use canonical per-button commands.
- **Quick capture boundary:** Thought/Idea are inbox read/unread captures, not rich editable artifacts via thought/idea update commands.
- **Daily showcase is curated:** daily notes showcase the day’s relevant created/ended items, not a dump of all vault activity.

## Known Limitations / Release Gates

- Physical-phone keyboard/scroll retest is still required for mobile modal UX changes (Android/iOS), and iOS foregrounding behavior should be re-verified before release.
- 1.9.8 release requires a full installed-build UI/CLI/URI/options matrix pass and explicit publish permission.

## Compatibility

- Obsidian **1.4.0+**
- Desktop and mobile
- Theme-agnostic; includes built-in crystal-glass dark styling

## License

[MIT](LICENSE) © 2026 MD Fizul Ahasun
