# Issue tracker: Linear

Issues and specs for this repo live in Linear, not GitHub Issues. Workspace `purple-dot-labs`, team **LivingTruthCo** (key `LIV`). Issue ids look like `LIV-12`. Use the Linear MCP tools (`mcp__Linear__*`) for all operations. Do not create GitHub issues for this repo.

## Conventions

- **Create an issue**: `save_issue` with `team: "LIV"`, a title, and a markdown description. Check `list_issues` (team `LIV`, `query` with key words) first to avoid duplicates.
- **Read an issue**: `get_issue` with the id (e.g. `LIV-12`), then `list_comments` for the discussion (`get_issue` does not include comments).
- **List issues**: `list_issues` with `team: "LIV"` plus `state`, `label`, `assignee` or `query` filters. Follow `cursor` while `hasNextPage` is true.
- **Comment on an issue**: `save_comment` with the issue id and body.
- **Apply / remove labels**: `save_issue` with `id` and `addLabels` / `removeLabels` (never `labels`, which replaces the whole set).
- **Close**: `save_issue` with `id` and `state: "Done"` (or `"Canceled"` for won't-do), after a closing comment.

## Workflow states (team LIV)

`Backlog` → `Todo` → `In Progress` → `In Review` → `Done`. Also `Canceled` and `Duplicate`.

## Type labels (team LIV)

`Feature`, `Bug`, `Task`, `Spike`, `Documentation`, `Chore`. Apply one when creating an issue. Triage labels are in `docs/agents/triage-labels.md`.

## Pull requests

Code lives on GitHub (`IsaacHardy/abide2026`). Put the Linear id in the branch name or PR title (e.g. `LIV-12: ...`) so Linear links the PR. PRs are not a triage surface.

## When a skill says "publish to the issue tracker"

Create a Linear issue in team `LIV`.

## When a skill says "fetch the relevant ticket"

`get_issue` with the `LIV-<n>` id, then `list_comments`.

## Wayfinding operations

Used by `/wayfinder`.

- **Map**: a parent issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body.
- **Child ticket**: a sub-issue of the map (`save_issue` with `parentId`). Label `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`).
- **Blocking**: Linear "blocked by" relations on the child issue. A ticket is unblocked when every blocker is `Done` or `Canceled`.
- **Frontier query**: the map's open sub-issues with no open blocker and no assignee; first in map order wins.
- **Claim**: assign the issue to `me` and move it to `In Progress`, as the session's first write.
- **Resolve**: comment the answer, move to `Done`, then append a gist + link to the map's Decisions-so-far.
