# Product Forensics

## Source

Observed directly from the live Todoist web application on 2026-04-21 using the available Playwright bridge into the logged-in browser, plus route/title/network inspection and browser screenshots.

## Observable UI Structure

- Left sidebar uses a warm off-white surface, compact row spacing, thin icon strokes, and subdued dividers.
- Primary quick action at top is a red `Add task` affordance rather than a large CTA panel.
- Primary navigation observed: `Search`, `Inbox`, `Today`, `Upcoming`, `Filters & Labels`, `Reporting`.
- Projects appear below the main filters in a compact flat list with task counts aligned to the right.
- Main content uses a narrow centered column rather than a full-width board layout.
- Today view header is visually light: large heading, small task count underneath, thin option controls on the right.
- Task rows are dense, mostly flat, and separated by subtle lines instead of card containers.
- Empty chrome is minimal; the visual emphasis is on text, spacing, and alignment.

## Observed Styling Signals

- Base font stack is system sans.
- Main/body text observed at roughly `13px`.
- Heading observed at `24px`, bold.
- Sidebar background observed near `rgb(252, 250, 248)`.
- Main surface observed as white.
- Primary accent observed near `rgb(211, 51, 34)`.
- The product favors low-contrast borders and almost no shadows in the list view.

## Observed Task Row Semantics

- Task rows show:
  - completion circle on the left
  - task title
  - optional multiline description preview
  - project metadata aligned to the far right
- Inline `Add task` row appears at the bottom of the list.
- Today can contain both tasks and calendar-derived events.

## Observed Task Detail View

- Task opens in a centered modal-like detail surface over a dimmed background.
- Detail view has:
  - completion circle
  - editable title
  - long-form description/body
  - subtask affordance
  - comment composer at the bottom
  - right-side metadata rail
- Right-side metadata rail observed:
  - Project
  - Date
  - Deadline
  - Priority
  - Labels
  - Reminders
  - Location

## Observed Keyboard Shortcuts

- `Q` add task
- `Ctrl+K` quick find
- `?` show keyboard shortcuts
- `M` open/close sidebar
- `J` / `K` or arrow keys move focus
- `Enter` open task view
- `X` select task
- `Ctrl+A` select all tasks
- `G` then route key navigation

## Observable Save / Data Behavior

- Internal web app traffic observed on app routes includes repeated `POST /api/v1/sync`.
- Additional observed route families:
  - `GET /api/v1/calendar/accounts/.../calendars`
  - `GET /api/v1/calendar/events?...`
  - `GET /api/v1/tasks/completed/stats?...`
  - `POST /prefs/v1/payments/get_subscription_info`
  - `POST /api/v1/devices`
- This suggests a sync-oriented application model rather than isolated per-screen mutations.

## Inferred Core Entities

- Workspace/User
- Project
- Section
- Task
- Subtask
- Comment
- Label
- Reminder
- Due date / deadline / recurrence rule
- Task ordering keys scoped by view and parent

## Acceptance Targets For The Clone

- Sidebar structure and visual density should match the observed product rhythm.
- Task lists should be flat, compact, keyboard-aware, and not card-heavy.
- Task detail should open in a modal or drawer hybrid with editable metadata and comments.
- Persistence must be server-backed and durable across reloads and deployments.
- Ordering must be explicit and stable for projects, sections, tasks, and subtasks.
- Date handling must separate due date semantics from deadline semantics.
- Keyboard shortcuts should cover the important productivity flows.
- Observable save behavior should feel immediate and sync-like.

## Observed Limitations During Forensics

- The Playwright extension bridge became unstable after deeper route transitions, so some later observations are based on the authenticated Today view, task detail view, keyboard shortcut modal, URL patterns, and network traffic instead of exhaustive live traversal of every route.
- Exact proprietary assets, private API shapes, and brand-locked implementation details will be approximated rather than copied.
