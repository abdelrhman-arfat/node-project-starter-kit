---
description: Clean Code, KISS, DRY, YAGNI, SOLID, and TypeScript/Node.js guardrails for all production and test code.
globs: ['src/**/*.ts', 'tests/**/*.ts', '*.ts', '*.js', '*.mjs']
alwaysApply: true
---

# Clean Code Guard (Node.js + TypeScript)

## 1. Functions & Naming

- **Intent-revealing names**: never use vague names like `data`, `result`, `temp`, `helper`, `manager`, `utils`, `handleData`, `processItem`.
- **Small & focused**: `≤ 20` lines per function, single level of abstraction, one responsibility per function.
- **Parameter limit**: `≤ 4` parameters — use a typed interface/DTO object in `src/@types/` beyond 4.
- **No boolean flag parameters**: split `saveUser(user, true)` into two explicit functions (`createUser` / `updateUser`).
- **Command-Query Separation**: a function either mutates state (command) or returns data (query), never unexpectedly both.
- **Early returns**: invert conditions and return early to keep nesting shallow (`≤ 5` levels).

## 2. KISS, DRY & YAGNI

- **KISS**: Prefer straightforward, readable control flow over clever one-liners or premature patterns. Keep cyclomatic complexity `≤ 10`.
- **DRY**: Do not duplicate _business knowledge_ or rules. Extract shared logic into `src/utils/` (if pure) or a domain `src/services/` helper. Note: two similar blocks with different business rules are not a DRY violation — **wrong abstraction is worse than duplication**.
- **YAGNI**: No speculative code — no unused options, config flags, feature toggles, or abstract base classes without an active caller.

## 3. SOLID & Layer Discipline

- **SRP**: One reason to change per module (`controller`, `services`, `repository`, `resources`, `agents`, `utils` each own a single layer).
- **OCP**: Extend behavior via composition, strategy maps, or new modules — avoid growing `switch`/`if-else` type-tag chains.
- **LSP**: Implementations of an interface must honor the full contract (no `throw new Error('Not implemented')` stubs).
- **ISP**: Keep interfaces small and focused; don't force callers to depend on methods they don't use.
- **DIP**: Services and agents depend on typed interfaces/contracts (`src/@types/`), not concrete external SDKs directly.

## 4. TypeScript & Node.js Strictness

- **Zero `any`**: `any` is forbidden. Use `unknown` + type guards or schema validation (e.g., Zod) at I/O boundaries.
- **Strict contract placement**: Put `interface` contracts in `src/@interfaces/{layer}/{domain}/{name}.interface.ts` (e.g. `src/@interfaces/services/{domain}/{name}.interface.ts`, `src/@interfaces/utils/{name}.interface.ts`) and `type` aliases/unions in `src/@types/`. Never define inline `interface` or exported `type` blocks inside `src/utils/`, `src/services/`, `src/config/`, `src/controller/`, `src/repository/`, or `src/agents/`.
- **Explicit boundary types**: All exported functions, service methods, agent runners, repository methods, and `src/utils/` functions must have explicit parameter and return types.
- **No unsafe shortcuts**: Avoid `as SomeType` casts without validation, non-null assertions (`!`), `@ts-ignore`, or `eslint-disable`.
- **Async safety**: Every `Promise` must be `await`ed, returned, or explicitly handled — no floating promises.
- **No `process.env` scatter**: Read and validate environment variables only in `src/config/`.

## 5. Error Handling

- Catch only specific, recoverable error types — never swallow errors with empty `catch {}` blocks or return `null`/`[]` silently on failure unless documented by contract.
- Use typed domain/HTTP error classes (`AppError`, `NotFoundError`, `ValidationError`, `UnauthorizedError`) and let centralized middleware format the response.
- Never add defensive guards for impossible states already ruled out by strict TypeScript types.

## 6. Comments & Formatting

- Comments explain **why** (invariants, trade-offs, non-obvious constraints), never **what**.
- Delete commented-out code, step-number scaffolding, and unused imports before finishing.
- Match the repository's ESLint + Prettier config (`.prettierrc.json`, `eslint.config.mjs`).

## 7. AI-Specific Guardrails

- Verify every import, package API, and symbol against `package.json` and actual files — never hallucinate library methods.
- Never hardcode mock/fixture data or fake `"success"` returns in production code under `src/`.
- Re-derive boundary conditions (`null`/`undefined`, empty array/string, `0`, off-by-one, duplicates) from requirements rather than copy-pasting.
- Refactors and bug fixes are separate operations — preserve observable behavior when refactoring.
