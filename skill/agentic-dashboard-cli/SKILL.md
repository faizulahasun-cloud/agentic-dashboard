---
name: agentic-dashboard-cli
description: Operate the Agentic Dashboard Obsidian plugin through canonical CLI/URI commands. Use when creating, opening, reading, updating, toggling, attaching, or linking Agentic Dashboard notes (daily, meeting, task, briefing, thought, idea, chat, book, movie, reflection, todo, table, project, article, tool, skill, memory, prompt) in an Obsidian vault.
compatibility: Requires Obsidian with the Agentic Dashboard plugin installed and the Obsidian CLI/URI available.
metadata:
  author: faizulahasun-cloud
  version: "1.9.9"
---

# Agentic Dashboard CLI

Use this skill when the user asks to create, update, read, open, toggle, attach, or link Agentic Dashboard notes/artifacts in Obsidian.

This is an Obsidian plugin skill. The plugin owns note structure, frontmatter, sections, links, attachments, and dashboard rendering. Use canonical CLI/URI commands instead of direct file edits.

## Why CLI/URI over direct editing

Directly editing note files can bypass plugin validation and produce broken dashboard state: wrong frontmatter/type fields, malformed sections, missing daily links, broken attachment/link formats, invalid required fields (Memory/Prompt), or notes the dashboard cannot render/update reliably. CLI/URI commands go through the plugin's own handlers and keep note contracts consistent.

## Layer map (read only what you need)

1. **Metadata** (this frontmatter): discovery/trigger.
2. **Guardrails (required) + gotchas**: [references/guardrails-and-gotchas.md](references/guardrails-and-gotchas.md) — read before any write.
3. **Button index + templates/assets**: [references/button-index.md](references/button-index.md) and [assets/templates/](assets/templates/) — which dashboard button maps to which note/template.
4. **CLI + URI commands**: [references/cli-uri-commands.md](references/cli-uri-commands.md) — canonical command surface and executable command forms.
5. **Reference command/examples**: [references/command-examples.md](references/command-examples.md) — copy/adapt examples after confirming flags.

## Required workflow

`inspect -> help preflight -> execute -> read-back -> verify -> report`

- Use full command IDs only: `agentic-dashboard:<command>`. Do not use removed/legacy command IDs.
- Run `help agentic-dashboard:<command>` before unfamiliar writes.
- Treat any output starting with `Error:` or `Command ... not found` as failure, even if exit code is 0.
- Do not invent missing required values; ask the user.
- Do not run destructive vault commands unless the user explicitly asked.