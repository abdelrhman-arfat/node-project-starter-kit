---
description: How to build versioned Node.js + TypeScript API endpoints — routes, controllers, services, repositories, resources, types, agents, utils, error handling, and response contract.
globs: src/routes/**/*.ts,src/controller/**/*.ts,src/services/**/*.ts,src/repository/**/*.ts,src/resources/**/*.ts,src/model/**/*.ts,src/@types/**/*.ts,src/@interfaces/**/*.ts,src/agents/**/*.ts,src/utils/**/*.ts,api-docs/**/*.md
alwaysApply: false
---

# API Building (Node.js + TypeScript)

Client contract bible: `api-docs/base.md`. Per-endpoint examples: `api-docs/frontend-docs/{actor}/{domain}.md`.

## 0. Pre-flight — do this before writing any file

- Read `AGENTS.md` and `docs/memory/INDEX.md` + any relevant memory files (`decisions/`, `domain/`, `api/`).
- Check `src/services/{domain}/` — if a service exists, **add methods to it**; never create a second service for the same domain. Multi-actor = same service, actor-prefixed methods (e.g. `userCreate()`, `providerCreate()`).
- Check `src/controller/{actor}/` — extend the existing controller if one exists.
- Check `src/@interfaces/` and `src/@types/` — reuse existing contracts, interfaces, enums, and type aliases before defining new ones.
- Check `src/utils/` — reuse existing pure helpers before writing new ones.

---

## 1. Versioning & Routes (Mandatory)

**APIs are versioned. This is not optional.**
All new actor endpoints ship under `/api/v{N}/...`. Breaking or incompatible updates get a **new version**; older versions stay mounted until clients migrate.

```text
src/index.ts
  → app.use('/api/v1', v1Router)
    → src/routes/v1/{actor}.routes.ts
```

| Rule                                    | Do                                                                                      |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| New endpoint (compatible)               | Add under **current** version (`src/routes/v1/...`)                                     |
| Breaking change (shape/`key`/auth/path) | Add **`v2`** router + `src/routes/v2/{actor}.routes.ts` — **keep `v1` working**         |
| Deprecate                               | Mark in `api-docs/frontend-docs/...` — do **not** delete the old version in the same PR |
| Legacy unversioned routes               | Freeze / maintain only — **no new features** there; port new work to `v{N}`             |

```ts
// src/routes/index.ts — keep every live version mounted
router.use('/v1', v1Router);
// router.use('/v2', v2Router); // mount when v2 exists

// ✗ Do not replace v1 in place for a breaking change
// ✗ Do not delete src/routes/v1 when introducing v2
```

- **Versioned HTTP boundary (`v1/`, `v2/`, ...)**: `src/routes/v{N}/`, `src/controller/v{N}/`, `src/resources/v{N}/`, and `tests/integration/api/v{N}/` are always versioned.
- **Unversioned core domain**: `src/services/`, `src/repository/`, `src/model/`, `src/agents/`, `src/utils/`, and `src/config/` stay unversioned so `v1` and `v2` share domain logic without duplication.
- Keep `app` creation separate from `server.listen()` in `src/index.ts` (or `src/app.ts`) so **Supertest** can import `app` directly without binding a TCP port.
- Client docs path must include the versioned URL (`/api/v1/...`).

---

## 2. Layer Flow & Module Boundaries

```text
Route → Validation Middleware → Controller → Service → Repository / Agent → Model
Controller → Resource → apiResponse()
```

| Piece                  | Path pattern                                           | Responsibility                                                          |
| ---------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- |
| Interfaces / Contracts | `src/@interfaces/{layer}/{domain}/{name}.interface.ts` | Service, repository, agent, util, config, and API `interface` contracts |
| Types / Unions / DTOs  | `src/@types/{layer}/{name}.types.ts`                   | Type aliases, unions, utility types, and `.d.ts` augmentations          |
| Route                  | `src/routes/v{N}/{actor}.routes.ts`                    | Mounts middleware, validation, and controller method                    |
| Controller             | `src/controller/v{N}/{actor}/{name}.controller.ts`     | Extracts validated input, calls service, maps output via Resource       |
| Service                | `src/services/{domain}/{name}.service.ts`              | Business logic, transactions, orchestration of repos/agents/utils       |
| Repository             | `src/repository/{domain}.repository.ts`                | Persistence/ORM/DB queries only; returns typed models                   |
| Model                  | `src/model/{name}.model.ts`                            | Domain entities / DB schemas                                            |
| Resource               | `src/resources/v{N}/{domain}/{name}.resource.ts`       | Shapes safe public API payloads; strips secrets/internal fields         |
| Agent                  | `src/agents/{name}.agent.ts`                           | AI/LLM workflows, prompt building, typed tool orchestration             |
| Utils                  | `src/utils/{name}.util.ts`                             | Pure, stateless, side-effect-free helper functions                      |
| Config                 | `src/config/{name}.config.ts`                          | Typed environment & app configuration                                   |

Strict rules:

- **No DB/Repository calls in controllers** — Service only.
- **No `Request` / `Response` objects in `services/`, `repository/`, `agents/`, or `utils/`**.
- **No `any` types** anywhere in the request/response pipeline.
- Validation lives in middleware/schema (e.g., Zod) — no business rules or DB queries inside validation schemas unless strictly required.

