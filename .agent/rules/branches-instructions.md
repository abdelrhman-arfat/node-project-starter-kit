---
alwaysApply: true
description: 'Git branch + commit conventions — feature/fix/chore/review branches, clear commits, never work product changes on main.'
---

# Branches & commits (mandatory)

Apply on every feature, fix, review, or base-update task. Do **not** implement product changes directly on `main` / default branch.

## 1. Branch naming

| Work                         | Branch                | Example                                |
| ---------------------------- | --------------------- | -------------------------------------- |
| New feature / feature folder | `feature/{name}`      | `feature/28_client_settlement_request` |
| Bug fix                      | `fix/{short-slug}`    | `fix/otp-blocked-key`                  |
| Review / audit of a feature  | `review/{name}`       | `review/28_client_settlement_request`  |
| Chore / tooling / docs-only  | `chore/{short-slug}`  | `chore/integrate-base-v2.0`            |
| Hotfix (prod break)          | `hotfix/{short-slug}` | `hotfix/wallet-double-charge`          |

Rules:

- `{name}` = kebab-case or the exact `docs/features/{FEATURE_FOLDER}` name — stable and searchable.
- One concern per branch — do not mix unrelated features.
- Branch off updated default (`main` / project default) unless the user names another base.
- API **version** bumps (`v1` → `v2`) live on a feature/chore branch; versions are **not** git branch names (`feature/orders-v2-api`, not branch `v2`).

## 2. Workflow

```bash
git checkout {DEFAULT_BRANCH}
git pull origin {DEFAULT_BRANCH}
git checkout -b feature/{name}   # or fix/… · review/… · chore/…
# … implement …
# commits (see §3)
git push -u origin HEAD
# open MR/PR into {DEFAULT_BRANCH}
```

- Feature implement → `feature/{name}` (run `npm test` and `npm run check` before handoff).
- Feature review → `review/{name}`.
- Upstream base merge → `chore/integrate-…` (keep local rules; see memory).

## 3. Commit messages (clear, mandatory)

Each commit must explain **why** in a short subject (and body when needed).

**Format:**

```
{type}({scope}): {imperative summary}
```

| type       | Use for                                  |
| ---------- | ---------------------------------------- |
| `feat`     | New capability / endpoint / admin screen |
| `fix`      | Bug fix                                  |
| `refactor` | Structure only, same behavior            |
| `docs`     | Rules, api-docs, memory, README          |
| `test`     | Tests only                               |
| `chore`    | Tooling, CI, deps, branch integration    |
| `style`    | Formatting only (rare)                   |

Examples:

```
feat(user-auth): add v1 login OTP activate flow
fix(orders): return can_cancel false after ship
docs(api): document general cities lookup for base-v2.0
chore(base): merge wesame-updates base-v2.0 without dropping rules
test(user-auth): cover needActive and token shape
```

Rules:

- ✗ Vague: `update`, `fix stuff`, `wip`, `changes`
- ✗ Huge unrelated dumps in one commit — split by concern when practical
- ✓ Subject ≤ ~72 chars, imperative mood (`add`, `fix`, `document`)
- ✓ Body optional: what / why / follow-ups
- ✓ Only commit when the user asks (or when a workflow explicitly requires it)

## 4. What stays off feature branches

Do not delete or "clean up" unrelated WIP (agent rules, `api-docs/`, `docs/memory/`) when merging upstream. Integrate on `chore/…` and keep local instruction files.

## 5. Checklist

```
□ On feature/fix/review/chore branch — not bare main
□ Branch name matches work type + clear slug
□ Commits use type(scope): summary
□ Push + MR/PR into default branch when ready
□ API breaking changes use API version folders (api-building.md) — not by deleting old routes on main
```
