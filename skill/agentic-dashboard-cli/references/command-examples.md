# Reference command/examples

Use these as patterns. Replace placeholders; keep real note paths from read-back.

## CLI examples (Obsidian)

```powershell
# Discovery
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:help
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:map
```

```powershell
# Daily (open/render only)
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:daily:open
```

```powershell
# Meeting
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:meeting:create title="Weekly sync" date="2026-12-11" time="14:00" agenda="Roadmap" actions="Follow up|Prepare demo"
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:meeting:update path="Meetings/2026-12-11 1400 - Weekly sync.md" decisions="Ship 1.9.9 next"
```

```powershell
# Task
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:task:create text="Write release checklist" due="2026-12-12" priority="high" recurrence="none"
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:task:toggle path="Tasks/2026-12-12 000000 - Write release checklist.md"
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:task:update path="Tasks/2026-12-12 000000 - Write release checklist.md" text="Write release checklist" status="open" priority="medium"
```

```powershell
# Book with attachments
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:book:create text="Deep Work" author="Cal Newport" status="reading" files="Attachments/deep-work.pdf,Attachments/notes.png"
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:book:update path="Books/Deep Work.md" files="none"
```

```powershell
# Chat
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:chat:participant:add name="Planner"
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:chat:send from="Planner" to="Builder" message="Confirm the release checklist."
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:chat:read
```

```powershell
# Todo / Table
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:todo:create text="Review PR" name="Review PR"
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:todo:attach path="Projects/My Project.md" todo="To Do/Review PR.md"
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:table:add path="Projects/My Project.md" name="Milestones" headers="Phase|Owner|Status" rows="Design|A|Done;;Build|B|Open"
```

## Artifact examples (real required contracts)

```powershell
# Article
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:article:create title="Agent workflow notes" source="https://example.com/article" project="[[Projects/My Project]]" links="[[Skills/My Skill]]" body="Key points..."
```

```powershell
# Tool
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:tool:create title="Web search" tool_type="mcp" project="[[Projects/My Project]]" article="[[Articles/Agent workflow notes]]" links="[[Tools/Browser]]" body="Use for current docs."
```

```powershell
# Skill (dashboard artifact note, not this Agent Skill package)
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:skill:create title="Release checklist" tool="[[Tools/Web search]]" project="[[Projects/My Project]]" article="[[Articles/Agent workflow notes]]" body="Run checks before release."
```

```powershell
# Memory (required: title, agent, where, tool, skill, article)
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:memory:create title="Release gate" agent="Planner" where="Release planning" tool="[[Tools/Web search]]" skill="[[Skills/Release checklist]]" article="[[Articles/Agent workflow notes]]" project="[[Projects/My Project]]" body="Always run full matrix before publish."
```

```powershell
# Prompt (required: title, agent, content/prompt/body)
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:prompt:create title="Release review prompt" agent="Planner" prompt_type="review" purpose="Check release readiness" project="[[Projects/My Project]]" tool="[[Tools/Web search]]" skill="[[Skills/Release checklist]]" memory="[[Memories/Release gate]]" content="Review the release candidate against the checklist and report blockers."
```

## URI examples

```text
obsidian://agentic-dashboard?op=daily:open
obsidian://agentic-dashboard?op=task:create&text=Write%20release%20checklist&due=2026-12-12&priority=high
obsidian://agentic-dashboard?op=book:update&path=Books%2FDeep%20Work.md&files=none
obsidian://agentic-dashboard?op=chat:send&from=Planner&to=Builder&message=Confirm%20the%20release%20checklist.
```

## Read-back / verify pattern

```powershell
# 1) Help preflight
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:help

# 2) Execute (capture output/path)
& "<path-to-Obsidian.com>" vault="<vault-name>" agentic-dashboard:project:create title="My Project" status="active"

# 3) Read back the real path returned by the command
& "<path-to-Obsidian.com>" vault="<vault-name>" read path="Projects/My Project.md"
```

If output starts with `Error:` or `Command ... not found`, treat as failure.