# CLI + URI commands (executable forms)

Canonical command IDs only. Run `help agentic-dashboard:<command>` before unfamiliar writes.

## Executable forms

### Obsidian CLI (desktop)

```powershell
Obsidian vault="<vault-name>" agentic-dashboard:<command> [flag=value ...]
```

Windows example (adjust to your local Obsidian CLI path):

```powershell
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:help
```

### Obsidian URI

```text
obsidian://agentic-dashboard?op=<command>&<flag>=<url-encoded-value>
```

Rules:
- Use `op=` (never `action=`).
- Do not include `vault=`.
- URL-encode values; use `%0A` for newlines.

## Command catalog

### Discovery
- `agentic-dashboard:help` — list commands.
- `agentic-dashboard:map` — button-to-command map.

### Daily
- `agentic-dashboard:daily:open` — open/render today's daily note. No edit flags.

### Meeting
- `agentic-dashboard:meeting:create` — `title=`(req) `date=` `time=` `agenda=` `notes=` `decisions=` `actions=` `folder=`
- `agentic-dashboard:meeting:update` — `path=`(req) `title=` `date=` `time=` `agenda=` `notes=` `decisions=` `actions=`

### Task
- `agentic-dashboard:task:create` — `text=`(req) `due=` `status=open|done` `priority=normal|medium|high|low|none` `recurrence=none|daily|weekly|monthly|yearly` `folder=`
- `agentic-dashboard:task:toggle` — `path=` or resolvable query, optional `status=` `query=`
- `agentic-dashboard:task:update` — `path=`(req) `text=`(req) `due=` `status=` `priority=` `recurrence=`

### Briefing
- `agentic-dashboard:briefing:create` — `date=`(req) `name=` `time=` `repeat=none|daily|weekly|monthly|yearly` `agent=` `where=` `how=` `summary=` `project=` `reflection=` `news=` `reminder=` `focus=` `tasks=1|0` `meetings=1|0` `body=`
- `agentic-dashboard:briefing:update` — `path=`(req) same fields as create

### Thought / Idea
- `agentic-dashboard:thought:create` — `text=`(req) `folder=`
- `agentic-dashboard:thought:toggle-read` — `path=` or `query=`/`text=`
- `agentic-dashboard:idea:create` — `text=`(req) `folder=`
- `agentic-dashboard:idea:toggle-read` — `path=` or `query=`/`text=`

### Chat
- `agentic-dashboard:chat:open` — `date=`
- `agentic-dashboard:chat:send` — `from=`(req) `to=`(req) `message=`(req) `date=`
- `agentic-dashboard:chat:read` — `date=`
- `agentic-dashboard:chat:participant:add` — `name=`(req) `date=`
- `agentic-dashboard:chat:participant:remove` — `name=`(req) `date=`
- `agentic-dashboard:chat:participant:list` — `date=`

### Reflection / Book / Movie
- `agentic-dashboard:reflection:create` — `text=`(req) `context=` `takeaway=` `date=` `time=` `subfolder=`/`folder=`
- `agentic-dashboard:reflection:update` — `path=`(req) `text=` `context=` `takeaway=` `date=` `time=` `subfolder=`
- `agentic-dashboard:book:create` — `text=`(req) `author=` `status=to-read|reading|finished|paused|dropped` `body=`/`notes=` `files=`/`attachments=` `date=` `time=` `subfolder=`/`folder=`
- `agentic-dashboard:book:update` — `path=`(req) `text=` `author=` `status=` `body=`/`notes=` `files=`/`attachments=` `date=` `time=` `subfolder=` (`files=none` clears attachments)
- `agentic-dashboard:movie:create` — `text=`(req) `source=` `status=to-watch|watching|watched|paused|dropped` `body=`/`notes=` `files=`/`attachments=` `date=` `time=` `subfolder=`/`folder=`
- `agentic-dashboard:movie:update` — `path=`(req) `text=` `source=` `status=` `body=`/`notes=` `files=`/`attachments=` `date=` `time=` `subfolder=`

### Todo
- `agentic-dashboard:todo:create` — `text=`(req) `path=`(append target) `name=` `date=` `folder=`
- `agentic-dashboard:todo:attach` — `path=`(req) `todo=`(req)
- `agentic-dashboard:todo:update` — `path=`(req) `text=`/`query=` `done=1|0|true|false|toggle` `status=open|done`

### Table
- `agentic-dashboard:table:add` — `path=`(req) `name=`/`title=` `headers=`(pipe-separated) `rows=`(rows by `;;`, cells by `|`) `cols=`
- `agentic-dashboard:table:update` — `path=`(req) same fields as add

### Project
- `agentic-dashboard:project:create` — `title=`(req) `folder=`/`subfolder=` `status=active|paused|done|archived` `phase=` `body=`/`instructions=`/`goal=` `links=`/`linked_artifact=`
- `agentic-dashboard:project:update` — `path=`(req) same fields as create

### Article
- `agentic-dashboard:article:create` — `title=`(req) `source=`/`url=` `project=` `body=`/`note=` `links=`/`related_links=`/`project_links=` `folder=`
- `agentic-dashboard:article:update` — `path=`(req) same fields as create

### Tool
- `agentic-dashboard:tool:create` — `title=`(req) `tool_type=` `project=` `article=` `body=`/`notes=` `links=`/`tool_links=`/`project_links=` `folder=`
- `agentic-dashboard:tool:update` — `path=`(req) same fields as create

### Skill
- `agentic-dashboard:skill:create` — `title=`(req) `tool=`/`tool_link=`/`tool_links=` `project=` `article=` `body=`/`notes=` `links=`/`skill_links=`/`project_links=` `folder=`
- `agentic-dashboard:skill:update` — `path=`(req) same fields as create

### Memory (validation-heavy)
- `agentic-dashboard:memory:create` — `title=`(req) `agent=`(req) `where=`/`where_used=`(req) `tool=`/`tool_link=`/`tool_links=`(req) `skill=`/`skill_link=`/`skill_links=`(req) `article=`/`article_link=`/`article_links=`(req) `project=` `body=`/`notes=`/`fact=` `links=`/`memory_links=`/`project_links=` `folder=`
- `agentic-dashboard:memory:update` — `path=`(req) same fields as create

### Prompt (validation-heavy)
- `agentic-dashboard:prompt:create` — `title=`(req) `agent=`(req) `content=`/`prompt=`/`body=`(req) `prompt_type=` `purpose=` `project=` `article=` `tool=`/`tool_link=`/`tool_links=` `skill=`/`skill_link=`/`skill_links=` `memory=`/`memory_link=`/`memory_links=` `links=`/`prompt_links=`/`project_links=` `folder=`
- `agentic-dashboard:prompt:update` — `path=`(req) same fields as create

## Notes

- `files=`/`attachments=` are supported by Book/Movie create+update (vault file links, `none` clears).
- Link/list values accept comma/newline-separated values.
- For real note contracts, see [command-examples.md](command-examples.md) and [guardrails-and-gotchas.md](guardrails-and-gotchas.md).