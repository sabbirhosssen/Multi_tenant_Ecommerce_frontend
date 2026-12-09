# Phase 5 Storefront API Mapping

This mapping reuses the verified API inventory in
[api-endpoints.md](../api-integration/api-endpoints.md) and
[request-response-types.md](../api-integration/request-response-types.md), sourced from backend
commit
[`1314786ba8600a12c55917f1674fe7abba3bff13`](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/tree/1314786ba8600a12c55917f1674fe7abba3bff13).
The backend is a read-only reference; this phase does not create or assume endpoints.

## Live read-only tenant probes

Checked against `http://localhost:8080` on 2026-12-09:

| Request                                                               | Result | Meaning                                                                    |
| --------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------- |
| `GET /api/tenants/current` with `X-Tenant-Subdomain: hairshop`        | `200`  | The `hairshop` tenant resolves in this local backend.                      |
| `GET /api/products?page=0&size=1` with `X-Tenant-Subdomain: hairshop` | `200`  | A tenant-scoped product page is available.                                 |
| `GET /api/tenants/current` with `X-Tenant-Subdomain: crimshop`        | `404`  | No `crimshop` tenant is currently available in this local backend.         |
| `GET /api/products?page=0&size=1` with `X-Tenant-Subdomain: crimshop` | `404`  | No catalog is returned for the unresolved tenant.                          |
| `GET /api/tenants/current` without a tenant header on `localhost`     | `400`  | The backend requires a resolvable tenant; the frontend must not guess one. |

These results show that only `hairshop` is available for end-to-end local storefront testing. They do
not prove cross-tenant isolation; Spring's tenant filter and tenant-scoped repository queries remain
the security boundary.

## Available APIs

| Capability              | Verified API                                           | Storefront use and limits                                                                                                                                                                                                                                       |
| ----------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resolve current tenant  | `GET /api/tenants/current`                             | Requires a valid host-derived `X-Tenant-Subdomain` or recognized tenant host. Returns `id`, `name`, `subdomain`, `logo`, `primaryColor`, `secondaryColor`, and `isActive`. A `404` means the tenant is unavailable. `isActive` is not a published-store status. |
| Read business profile   | `GET /api/business`                                    | Optional branding/contact data (`name`, `description`, `logoUrl`, contact/address fields). `404` means no business profile; do not treat it as a provisioned/published store.                                                                                   |
| List products           | `GET /api/products?page=0&size=12`                     | Returns a tenant-scoped Spring `Page<Product>` of active products. Server pagination is supported. Search/sort are not API parameters.                                                                                                                          |
| Filter by category      | `GET /api/products/category/{category}?page=0&size=12` | Exact category string plus server pagination. There is no category resource/list API; category labels must be derived from returned products.                                                                                                                   |
| Read product details    | `GET /api/products/{id}`                               | Returns a product only within the resolved tenant; otherwise the backend returns `404`.                                                                                                                                                                         |
| Customer/business login | `POST /api/auth/login`                                 | Shared tenant-scoped login. Uses `{ email, password }` and returns `{ token, tokenType, expiresInMs, user }`. The frontend must respect the returned role; there is no customer-specific auth endpoint.                                                         |
| Account registration    | `POST /api/auth/register`                              | Accepts `{ email, password, fullName, phone? }`. The backend assigns the first user in a tenant `ADMIN` and later users `CUSTOMER`; this is not a safe customer-only registration contract.                                                                     |
| Current signed-in user  | `GET /api/profile`                                     | Authenticated account only. It is not a customer directory or order-history API.                                                                                                                                                                                |

Every request must resolve the tenant. The frontend derives the tenant subdomain from a supported
single-label hostname and sends it in `X-Tenant-Subdomain`; the backend must validate it. A frontend
host or tenant ID is never authorization.

## Existing frontend routes

| Route            | Existing integration                                                          | Phase 5 treatment                                                                                                                                                                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`              | `GET /api/tenants/current`, optional `GET /api/business`, `GET /api/products` | Tenant host loads actual store data; platform root shows a platform landing and never loads a default tenant catalog. Categories and pagination use verified APIs; search is current-page-only.                                                                                        |
| `/about`         | `GET /api/tenants/current`, optional `GET /api/business`                      | Shows the resolved tenant name and only returned business description, logo, contact, and address fields. A `404` profile response is an explicit unconfigured-profile state.                                                                                                          |
| `/products/[id]` | `GET /api/products/{id}`                                                      | Tenant-checked detail page; returned `tenantId` is checked against the resolved tenant before display.                                                                                                                                                                                 |
| `/cart`          | Zustand local persistence only                                                | Client-side cart is filtered to the resolved tenant and limited by last-returned stock. It is not an order and does not reserve stock.                                                                                                                                                 |
| `/checkout`      | No order/payment endpoint                                                     | Explicit unavailable state; no card fields, order submission, or confirmation is shown.                                                                                                                                                                                                |
| `/login`         | Shared `POST /api/auth/login`                                                 | The platform-host form asks for the existing store subdomain and sends it as `X-Tenant-Subdomain`. The authenticated context is retained for root-host dashboard requests. Login redirects to the requested route or `/dashboard`; the existing `ADMIN` guard still denies `CUSTOMER`. |
| `/register`      | Shared `POST /api/auth/register`                                              | The platform-host form asks for an existing store subdomain and sends it as `X-Tenant-Subdomain`; tenant hosts use their hostname. Role is assigned by the backend. On success the page reports the returned role, then redirects to sign-in. This does not create a tenant.           |
| `/profile`       | `GET /api/profile`                                                            | Signed-in profile only. No customer orders or customer address-book APIs.                                                                                                                                                                                                              |
| `/dashboard/**`  | Existing ADMIN-guarded dashboard                                              | Preserve its role guard. Tenant-scoped APIs use the tenant hostname or an explicitly selected subdomain retained with an authenticated platform-host session.                                                                                                                          |

## Missing backend APIs

- Tenant creation, subdomain availability/reservation, tenant metadata updates, and store publish/lifecycle operations.
- Store banner, theme, currency, shipping configuration, and currency/pricing settings.
- Category list/create/update/delete.
- Search/sort contract for products (the frontend can only filter the currently loaded page).
- Order creation/retrieval/status, checkout, payment, shipping calculation, and order confirmation/tracking.
- Server-side cart, stock availability/reservation, and concurrency-safe inventory validation.
- Customer directory, saved addresses, and customer order history.
- Customer-only registration/role assignment. The existing registration endpoint can create an `ADMIN`.
- Product image upload, discounts, and update support for some product fields.

## Implementation constraints

- Do not display a store on bare `localhost` or the production platform apex. Those hosts have no
  tenant by hostname; the backend currently returns `400` when tenant resolution is missing.
- Do not use `NEXT_PUBLIC_TENANT_SUBDOMAIN` or a hard-coded tenant as a customer-facing fallback.
- In local development, open a tenant host such as `hairshop.localhost:3000`. A tenant must first
  exist in the backend; the current local backend does not resolve `crimshop`.
- A frontend-only hostname check or cart validation is not a security guarantee. Backend tenant
  resolution remains authoritative.
