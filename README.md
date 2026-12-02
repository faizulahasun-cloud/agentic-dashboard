# Agentic Dashboard

English | [简体中文](README.zh-CN.md)

A local-first, agent-ready daily dashboard for [Obsidian](https://obsidian.md). Agentic Dashboard combines a crystal-glass dashboard view, structured daily notes, tasks, meetings, briefs, inbox captures, and reusable workflow artifacts — with first-class Obsidian CLI and `obsidian://` URI actions.

**No Dataview. No Templater. No external plugins required.** Works on desktop and mobile.

![Agentic Dashboard](./images/preview.gif)

## What You Can Do

### Dashboard
- **Hero view** — animated video or poster image, live clock (12h/24h), date/week, and optional weather chip (Open-Meteo, no API key).
- **At-a-glance cards** — today’s tasks, monthly calendar, vault stats, meetings, recent notes, and inbox.
- **Fast navigation** — open daily notes, find/open notes, and jump into dashboard actions from one place.

### Daily Notes (Journal Showcase)
- Create or open daily notes in `Journal/YYYY-MM-DD.md`.
- Daily notes use a canonical showcase layout with sections: `## Tasks`, `## Meetings`, `## To Do`, `## Reflections`, `## Books`, `## Movies`.
- The daily note is a **day showcase**: it surfaces items created/ended that day (per current workflow rules), while the source notes remain the canonical records.

### Tasks
- Add a quick task to the daily note `## Tasks` (compatibility path).
- Create dedicated task notes in the `Tasks` folder with date, priority, and recurrence.
- Toggle task completion from CLI/URI; task-note status/frontmatter stays in sync and recurring tasks advance.
- Update task text, status, priority, due/scheduled/start, recurrence, and appended text.

### To Do (Inventory Checklist)
- Create To Do notes in the dedicated `To Do` folder.
- Update To Do status, title, and checklist items (`append` or `replace`).
- Completing a To Do sets `finished_date`; reopening clears it.
- **Task vs To Do:** Task = scheduled/when work. To Do = checklist/inventory of what items.

### Meetings
- Create meeting notes with date/time, agenda, notes, decisions, and action items.
- Update meeting fields and sections with `append` or `replace` mode.
- Meetings created for the day appear in the daily showcase.

### Daily Briefing
- Create briefing notes in `Daily Briefings` with cadence and structured fields (agent, where, how, summary, project status, reflection, special news, custom reminder, focus).

### Inbox Quick Captures
- Capture **Thought** and **Idea** quickly into `Inbox`.
- Quick captures are read/unread inbox items; toggle read/unread via `inbox-toggle-read`.
- Quick captures are not treated as editable rich artifacts through thought/idea update commands.

### Rich Captures
- Create and update structured notes for **Reflection**, **Book**, **Movie**, and **To Watch**.
- Rich capture updates support status and type-specific fields (e.g., takeaway, author, source).

### Workflow Artifacts
- Create and update artifact notes: **Article**, **Tool**, **Skill**, **Memory**, **Prompt**, **Project**.
- Designed for agent workflows:
  - **Article** — output/result note.
  - **Tool** — execution mechanism/workflow used.
  - **Skill** — repeatable procedure.
  - **Memory** — successful-works record (what worked, where, with which skill/tool/article).
  - **Prompt** — reusable prompt artifact.
  - **Project** — project hub/instructions.

### Table Tool
- Append markdown tables to a target note (`table-add`).
- Table is a target-note tool; it does not require a dedicated tables folder.

### Chatbox
- Send append-only chat messages from a dedicated dashboard modal (From, To, plain message).
- Standalone chatbox registry: participant names are managed in chatbox settings/modal (not reused from Tool/Skill/Memory/Prompt agent tags).
- Per-day chat notes under the chat folder (`Chat/YYYY-MM-DD.md`), newest entries on top.
- `To all` sends to all registered names except sender.
- Chat is separate from daily showcase; dashboard chat card refreshes on the existing dashboard refresh/timer.

## Mental Model

| Type | Purpose | Default location | Daily showcase |
|---|---|---|---|
| Task | Scheduled work / when | `Tasks` (+ daily `## Tasks` compat add) | Created/ended that day |
| To Do | Checklist / what | `To Do` | Created/ended that day |
| Meeting | Scheduled meeting | `Meetings` | Created that day |
| Reflection / Book / Movie | Rich-form records | `Reflections` / `Books` / `Movies` | Created/ended that day |
| Thought / Idea | Quick inbox capture | `Inbox` | Read/unread inbox (not daily showcase by default) |
| Article / Tool / Skill / Memory / Prompt / Project | Workflow artifacts | Dedicated folders | Canonical artifact notes |
| Table | Append table to target note | Target note | N/A (tool action) |
| Chat | Append-only agent/user messages | `Chat` (per-day notes) | No (separate chat card) |

## Install

### Community Plugins
1. Open **Settings → Community plugins** and turn Restricted mode off.
2. Browse for **Agentic Dashboard**, install, and enable it.
3. Click the sparkles ribbon icon or run **Open Agentic Dashboard**.

### Manual Install
Download `main.js`, `manifest.json`, and `styles.css` from a release into:

```text
<vault>/.obsidian/plugins/agentic-dashboard/
```

Then reload plugins and enable **Agentic Dashboard**.

## Configuration

Settings are under **Settings → Agentic Dashboard**.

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
| Chat participants | empty | Registered chatbox names (From/To registry) |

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

### Obsidian CLI

Requires Obsidian desktop with **Settings → General → Command line interface** enabled. Target a specific vault with `vault="<name>"`.

| Command | Purpose | Key params |
|---|---|---|
| `agentic-dashboard` | Open dashboard | — |
| `new-daily` | Create/open daily note | `date?` |
| `add-task` | Add task to daily `## Tasks` (compat) | `text`, `date?`, `priority?`, `recurrence?` |
| `task` | Create task note | `text`, `date?`, `priority?`, `recurrence?` |
| `toggle-task` | Toggle task completion | `text?`, `path?`, `date?`, `index?` |
| `update-task` | Update task | `query/path/text...`, `new-text?`, `status?`, `priority?`, `due?`, `recurrence?`, `append?` |
| `todo` | Create To Do or append to target | `title/text`, `items?`, `path?` |
| `update-todo` | Update To Do | `query/path`, `status?`, `new-title?`, `items?`, `mode=append\|replace?` |
| `meeting` | Create meeting | `title`, `date?`, `time?`, `agenda?`, `notes?`, `decisions?`, `actions?` |
| `update-meeting` | Update meeting | `query/path`, `new-title?`, `time?`, `agenda?`, `notes?`, `decisions?`, `actions?`, `mode?` |
| `daily-briefing` | Create briefing | `cadence?`, `agent?`, `where?`, `how?`, `summary?`, `project_status?`, `reflection?`, `special_news?`, `custom_reminder?`, `focus?` |
| `chat` | Send append-only chat message | `from`, `to`, `message`, `date?` (`To all` = all registered except sender) |
| `chat-add-participant` | Register a chat participant | `name` |
| `chat-remove-participant` | Remove a chat participant | `name` |
| `chat-list-participants` | List registered participants | — |
| `read-note` | Read a note (read-only) | `path?`, `query?`, `date?` + `type=chat\|daily` |
| `capture` | Create capture/artifact | `text`, `type?`, type-specific fields |
| `inbox-toggle-read` | Toggle thought/idea read/unread | `query?`, `path?` |
| `update-capture` | Generic capture update | `query/path`, `type?`, fields (not for todo/task/meeting/briefing/daily/table) |
| `update-<type>` | Typed capture/artifact update | `update-reflection`, `update-book`, `update-movie`, `update-to-watch`, `update-article`, `update-tool`, `update-skill`, `update-memory`, `update-prompt`, `update-project` |
| `table-add` | Append table to target note | `path`, `name?`, `rows?`, `cols?` |
| `open-note` | Open note by path | `path` |
| `find-note` | Find/open note by query | `query` |

### URI Actions

Base format:

```text
obsidian://agentic-dashboard?op=<action>&...&x-success=<encoded>&x-error=<encoded>
```

Use `op=`, not `action=` (`action` is overwritten by Obsidian protocol handling). URL-encode parameter values.

Do **not** add `vault=` to these URIs: Obsidian 1.15.x interprets it as "open that vault" and can raise a *Vault not found* dialog. Keep the target vault's window focused instead.

Common actions: `open-dashboard`, `new-daily`, `add-task`, `task`, `toggle-task`, `update-task`, `todo`, `update-todo`, `meeting`, `update-meeting`, `daily-briefing`, `chat` (`chat-send`/`send-chat`/`chatbox` aliases), `chat-add-participant`, `chat-remove-participant`, `chat-list-participants`, `read-note`, `capture`, `inbox-toggle-read`, `update-capture`, `update-reflection`, `update-book`, `update-movie`, `update-to-watch`, `update-article`, `update-tool`, `update-skill`, `update-memory`, `update-prompt`, `update-project`, `table-add`, `open-note`, `find-note`.

`update-*` actions default to **replace**; pass `mode=append` to add to existing content.

#### x-callback-url
- `x-success` receives action metadata (`action`, and when applicable `type/name/file/path/url`).
- `x-error` receives `errorCode` and `errorMessage`.
- Use callbacks to confirm completion in Shortcuts/agents.

## Design Rules

- **Agentic Dashboard first:** if a user can do it in Agentic Dashboard, agents should do it through Agentic Dashboard actions.
- **Case-insensitive internal IDs:** command/action IDs and internal param keys are case-insensitive; user-visible note/folder names keep their original casing.
- **Quick capture boundary:** Thought/Idea are inbox read/unread captures, not rich editable artifacts via thought/idea update commands.
- **Update boundary:** `update-capture` rejects todo/task/meeting/briefing/daily/table; use the dedicated command.
- **Daily showcase is curated:** daily notes showcase the day’s relevant created/ended items, not a dump of all vault activity.

## Compatibility

- Obsidian **1.4.0+**
- Desktop and mobile
- Theme-agnostic; includes built-in crystal-glass dark styling

## License

[MIT](LICENSE) © 2026 MD Fizul Ahasun
