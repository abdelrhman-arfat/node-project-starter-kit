---
description: 'Rules, constraints, and step-by-step instructions to create or update ApiDog requests whenever backend API endpoints are added or modified.'
alwaysApply: true
---

# ApiDog Synchronization: Rules, Constraints & How-To

This single guide defines the mandatory rules and constraints for documenting and synchronizing APIs in ApiDog, followed by the step-by-step execution flow.

---

# Part 1: Rules & Constraints

## 1. Tool Selection Constraint (CLI vs MCP)

- **Default & Preferred Tool**: **Apidog CLI (`apidog`)**.
  - **Reason**: The CLI is substantially more **token-efficient**, executes instantly without long-running server overhead, and avoids polluting conversational context with oversized schemas.
  - The CLI is globally installed (`apidog-cli`) and pre-authenticated (`apidog login`).
  - Active project ID is maintained in `.apidog/settings.json` (e.g. `{"projectId": 1419196}`).
- **MCP Server (`.cursor/mcp.json`)**:
  - MCP is configured via `apidog-sync-mcp-server` in `.cursor/mcp.json`.
  - **STRICT AGENT CONSTRAINT**: **Do NOT use MCP by default.** Only invoke MCP if the user explicitly instructs: _"use MCP"_ or _"sync with MCP"_. Otherwise, strictly execute via CLI.

## 2. Request Body Constraint

- Use **`application/json`** for standard JSON endpoints, or **`multipart/form-data`** when the endpoint accepts file uploads (`multer` / upload middleware).
- Every parameter in the request body schema/properties must match the TypeScript validation schema and DTO in `src/@types/`, and include:
  - `name`: Exact input field name expected by the backend validator.
  - `type`: `string`, `file`, `integer`, `number`, `boolean`, `object`, or `array`.
  - `required`: `true` or `false`.
  - `description`: Validation rules, allowed formats, enum values, min/max limits.
  - `example`: Concrete example or environment variable (e.g. `{{test_user_id}}`).

## 3. Path & Query Parameter Constraints

- Every path parameter (`parameters.path`) and query parameter (`parameters.query`) must include:
  - `name`, `type`, `required` (boolean), clear `description`, and a realistic `example` or variable placeholder.

## 4. Folder Structure Constraints

Endpoints must be placed in a structured, adaptive hierarchy:

```
project-root / {actor} / {domain} / [sub-action-or-endpoint]
```

- **Level 1 — Actor Folder**: Root directory for the actor (`user`, `provider`, `admin`, `company`).
- **Level 2 — Domain Folder**: Business module (`orders`, `products`, `auth`, `reports`, `cart`).
- **Level 3 — Sub-action / Cases Folder (Adaptive Volume Rule)**:
  - **Low Volume (1–2 simple APIs)**: **Do NOT create nested folders.** Place requests directly in `{actor}/{domain}`.
    - _Example_: `user/profile` → `GET Profile`, `POST Update Profile`.
  - **High Volume / Multiple Cases / Body Variations**: Create a nested subfolder for the action containing all its request variations and examples:
    - _Examples_:
      ```
      user/
        orders/
          create/              <-- Nested folder for all create cases
            - Normal Order (Standard form-data)
            - Order with Coupon Discount
            - Express Delivery Order
          edit/                <-- Nested folder for edit variations
            - Change Address
            - Change Payment
          show/
            - Order Details
            - Order Tracking
        products/
          all                  <-- List products (filter & search)
          show/                <-- Product details
          cart/                <-- Sub-domain folder
            add                <-- Add item to cart
            delete             <-- Remove item from cart
      ```

## 5. URL & Environment Constraints

- **Base URL**: Always use the environment variable `{{baseUrl}}`. Never hardcode domains.
- If `{{baseUrl}}` ends with `/api`, do not duplicate it. (Correct: `{{baseUrl}}/v1/user/profile`).
- **Authentication**: Always use environment token variables based on the actor:
  - User: `Bearer {{user_token}}`
  - Provider: `Bearer {{provider_token}}`
  - Admin: `Bearer {{admin_token}}`
  - Driver: `Bearer {{driver_token}}`
  - Never hardcode JWT tokens or secrets.

