# Button index + templates/assets

This maps Agentic Dashboard buttons to canonical command groups and note templates.

## Assets

- Templates: `assets/templates/*.md` (16 templates)
- Use templates as structure reference; prefer CLI/URI commands to create/update real notes.

## Button map

| Dashboard button | Command group | Template asset | Default/configured folder (plugin) | Notes |
|---|---|---|---|---|
| Daily note | `daily:open` | `Daily.md` | `Journal/` (configured daily folder) | Open/render only. No edit command. |
| Meeting | `meeting:create|update` | `Meeting.md` | `Meetings/` | Sections: Agenda, Meeting Notes, Decisions, Action Items. |
| Tasks | `task:create|toggle|update` | `Task.md` | `Tasks/` | Task note + daily task line; toggle handles recurrence advance. |
| Briefing | `briefing:create|update` | `Briefing.md` | `Briefings/` | Sections depend on selected options. |
| Thought | `thought:create|toggle-read` | `Thought.md` | `Inbox/` (thought folder) | Quick capture; read/unread toggle only. |
| Idea | `idea:create|toggle-read` | `Idea.md` | `Inbox/` (idea folder) | Quick capture; read/unread toggle only. |
| Reflection | `reflection:create|update` | `Reflection.md` | `Reflections/` | Capture modal; can link to daily showcase. |
| Book | `book:create|update` | `Book.md` | `Books/` | Attachments via `files=` (vault file links). |
| Movie | `movie:create|update` | `Movie.md` | `Movies/` | Attachments via `files=` (vault file links). |
| Chat | `chat:open|send|read|participant:*` | (daily chat note) | `Chat/` | Append-only daily chat note. |
| Project | `project:create|update` | `Project.md` | `Projects/` | Sections: Instructions / goal, Linked Artifacts, Notes, Tasks, Table. |
| Article | `article:create|update` | `Article.md` | `Articles/` | Source/project/related links + notes. |
| Tool | `tool:create|update` | `Tool.md` | `Tools/` | Tool type, links, execution contract, instructions. |
| Skill | `skill:create|update` | `Skill.md` | `Skills/` | Purpose/prereqs/steps/tool choices/validation. |
| Memory | `memory:create|update` | `Memory.md` | `Memories/` | Validation-heavy: requires agent/where/tool/skill/article. |
| Prompt | `prompt:create|update` | `Prompt.md` | `Prompts/` | Validation-heavy: requires agent + prompt content. |
| To Do | `todo:create|attach|update` | `To Do.md` | `To Do/` | Create note or append/attach/update todo blocks. |
| Table | `table:add|update` | (no dedicated template) | no dedicated folder | Inserts/updates markdown table in a target note. |