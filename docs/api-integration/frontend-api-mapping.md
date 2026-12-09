# Frontend Page-to-API Mapping

This mapping is limited to APIs verified in backend commit
[`1314786ba8600a12c55917f1674fe7abba3bff13`](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/tree/1314786ba8600a12c55917f1674fe7abba3bff13).
“Partial” means the backend supports some required data/actions but not the complete module.

## Business owner

| Frontend module     | Existing route/API                                                                                | Status and constraints                                                                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register            | `/register` → `POST /api/auth/register`                                                           | Partial. Request supports name, email, password, phone only. No business name, confirm password field, tenant creation, or onboarding transaction.                                                                                     |
| Login               | `/login` → `POST /api/auth/login`                                                                 | Supported for a subdomain-resolved tenant.                                                                                                                                                                                             |
| Create Store        | No current page; possible `POST /api/business`                                                    | Not a store-creation flow. Creates one business profile inside an existing tenant; cannot choose/check a subdomain or publish a store.                                                                                                 |
| Store Dashboard     | `/dashboard` → `GET /api/products?page=0&size=5`, `GET /api/tenants/current`, `GET /api/business` | Partial. Product count/list and tenant/business information use live APIs. Orders, customers, and revenue are explicitly unavailable because no summary/analytics API exists.                                                          |
| Product Management  | `/dashboard/products` → `/api/products` CRUD                                                      | Partial. CRUD and backend pagination are integrated. Search, category filtering, and sorting are local to the loaded page; no backend filtering, upload, or dedicated inventory API exists. Update endpoint ignores SKU and image URL. |
| Category Management | None                                                                                              | Missing. Category is a string field on `Product`; there is no category entity or controller.                                                                                                                                           |
| Order Management    | None                                                                                              | Missing.                                                                                                                                                                                                                               |
| Customer Management | None                                                                                              | Missing. User profile endpoints do not provide a tenant customer directory.                                                                                                                                                            |
| Inventory           | Product `stockQuantity`; product PUT                                                              | Partial. Stock can be changed through product update; no inventory-specific operations or stock reservation/validation endpoint.                                                                                                       |
| Analytics           | None                                                                                              | Missing.                                                                                                                                                                                                                               |
| Store Design        | Tenant read only: `GET /api/tenants/current`                                                      | Partial. Read-only logo/colors; no update/theme/publish APIs.                                                                                                                                                                          |
| Store Settings      | `/dashboard/settings` → `GET/POST/PUT /api/business`; tenant read                                 | Partial. Business contact/profile fields are editable. No currency, shipping, banner, theme, or general store settings APIs.                                                                                                           |
| Profile             | `/dashboard/profile` → `/api/profile`; `/api/profile/password`                                    | Supported for current user profile fields and password change.                                                                                                                                                                         |
| Logout              | Client token clearing                                                                             | Frontend-only; backend has no token revocation endpoint.                                                                                                                                                                               |

## Customer storefront

| Frontend module       | Existing route/API                                                                  | Status and constraints                                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Store Homepage        | `/` → `GET /api/tenants/current`, optional `GET /api/business`, `GET /api/products` | Tenant host loads its real tenant profile/catalog; platform apex shows no default catalog. Backend pagination is supported.    |
| Product Listing       | `/` → `GET /api/products`, optional category endpoint                               | Supported with backend pagination. Categories derive from returned products; search is limited to the currently loaded page.   |
| Product Details       | `/products/[id]` → `GET /api/products/{id}`                                         | Tenant host required; page also checks returned `tenantId` before display.                                                     |
| Shopping Cart         | `/cart`, tenant-validated Zustand persistence                                       | Client-only cart, scoped to the resolved tenant and browser origin. No server cart, reservation, or authoritative stock check. |
| Checkout              | `/checkout`                                                                         | Explicitly unavailable without verified order/payment APIs; no card fields or order success are presented.                     |
| Customer Login        | `/login` → `POST /api/auth/login`                                                   | Auth API exists but is tenant-scoped. Role and registration behavior are shared with business-owner auth.                      |
| Customer Registration | `/register` → `POST /api/auth/register`                                             | Tenant-scoped; the first user for a tenant is assigned `ADMIN`, not necessarily a customer.                                    |
| Order Confirmation    | None                                                                                | Cannot be implemented as a real confirmation without order placement response.                                                 |
| Order Tracking        | None                                                                                | No order lookup/status endpoint.                                                                                               |

## Authentication integration strategy

1. Use the existing Axios client and the backend's `Bearer` token response.
2. Attach the token to protected calls and derive `X-Tenant-Subdomain` only from a tenant hostname. Platform hosts do not select a default tenant.
3. Keep the frontend route guard as a user-experience layer only. Spring Security and tenant matching remain authoritative for private data and mutations.
4. On `401`, clear local auth state and return to login; distinguish `403` authorization failures from network/server errors.
5. Registration cannot become owner self-service until the backend exposes a tenant-provisioning/owner-onboarding contract. Do not invent a registration DTO containing `businessName`.

Current code stores auth state in Zustand persistence and separately writes `auth-token` to browser local storage. This is the existing implementation, not a backend cookie/session contract.

The persisted cart uses deferred hydration to avoid server/client count mismatches. Before rendering a tenant cart, persisted items are filtered against the resolved tenant ID; this is a display safeguard, not an authorization boundary.

## Tenant subdomain strategy

1. Classify the hostname into platform apex, reserved platform host, recognized tenant subdomain, or unknown subdomain before rendering storefront content.
2. For a tenant storefront, derive the subdomain from the request hostname and send it as `X-Tenant-Subdomain`; use `GET /api/tenants/current` to load display metadata.
3. Treat backend resolution as the source of truth. A frontend route or tenant ID must never authorize cross-tenant access.
4. Ensure the main domain renders the platform experience, not a tenant fallback. Unknown subdomains must show unavailable/not-found instead of silently selecting `hairshop`.
5. The current backend has no tenant creation, subdomain availability, or publish APIs. Frontend routing alone cannot create a usable tenant.
6. The ADMIN-only My Store page displays the subdomain returned by `GET /api/tenants/current` as a link: `<subdomain>.localhost:<port>` in local development and `https://<subdomain>.shopshoily.com` in production. This only constructs a URL from existing tenant data; it does not create or publish a storefront.

Current `getTenantFromHost()` maps a single valid subdomain under `.localhost` or `shopshoily.com`. Bare `localhost` and the platform apex are platform hosts and do not resolve a tenant. Unknown hosts, nested subdomains, and invalid labels do not fall back to another tenant. Tenant storefront pages first resolve `GET /api/tenants/current` and verify the returned subdomain matches the hostname; unavailable tenants do not load products. Dashboard APIs also require a tenant host, and the platform apex has no global tenant-resolution API.

## Environment

`.env.local` contains the API origin only:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8080
```

The Axios client appends `/api` and accepts a value that already ends with `/api`, so backend routes retain their required prefix. No JWT secret or database credential belongs in a `NEXT_PUBLIC_*` variable.