---

## 3. Controllers & Centralized Error Handling

- Wrap async controller handlers with a shared `asyncHandler` utility (or centralized Express error middleware) so unhandled rejections flow to one global error handler.
- **✗** Never write repetitive manual `try { ... } catch` blocks in every controller method.
- **✗** Never call `res.status(...).json(...)` ad hoc with inconsistent shapes — use `apiResponse()` from `src/utils/response.util.ts`.
- Global error middleware must map typed application errors (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `AppError`) to the standard response contract.

---

## 4. Response Contract (Non-Negotiable)

Consistent JSON envelope across every endpoint:

| Body field                          | Role                                                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `key`                               | Client flow: `success`, `fail`, `unauthenticated`, `unauthorized`, `blocked`, `needActive`, `not_found`, `exception` |
| `code`                              | Envelope status/code hint (`200`, `400`, `401`, `403`, `404`, `500`, ...)                                            |
| `response_status.error`             | `boolean` (`true` on non-success, `false` on success)                                                                |
| `response_status.validation_errors` | Field-level error map (or `{}`)                                                                                      |
| `message`                           | Human-readable message (always `message`, never `msg`)                                                               |
| `data`                              | Serialized payload from Resource (or `null` / `{}`)                                                                  |
| `meta` _(optional, paginated)_      | Pagination object: `{ page, current_page, per_page, total, last_page, has_next, has_prev }`                          |
| `meta` _(optional, paginated)_      | Pagination object: `{ page, current_page, per_page, total, last_page, has_next, has_prev }`                          |

```ts
// ✓ Consistent envelope via unified apiResponse helper
return apiResponse(res, {
  message: 'Order created successfully',
  data: OrderResource.toJSON(order),
});

// ✓ Paginated response with meta
return apiResponse(res, {
  message: 'Orders retrieved',
  data: OrderResource.collection(orders),
  meta: buildPaginationMeta(page, perPage, total),
});

// ✓ Business / validation failure with typed error or apiResponse
return apiResponse(res, {
  message: 'Validation failed',
  key: 'fail',
  code: 400,
  error: true,
  validationErrors,
});
```

---

## 5. Validation, `src/@interfaces/`, and `src/@types/`

- Validate all incoming `body`, `query`, and `params` at the route boundary using a typed schema validator (e.g., Zod) before the controller executes.
- Put all `interface` contracts in `src/@interfaces/{layer}/{domain}/{name}.interface.ts` (e.g., `src/@interfaces/services/{domain}/{name}.interface.ts`, `src/@interfaces/utils/{name}.interface.ts`) and all `type` aliases/unions in `src/@types/`.
- **Never** declare `interface` or exported `type` blocks inline inside `src/utils/`, `src/services/`, `src/config/`, `src/controller/`, `src/repository/`, or `src/agents/`.
- Never trust `req.body` as `any`; pass strictly typed validated payloads to services.

---

## 6. Form Bootstrap (`form-keys`) & Pagination

When a **create/edit form** needs related lookups (categories, statuses, users, ...):

1. Provide a `form-keys` (or `form-data`) endpoint returning the **first 10** items of each collection plus pagination metadata.
2. Document load-more on dedicated list endpoints (`?page=1&per_page=10`, default `10`, max `100`).
3. Do not force clients to call 5 separate lookup APIs to render one form.

---

## 7. Capability `helpers` + Client Validation Meta

On **show / detail / form** resources where the caller may act (`update`, `cancel`, `delete`, ...), nest action flags and `*_validation` metadata inside `helpers` (never at `data` root):

```json
{
  "helpers": {
    "can_update": true,
    "can_cancel": false,
    "can_delete": false,
    "amount_validation": { "min": 1, "max": 5000 }
  }
}
```

---

## 8. Mandatory Tests & Docs (Same Task)

Every new or modified API endpoint **must** ship with:

1. **Valid Jest + Supertest integration tests** in `tests/integration/` covering happy path, validation errors, auth/business failures, response shape, and state/DB side effects (see `api-testing.md`).
2. **Valid Jest unit tests** in `tests/unit/` for any new/modified `service`, `agent`, `repository`, or `utils` logic.
3. **Updated `api-docs/frontend-docs/{actor}/{domain}.md`** (method, full versioned path, headers, request fields, all response `key` examples).
4. **Updated Apidog** via `api-dog.md` after tests pass.
5. **Updated memory** in `docs/memory/` (+ `docs/memory/INDEX.md` if new).

---

## 9. Checklist Before Done

```text
□ Pre-flight done (AGENTS.md, memory, existing services/controllers/types checked)
□ Existing service extended — no duplicate domain service created
□ Versioned route under src/routes/v{N}/ — never break older versions in place
□ Controller thin; uses centralized error handling + Resource serializer
□ Strict TypeScript types in src/@types/ (zero `any`)
□ Pure helpers in src/utils/, AI logic isolated in src/agents/
□ Valid Jest + Supertest tests written & passing (npm test)
□ Typecheck, lint, and formatting passing (npm run check)
□ Apidog synced + api-docs/frontend-docs/ updated + docs/memory/ updated
```
