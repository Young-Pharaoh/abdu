# Issue tracker: GitHub

Use `gh` for issues and specs in `Young-Pharaoh/abdu`. Before the first issue creation each session, run `gh repo view --json nameWithOwner`. If the target differs, confirm with the user before filing.

## Issue operations

- Publish: `gh issue create --title "..." --body "..."`. Use a heredoc for multiline bodies.
- Fetch: `gh issue view <n> --json number,title,body,labels,comments`.
- List: `gh issue list --state open`, optionally with `--label`.
- Label: `gh issue edit <n> --add-label "..."` or `--remove-label "..."`.
- Explain a closure with `gh issue comment <n> --body "..."` before `gh issue close <n>`.

## Relationships

Use GitHub sub-issues and native blocking dependencies. If unavailable, write `Part of #<parent>` and `Blocked by: #<n>` at the top of the child issue. Work is unblocked when all blockers are closed.

## Pull requests as a triage surface

**PRs as a request surface: no.**

## Wayfinding

Use one `wayfinder:map` issue with `wayfinder:<type>` children (research, prototype, grilling, task). If sub-issues are unavailable, list children in the map's task list.

Claim the first open, unassigned, unblocked child in map order with `gh issue edit <n> --add-assignee @me`. Comment with the answer, close the child, then add a summary and link under `## Decisions so far` on the map.
