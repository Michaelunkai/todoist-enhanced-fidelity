# Todoist Parity Matrix

This matrix turns the observed forensics into an implementation contract.

## Fidelity Tiers

- `Must Match`: required for launch quality
- `Strong Target`: expected parity goal for v1
- `Documented Gap`: intentional gap that must be named, not hidden

| Surface | Expected Behavior | Tier |
| --- | --- | --- |
| Layout shell | Warm off-white sidebar, white content surface, narrow list column | Must Match |
| Typography rhythm | System sans, compact 13px body rhythm, restrained headings | Must Match |
| Sidebar structure | Search, Inbox, Today, Upcoming, Filters & Labels, Reporting, projects | Must Match |
| Task rows | Completion circle, compact density, subtle separators, metadata on right | Must Match |
| Task detail | Modal-style editor with metadata rail and comments/subtasks | Must Match |
| Route behavior | URL-backed list routes plus direct task route support | Must Match |
| Keyboard shortcuts | `Q`, `?`, `M`, `J/K`, `Enter`, `Esc`, `Ctrl+K` | Strong Target |
| Metadata editing | Due date, deadline, priority, labels, reminders, project | Strong Target |
| Ordering | Stable ordering for projects, sections, tasks, subtasks | Must Match |
| Optimistic mutations | Local responsiveness with server reconciliation | Strong Target |
| Reporting | Completed/open/overdue summaries and per-project counts | Strong Target |
| Mobile shell | Collapsible overlay sidebar, modal task detail still usable | Strong Target |
| Natural-language dates | Reliable limited parser subset only | Documented Gap |
| Collaboration, billing, files | Out of scope for v1 | Documented Gap |

## Locked Design Rules

- No dashboard-card aesthetic.
- No decorative hero or marketing chrome inside the app shell.
- Motion stays minimal and functional.
- Visual density should stay intentionally high.
- The shell should feel like a productivity tool, not a design showcase.
