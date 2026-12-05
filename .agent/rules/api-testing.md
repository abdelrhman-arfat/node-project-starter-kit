---
description: Jest + Supertest testing rules for Node.js & TypeScript APIs, services, agents, repositories, and utils. Mandatory for every code change.
globs: tests/**/*.ts,**/*.test.ts,**/*.spec.ts
alwaysApply: false
---

# API & Unit Testing (Jest + Supertest)

**Mandatory for every new or modified API endpoint, service, repository, agent, or utility.**
No feature, endpoint, agent, or utility is complete without valid, passing **Jest** (and **Supertest** for HTTP) test files.

---

## 1. Where Tests Live

```text
tests/
  integration/
    api/
      v1/
        {actor}/
          {feature}.test.ts       # Supertest HTTP endpoint & flow tests
  unit/
    services/
      {domain}.service.test.ts    # Business logic unit tests
    agents/
      {name}.agent.test.ts        # AI agent prompt/output/tool orchestration tests
    utils/
      {name}.util.test.ts         # Pure utility & edge-case tests
    repository/
      {domain}.repository.test.ts # Repository query/mapping tests
```

Rules:

- Mirror `src/` domain and API version (`/api/v1/...`).
- Use `.test.ts` suffix consistently.
- Tests must be strictly typed TypeScript — **no `any`**, no `@ts-ignore`, no `eslint-disable` shortcuts.
- Never bind a live server port in tests: import `app` (Express/HTTP instance) and pass it directly to `supertest(app)`.

---

## 2. What Every Test Suite Must Cover

### A. API Integration Tests (Supertest)

Every endpoint change requires a Supertest suite covering:

1. **Happy path (full flow)**:
   - Valid request → expected HTTP status & response envelope (`key: 'success'`, `response_status.error: false`, `data` shape).
   - Multi-step journeys where applicable (e.g., auth → create → fetch → update → delete).
2. **Validation failures**:
   - Missing required fields, invalid types, boundary violations → `key: 'fail'`, `response_status.error: true`, `response_status.validation_errors` populated.
   - Use `it.each([...])` for input variants instead of copy-pasting identical test blocks.
3. **Auth & business rejections**:
   - Unauthenticated (`unauthenticated`), forbidden (`unauthorized`), blocked (`blocked`), not found (`not_found`), or domain rule failures (`fail`).
4. **Payload contract & secret omission**:
   - Lock required keys with `expect(res.body.data).toMatchObject(...)` / `expect(res.body).toEqual(...)`.
   - Explicitly assert sensitive/removed fields are absent:
     ```ts
     expect(res.body.data.user).not.toHaveProperty('password');
     expect(res.body.data.user).not.toHaveProperty('internalSecret');
     ```
5. **State & DB side effects**:
   - Verify persisted records, updated counts, or side effects after mutations (both on success and confirming no mutation on failure).

### B. Unit Tests (`agents/`, `utils/`, `services/`, `repository/`)

- **`src/utils/`**: Test normal cases, empty/null/undefined boundaries, off-by-one limits, and invalid inputs.
- **`src/agents/`**: Mock only the external LLM/SDK client boundary; assert prompt/context construction, structured output parsing, fallback/error handling, and tool-call handling.
- **`src/services/`**: Test business rules, branching outcomes, and error throwing; mock only external gateways (LLM SDK, email/SMS, payment, clock) or repository interfaces when isolating pure service logic.

---

## 3. Canonical Supertest Pattern

```ts
import request from 'supertest';
import { app } from '../../../../src/index';

describe('POST /api/v1/user/orders', () => {
  it('creates an order and returns the serialized resource on valid input', async () => {
    const res = await request(app)
      .post('/api/v1/user/orders')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ addressId: 1, paymentMethod: 'online' });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      key: 'success',
      response_status: {
        error: false,
      },
      data: {
        order: {
          id: expect.any(Number),
          status: 'pending',
        },
      },
    });
    expect(res.body.data.order).not.toHaveProperty('internalCost');
  });

  it.each([
    { field: 'addressId', payload: { paymentMethod: 'online' } },
    { field: 'paymentMethod', payload: { addressId: 1 } },
  ])('returns validation error when $field is missing', async ({ payload }) => {
    const res = await request(app)
      .post('/api/v1/user/orders')
      .set('Authorization', `Bearer ${authToken}`)
      .send(payload);

    expect(res.body.key).toBe('fail');
    expect(res.body.response_status.error).toBe(true);
    expect(res.body.response_status.validation_errors).toBeDefined();
  });
});
```

---

## 4. Mocking & Isolation Rules

- **Mock only system boundaries**: external HTTP APIs, LLM providers, payment/SMS gateways, filesystem/clock.
- **Never mock** domain models, DTOs, `src/utils/`, or the module under test.
- Always restore/clear mocks (`jest.restoreAllMocks()` / `jest.clearAllMocks()`) in `afterEach` / `beforeEach`.
- Clean up test state/DB records and close open handles (DB pools, timers, Redis) in `afterAll` so Jest exits cleanly without `--forceExit`.
- Never skip tests (`it.skip`, `describe.skip`) or weaken assertions to make a failing test pass.

---

## 5. Mandatory Verification Commands

Run targeted tests while iterating, then run the full suite and static checks before finishing:

```bash
# Run a single test file
npx jest tests/integration/api/v1/user/orders.test.ts

# Run all tests
npm test

# Run full TypeScript + ESLint + Prettier checks
npm run check
```

**Never report a task as complete until:**

1. All new/updated Jest & Supertest tests pass (`0` failures, `0` skipped).
2. `npm run check` (`typecheck && lint && format:check`) exits with code `0`.
