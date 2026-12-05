---
alwaysApply: true
description: 'Read/write docs/memory after APIs, agents, features, or fixes — fast project memory to skip codebase re-scanning. Keeps AGENTS.md in sync.'
---

# Agent Memory Store

> **Read first, write after every task. Memory is the map; code is the source of truth.**
> When a note exists, prefer it over re-scanning the entire codebase — fewer tokens, faster context.

---

## PRIORITY ORDER (Reduce Search Tokens)

Before scanning **any** code, read in this exact order:

1. **`AGENTS.md`** (project root) — master index: stack, directory map, architecture rules, quality commands
2. **`docs/memory/INDEX.md`** — what memory files exist and what they cover
3. **Matching note** under `docs/memory/` (by feature/actor/domain/agent name)

If notes answer the question → proceed without scanning source files.
If no note exists → inspect only the needed files, then write the note immediately after.

---

## When to READ (Start of Task)

| Task type              | Read first                                                    |
| ---------------------- | ------------------------------------------------------------- |
| API endpoint work      | `AGENTS.md` → `docs/memory/api/{version}-{actor}-{domain}.md` |
| Agent / LLM workflow   | `AGENTS.md` → `docs/memory/agents/{name}.md`                  |
| Domain model / service | `AGENTS.md` → `docs/memory/domain/{name}.md`                  |
| Bug / fix              | `AGENTS.md` → `docs/memory/fixes/` (recent)                   |
| Architecture decision  | `AGENTS.md` → `docs/memory/decisions/{slug}.md`               |

---

## When to WRITE (End of Task — Mandatory)

Update or create a memory file after you **create or change** any of:

| Work                               | Memory path                                              |
| ---------------------------------- | -------------------------------------------------------- |
| API endpoint / actor flow          | `docs/memory/api/{version}-{actor}-{domain}.md`          |
| Frontend client docs               | Also update `api-docs/frontend-docs/{actor}/{domain}.md` |
| AI agent / tool workflow           | `docs/memory/agents/{name}.md`                           |
| Model / enum / core service / util | `docs/memory/domain/{name}.md`                           |
| Architecture / product decision    | `docs/memory/decisions/{slug}.md`                        |
| Non-obvious bugfix                 | `docs/memory/fixes/{yyyy-mm}-{short-slug}.md`            |

Also: append one line to `docs/memory/INDEX.md` when adding a **new** file.

**Update `AGENTS.md`** when:

- A new module layer, actor, or API version is introduced
- Key paths, base error classes, or shared contracts change
- Tooling or test commands change

---

## Folder Layout

```text
docs/memory/
  INDEX.md              ← one-line entry per note (path + topic)
  api/                  ← versioned HTTP flows
  agents/               ← AI agents, prompts, tool contracts
  domain/               ← models, types, shared services, utils
  decisions/            ← locked architectural choices
  fixes/                ← regression notes worth keeping
```

Filenames: **kebab-case**, stable, searchable (e.g., `api/v1-user-auth.md`, `agents/pm-planner.md`, `domain/order-pricing.md`).

---

## File Format (Keep Short — Max ~40–60 Lines)

```md
# {Title}

## Summary

One sentence.

## Routes / Entry

- `METHOD /api/v1/...` → `{Controller}.{method}` (auth: ...)

## Flow

1. ...
2. ...

## Keys / Response

- success → `key=success`, data: ...
- fail → `key=fail` | `not_found` | ...

## Files

- routes: `src/routes/v1/...`
- controller / service / repository / resource / types: ...

## Tests

- `tests/integration/...` | `tests/unit/...` | `npx jest ...`

## Notes

- gotchas, edge cases, external dependencies
```

Omit empty sections. **Update in place** when the same API/agent/domain changes — do not create duplicates.

---

## Rules

- **✗** Never store secrets, API keys, tokens, passwords, or `.env` values.
- **✗** Never duplicate full rule files or OpenAPI specs — link paths only.
- **✓** Memory is the map; code is the source of truth — if they disagree, fix memory.
- **✓** After API work: update `docs/memory/api/...`, `api-docs/frontend-docs/...`, and verify Jest + Supertest tests pass.
- **✓** After structural changes: keep `AGENTS.md` accurate.