## 6. Enums & Response Contract Constraints

- **Enums**: List all possible backend Enum values in parameter and response descriptions with human-readable explanations (e.g., `status: pending, active, inactive`).
- **Response**: Must strictly follow the 200 HTTP envelope with realistic example data:
  ```json
  {
    "key": "success",
    "message": "Data retrieved successfully",
    "code": 200,
    "response_status": { "error": false, "validation_errors": {} },
    "data": {}
  }
  ```

---

# Part 2: How to Sync (Execution Steps)

Follow these steps sequentially whenever syncing backend changes to ApiDog:

### Step 1: Detect Actor, Auth Middleware & Base URL

1. Inspect the Node.js route definition (`src/routes/v{N}/{actor}.routes.ts`), validation schema, and controller (`src/controller/`).
2. Identify the Actor (`user`, `provider`, `admin`, etc.), auth middleware, and required Auth Token variable.

### Step 2: Read Active Project ID

Read the target `projectId` from `.apidog/settings.json`:

```json
{
  "projectId": 1419196
}
```

### Step 3: Check or Create Folder

1. List existing folders:
   ```bash
   apidog folder list --project <projectId> --type endpoint
   ```
2. If the folder (`{actor}/{domain}` or nested `{actor}/{domain}/{sub-action}`) does not exist, create it:
   ```bash
   apidog folder create --project <projectId> --type endpoint --name "<Folder Name>"
   ```
   _(For nested subfolders, pass `parentId` via `--file` payload)._ Note the returned `folderId`.

### Step 4: Construct the Endpoint JSON Payload

Create a temporary JSON file (e.g., `/tmp/apidog_endpoint.json`) matching the endpoint's content type (`application/json` or `multipart/form-data` for file uploads):

```json
{
  "name": "Create Order",
  "method": "post",
  "path": "/v1/user/orders",
  "folderId": 123456,
  "requestBody": {
    "type": "multipart/form-data",
    "parameters": [
      {
        "name": "payment_method",
        "type": "string",
        "required": true,
        "description": "Payment type: cash, online, wallet",
        "example": "online"
      },
      {
        "name": "address_id",
        "type": "integer",
        "required": true,
        "description": "Target delivery address ID",
        "example": 5
      },
      {
        "name": "notes",
        "type": "string",
        "required": false,
        "description": "Optional delivery notes",
        "example": "Please ring bell"
      }
    ]
  },
  "parameters": {
    "query": [],
    "path": []
  },
  "responses": [
    {
      "code": 200,
      "name": "OK",
      "contentType": "json"
    }
  ]
}
```

### Step 5: Validate Payload Against CLI Schema

Always run validation before issuing the write command:

```bash
apidog cli-schema validate endpoint-create --file /tmp/apidog_endpoint.json
```

### Step 6: Create or Update Endpoint via CLI

- **Create**:
  ```bash
  apidog endpoint create --project <projectId> --file /tmp/apidog_endpoint.json
  ```
- **Update** (if endpoint already exists):
  ```bash
  apidog endpoint update <endpointId> --project <projectId> --file /tmp/apidog_endpoint.json
  ```

### Step 7: Clean Up & Verify

1. Remove temporary JSON files (`rm /tmp/apidog_endpoint.json`).
2. Verify output in CLI response (`success: true`).

---

# Part 3: MCP Reference (On-Demand Only)

If and only if the user explicitly says **"use MCP"**:

1. Read configuration from `.cursor/mcp.json`.
2. Connect to `apidog-sync-mcp-server` using the environment variables (`APIDOG_ACCESS_TOKEN`, `APIDOG_PROJECT_ID`).
3. Execute the sync tools provided by the MCP server.
