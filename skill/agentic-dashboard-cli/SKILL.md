---
name: agentic-dashboard-cli
description: Operate the Obsidian vault only through the Agentic Dashboard CLI, in a fixed inspect → execute → read-back → verify → report order. Use for creating, updating, toggling, or reading Agentic Dashboard notes (daily, meeting, task, briefing, thought, idea, chat, book, movie, reflection, todo, table, project, article, tool, skill, memory, prompt).
license: MIT
compatibility: opencode
metadata:
  audience: ai-agents
  workflow: agentic-dashboard
  trigger: vault-work
---

# Agentic Dashboard CLI

## Prime rule

Never write or edit a vault file directly when an Agentic Dashboard command can do the work.

Use only the canonical Agentic Dashboard commands:

`daily:open` · `meeting:create|update` · `task:create|update|toggle` ·
`briefing:create|update` · `thought:create|toggle-read` · `idea:create|toggle-read` ·
`chat:participant:add|remove|list` · `chat:send` · `chat:read` ·
`book:create|update` · `movie:create|update` · `reflection:create|update` ·
`todo:create|attach|update` · `table:add|update` ·
`project:create|update` · `article:create|update` · `tool:create|update` ·
`skill:create|update` · `memory:create|update` · `prompt:create|update` ·
`agentic-dashboard:help|map`

No legacy IDs, no aliases, no generic `create`/`append` for managed note types, no standalone file-native CLI.

## Runtime

The CLI is the `Obsidian.com` wrapper, not a PATH command:

```powershell
& 'D:\Program Files\Obsidian\Obsidian.com' vault='Ai diary' <command> [flags]
```

- Obsidian must be running with the target vault open.
- Always pass `vault=<name>` explicitly.
- The CLI forwards work to the running app; it does not run headless.
- The command map prints shorthand (`daily:open`, `task:create`). The actual CLI command is `agentic-dashboard:<shorthand>`; run the full ID, e.g. `agentic-dashboard:daily:open`. `help daily:open` will not match.
- Read `help agentic-dashboard:<command>` before using a command you have not used in this session. Do not guess flags.
- Treat output beginning with `Error:` or `Command ... not found` as failure even when the shell exit code is `0`.

## Strict order for every work item

One work item = one action on one note (create, update, toggle, or read). Repeat this order for every item; do not batch or skip steps.

1. **Classify** — identify the note type and the exact action: create, update, toggle, or read.
2. **Preflight** — confirm the vault is open and run `help <command>`; verify the command is canonical and read its required flags.
3. **Pre-read** — for update or toggle, read the target note first and confirm its path, `type`, and current state. For create, check for an existing note before creating a duplicate.
4. **Execute once** — run exactly one canonical command with the required flags. Capture the returned path.
5. **Read back** — read the exact returned path through the CLI. Do not inspect the filesystem directly.
6. **Verify** — confirm the contract:
   - note is in the configured folder;
   - frontmatter `type` is correct;
   - required headings/fields/links/dates are present;
   - an update changed the same path and did not create a duplicate;
   - a toggle changed the intended state;
   - chat remains append-only;
   - daily remains open/render only.
7. **Only then report** — state the command used, the exact path, and the verification result.
8. **If the command cannot do it** — stop. Report the gap as a missing Agentic Dashboard capability. Do not patch the file. Direct editing requires an explicit user exception and must be reported as an exception.

## Per-type sequence

Follow the sequence exactly; do not start the next step until the previous read-back passes.

| Work | Required sequence |
|---|---|
| Daily | `daily:open` → read `Journal/YYYY-MM-DD.md` → verify canonical sections. No daily edit command. |
| Meeting | `meeting:create` → read → verify → `meeting:update` → read same path → verify. |
| Task | `task:create` → read → verify → `task:update` or `task:toggle` → read same path → verify. Recurring tasks may advance to the next date. |
| Briefing | `briefing:create` → read → verify → `briefing:update` → read same path → verify. |
| Thought / Idea | `thought:create` / `idea:create` → read → verify → `thought:toggle-read` / `idea:toggle-read` → read → verify. No edit form. |
| Chat | `chat:participant:list` → add/remove only if needed → `chat:send` → `chat:read` → verify literal message text and newest-first order. Append-only. |
| Book / Movie / Reflection | `book:create` / `movie:create` / `reflection:create` → read → verify → update → read same path → verify. | Book/Movie support `files=` (aliases `attachments=`/`file=`/`attachment=`, comma/newline-separated vault paths; `none` clears `## Attachments`).
| Todo | `todo:create` → read → verify → `todo:attach` (read target note after) → `todo:update` → read same path → verify. |
| Table | `table:add` → read target note → verify heading and first table → `table:update` → read same path → verify. |
| Project | `project:create` → read → verify → `project:update` → read same path → verify. |
| Article / Tool / Skill / Memory / Prompt | `*:create` → read → verify → `*:update` → read same path → verify. |

## Update rules

- Resolve the target by `path=` when known. Use `query=` only when the path is unknown, and read the resolved note before changing it.
- Send only the fields being changed. Do not resend the whole note.
- Never change a title unless the user asked for a rename; a title change can rename the file.
- After every update, read the same path and confirm no duplicate note was created.
- For multi-note links, update the source note, then read both the source and target notes to verify the link and backlink.

## Read-back contract

A work item is not complete until the CLI `read` output shows:

- correct `type` in frontmatter;
- correct folder path;
- required headings and fields for that type;
- valid `[[wikilinks]]` to existing notes, or explicitly reported unresolved targets;
- no duplicated section, stale title, or orphaned link.

## Failure handling

- `Command ... not found` → plugin is disabled, old, or the ID is legacy. Stop; do not substitute an alias.
- `Templates plugin is not enabled` or template errors → stop; report the environment issue.
- CLI unavailable / Obsidian not running → stop; do not fall back to file editing.
- Missing CLI flag for a field the dashboard supports → report the gap; do not hand-edit the note.
- After a failed command, read the target note again before retrying so the next action starts from verified state.
