# AGENTS — Project Index & Master Instructions

> **Read this file first before scanning source files.**
> All rules in `.agent/rules/*.md` are mandatory and binding for this Node.js + TypeScript application.

---

## 1. Tech Stack & Tooling

- **Runtime**: Node.js (CommonJS output, `NodeNext` TypeScript module resolution)
- **Language**: TypeScript (`strict: true`, target `ES2022`, `rootDir: ./src`, `outDir: ./dist`)
- **Testing**: **Jest** (unit & integration) + **Supertest** (HTTP endpoint testing)
- **Lint & Format**: ESLint (`typescript-eslint` + `eslint-config-prettier`) + Prettier
- **Quality Commands**:
  - `npm run typecheck` (`tsc --noEmit`)
  - `npm run lint` (`eslint src`)
  - `npm run format:check` (`prettier --check .`)
  - `npm run check` (`typecheck && lint && format:check`)
  - `npm test` / `npx jest` (run Jest + Supertest suite)

---

## 2. Project Directory & Module Boundaries

Every file belongs in its designated layer. **Never cross layer boundaries or invent parallel folders.**

| Layer / Folder     | Responsibility                                                            | Rules                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/index.ts`     | Application bootstrap & server entrypoint                                 | Export `app` separately from `listen()` so Supertest can test without binding a live port                                                                   |
| `src/config/`      | Environment variables, typed config loaders, constants                    | Validate required env vars at startup; never read `process.env` directly inside services/controllers                                                        |
| `src/@types/`      | Type aliases, unions, utility types, `.d.ts` augmentations                | Organized by layer/domain (`src/@types/{layer}/{name}.types.ts`); **never use `any`**                                                                       |
| `src/@interfaces/` | All `interface` contracts (DTOs, configs, services, repos, agents, utils) | Mirror layer & domain (`src/@interfaces/services/{domain}/{name}.interface.ts`); never declare `interface` inline in `utils/`, `services/`, `config/`, etc. |
| `src/routes/`      | Versioned HTTP route definitions (`src/routes/v1/...`)                    | Wire middleware, validation, and controller handlers only — zero business logic                                                                             |
| `src/controller/`  | HTTP layer: parse/validate input, call service, format via resource       | Thin handlers only; no direct DB/model/repository calls; delegate errors to central error middleware                                                        |
| `src/services/`    | Core business logic & domain orchestration                                | Pure TypeScript business rules; no `req`/`res` objects; call repositories, agents, and utils                                                                |
| `src/repository/`  | Persistence & external data-store queries                                 | Encapsulate DB/ORM/storage access; return typed models/DTOs, never HTTP responses                                                                           |
| `src/model/`       | Domain entities, schemas, and data models                                 | Represent domain state & invariants; keep separate from HTTP response shapes                                                                                |
| `src/resources/`   | Response serializers / DTO mappers                                        | Transform models into safe public API payloads; strip sensitive/internal fields (`password`, tokens, etc.)                                                  |
| `src/agents/`      | AI agents, prompt builders, tool definitions, LLM orchestration           | Typed inputs/outputs from `src/@types/`; isolate external LLM SDK calls behind clean interfaces                                                             |
| `src/utils/`       | Pure, stateless, reusable utility functions                               | Side-effect free, single-purpose, strictly typed, and 100% unit-tested                                                                                      |
| `tests/`           | Jest + Supertest test suites (`tests/integration/`, `tests/unit/`)        | Mandatory for every new/modified API, service, agent, or utility                                                                                            |

---

## 3. Non-Negotiable Architecture & Code Rules

1. **Strict Layer Flow**:
   `Route → Validation → Controller → Service → Repository / Agent → Model`
   `Service → Resource → JSON Response`
   - Controllers **never** import `repository/` or `model/` directly when a `service/` owns the domain.
   - `services/`, `repository/`, `agents/`, and `utils/` **never** import Express/HTTP `Request` or `Response` types.
2. **TypeScript Strictness**:
   - `any` is forbidden. Use `unknown` with type guards or schema validation (e.g., Zod) at I/O boundaries.
   - Define `interface` contracts in `src/@interfaces/{layer}/{domain}/{name}.interface.ts` (e.g., `src/@interfaces/services/{domain}/{name}.interface.ts`, `src/@interfaces/utils/{name}.interface.ts`) and `type` aliases/unions in `src/@types/`. Never define inline `interface` or exported `type` declarations inside `src/utils/`, `src/services/`, `src/config/`, `src/controller/`, `src/repository/`, or `src/agents/`.
   - Explicit return types on all exported functions, service methods, agent runners, and utils.
3. **Clean Code, KISS, DRY, SOLID, YAGNI**:
   - Keep functions `≤ 20` lines, `≤ 4` parameters (use typed options/DTO object beyond 4), nesting depth `≤ 5`, cyclomatic complexity `≤ 10`.
   - No boolean flag parameters (split into two explicit functions).
   - Follow `.agent/rules/clean-code-guard.md` strictly.
4. **Testing Mandate (Jest + Supertest)**:
   - Every new or changed API endpoint **must** have a valid Supertest integration test under `tests/integration/`.
   - Every new or changed `service`, `agent`, `repository`, or `utils` module **must** have valid Jest unit tests under `tests/unit/`.
   - Never declare a task done without running `npm run check` and Jest tests and observing all tests pass.
   - Follow `.agent/rules/api-testing.md` strictly.
5. **API Versioning & Contract**:
   - Versioned routes under `/api/v1/...` (`src/routes/v1/`). Never break `v1` in place — add `v2` for breaking changes.
   - Consistent JSON response envelope across all endpoints (`key`, `message`, `code`, `response_status`, `data`, and optional `meta` for pagination).
   - Follow `.agent/rules/api-building.md` strictly.

---

## 4. Rules Quick-Reference

| Rule File                               | Scope                                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `.agent/rules/api-building.md`          | Versioned Node.js/TS APIs, controllers, services, repositories, resources, error handling, response contract |
| `.agent/rules/api-testing.md`           | Jest + Supertest integration & unit testing standards, assertions, mocking boundaries                        |
| `.agent/rules/clean-code-guard.md`      | Clean Code, KISS, DRY, YAGNI, SOLID, TypeScript & Node.js guardrails                                         |
| `.agent/rules/agent-memory-store.md`    | Project memory read/write protocol (`docs/memory/INDEX.md`)                                                  |
| `.agent/rules/api-dog.md`               | Apidog CLI synchronization after API changes                                                                 |
| `.agent/rules/branches-instructions.md` | Git branching (`feature/`, `fix/`, `chore/`) and Conventional Commits                                        |

---

## 5. Memory Index (`docs/memory/INDEX.md`)

- Read `docs/memory/INDEX.md` before scanning code when memory notes exist.
- Update `docs/memory/` and `docs/memory/INDEX.md` after completing features, APIs, agents, or non-obvious fixes.
