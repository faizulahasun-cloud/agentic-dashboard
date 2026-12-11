# Guardrails (required) + gotchas

Read before any write.

## Guardrails (required)

1. **Use canonical CLI/URI only.** Full command IDs: `agentic-dashboard:<command>`. Use only canonical IDs listed by this skill/`help`; removed legacy command IDs are not supported.
2. **CLI/URI preferred over direct file edits.** Direct edits bypass plugin handlers and can break note contracts: frontmatter/type/status fields, required-field validation (Memory/Prompt), section headings, link/attachment formatting, daily-note linking, and dashboard rendering/update behavior. Use plugin commands so the dashboard stays consistent.
3. **Follow the order:** `inspect -> help preflight -> execute -> read-back -> verify -> report`.
4. **Help preflight before unfamiliar writes.** Run `help agentic-dashboard:<command>` and do not invent flags.
5. **Fail loudly.** Treat output starting with `Error:` or `Command ... not found` as failure (even if exit code is 0).
6. **Real paths only.** Use vault-native paths from command output/read-back. Do not guess note paths by title.
7. **No invented required values.** If a required flag is missing/unknown, stop and ask the user.
8. **No destructive actions without explicit user request.** Do not delete/move/rename/overwrite notes unless explicitly asked.
9. **No personal environment assumptions.** Do not hardcode vault names, local machine paths, or private directories. Use placeholders and user-provided values.
10. **Respect note contracts.** Use the command that matches the button/note type; do not force a generic capture/update when a dedicated command exists.

## Gotchas

- `daily:open` is open/render only. There is no daily edit command.
- `thought`/`idea` have no update command; only `create` and `toggle-read`.
- `task:update` requires `path` + `text` (or `value=`). Use `task:toggle` for status-only changes.
- `task:toggle` on a recurring completed task advances due date and resets to open (plugin behavior).
- `todo:create` uses `text` for content. `path=` means append target note; without `path` it creates a To Do note.
- `todo:update` targets a matching todo line/block (`text`/`query`, `done`/`status`).
- `table:add/update` use `|`-separated `headers`/`rows` and `;;` between row records (CLI-safe format).
- Book/Movie `files=` accepts vault file paths (comma/newline separated). Aliases: `attachments=`, `file=`, `attachment=`. `none` clears `## Attachments`.
- Artifact link fields (`links`, `project`, `project_links`, `tool`/`skill`/`article` links, etc.) expect Obsidian note links/paths; comma or newline separated.
- `memory:create/update` is validation-heavy: requires `agent`, `where`/`where_used`, `tool`, `skill`, `article` (resolvable vault notes/links as applicable).
- `prompt:create/update` is validation-heavy: requires `agent` and prompt content (`content=`/`prompt=`/`body=`).
- For capture updates (`reflection/book/movie`), pass the real note `path=`; subfolder moves are supported only through the command.
- URI uses `op=` (never `action=`) and no `vault=` parameter. Encode values; use `%0A` for newlines.
- Do not claim success without read-back verification.