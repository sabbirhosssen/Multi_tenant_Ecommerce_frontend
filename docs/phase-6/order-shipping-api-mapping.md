# Phase 6 Order and Shipping API Mapping

## Verification basis

The backend is read-only. This mapping uses the existing frontend API inventory and request/response
documentation, which identify backend commit
[`1314786ba8600a12c55917f1674fe7abba3bff13`](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/tree/1314786ba8600a12c55917f1674fe7abba3bff13).
See [api-endpoints.md](../api-integration/api-endpoints.md),
[missing-or-unverified-apis.md](../api-integration/missing-or-unverified-apis.md),
[request-response-types.md](../api-integration/request-response-types.md), and
[storefront-api-mapping.md](../phase-5/storefront-api-mapping.md).

The verified API base is `http://localhost:8080/api`. Requests require tenant resolution, normally
through `X-Tenant-Subdomain`. Protected operations additionally require a bearer token. No guest
checkout operation was documented in the verified backend source inventory.

## Verified commerce APIs

| Method and URL | Authentication / tenant | Request | Verified response and limits |
| --- | --- | --- | --- |
| `GET /api/products?page=0&size=12` | Public; tenant required | Spring `page` and `size` query parameters; no body | `200 Page<Product>` for the resolved tenant. Active catalog products. |
| `GET /api/products/{id}` | Public; tenant required | Product ID in path; no body | `200 Product` for the resolved tenant, otherwise `404`. Used to refresh cart price, active state, and stock. |
| `GET /api/tenants/current` | Public; tenant required | No body | `200 TenantResponse`; `404` if no tenant resolves. Does not create orders. |

Product response shape:

```ts
interface Product {
  id: number;
  tenantId: number;
  name: string;
  description: string | null;
  price: number;
  sku: string;
  stockQuantity: number;
  category: string | null;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

The product listing is a Spring `Page<Product>` with `content`, `totalElements`, `totalPages`,
`number`, `size`, `numberOfElements`, `first`, `last`, `empty`, `pageable`, and `sort`. These are
catalog APIs only; they do not reserve stock, calculate delivery, or guarantee an order price.

## Required order and delivery APIs: not found in verified source

No HTTP method, URL, request schema, response schema, or authorization contract can be documented
for the following capabilities because none was found in the verified backend API inventory:

| Capability | Verified API | Consequence |
| --- | --- | --- |
| Guest order creation | None | Checkout must not submit or report an order. No customer JWT is available or required by this frontend flow. |
| Order details / order reference | None | No order ID or confirmation route/data can be displayed. |
| Tenant-scoped order listing | None | `/dashboard/orders` remains an unavailable integration placeholder. |
| Order status / fulfillment updates | None | No status editing or shipment tracking can be implemented. |
| Shipping-address submission or persistence | None | Guest address details can only be validated locally; this page does not send or store them. |
| Delivery charge / total calculation | None | Delivery charge and grand total are explicitly unavailable, not assumed to be zero. |
| COD payment method or payment status | None | COD is shown as the planned initial method but cannot be selected, accepted, or described as supported. |
| Phone verification / OTP | None | Local format validation only; there is no verified/OTP result. |
| Fraud checking | None | No score, safe/unsafe claim, or provider result is generated. |
| Courier quote, booking, tracking, or status | None | Provider integrations remain contracts/placeholders; no courier call is made. |

Existing authentication endpoints (`POST /api/auth/login` and `POST /api/auth/register`) concern
account authentication, not guest orders. They are not used by checkout, and no customer login,
registration, or customer JWT requirement has been added. `GET /api/profile` is authenticated
profile access and is not an order-history API.

## Live read-only observations

On 2026-12-09, direct read-only requests to the local backend returned:

| Request | Result |
| --- | --- |
| `GET /api/tenants/current`, `X-Tenant-Subdomain: hairshop` | `200` |
| `GET /api/products?page=0&size=1`, `X-Tenant-Subdomain: hairshop` | `200` |
| `GET /api/tenants/current`, `X-Tenant-Subdomain: clothshop` | `200` |
| `GET /api/products?page=0&size=1`, `X-Tenant-Subdomain: clothshop` | `200` |
| `GET /api/products/6`, `X-Tenant-Subdomain: hairshop` | `404` |
| `GET /api/products/2`, `X-Tenant-Subdomain: clothshop` | `404` |
| Anonymous `GET /api/orders`, `X-Tenant-Subdomain: hairshop` | `401 {"status":401,"message":"Authentication required"}` |
| Anonymous `GET /api/checkout`, `X-Tenant-Subdomain: hairshop` | `401 {"status":401,"message":"Authentication required"}` |
| Anonymous `GET /api/payments`, `X-Tenant-Subdomain: hairshop` | `401 {"status":401,"message":"Authentication required"}` |
| Anonymous `GET /api/shipping`, `X-Tenant-Subdomain: hairshop` | `401 {"status":401,"message":"Authentication required"}` |
| Anonymous `GET /api/fraud-check`, `X-Tenant-Subdomain: hairshop` | `401 {"status":401,"message":"Authentication required"}` |

The anonymous `401` responses show that the local security layer rejected those requests. They do
**not** establish that the paths are valid routes or reveal behavior after authentication. They are
not treated as proof that any order, checkout, payment, shipping, or fraud API exists. No write
request was sent. The cross-tenant product-detail `404` responses verify tenant-scoped lookup for
those two known product IDs; they are not a general substitute for the backend's authorization
boundary.

## Frontend behavior based on verified support

- Cart rows are refreshed through the verified `GET /api/products/{id}` endpoint. A product from a
  different tenant is not accepted into the cart; unavailable and out-of-stock products block
  progression.
- Guest shipping fields are validated in the browser only. The address and phone are not sent to
  the backend.
- Phone normalization is syntactic only. The UI explicitly reports that verification and fraud
  checks were not performed.
- Checkout displays the cart subtotal from the latest available product response. Delivery charge
  and grand total remain unavailable because neither shipping calculation nor currency is defined
  by the backend.
- Order submission, order success, and order detail data are absent. No success route, generated
  reference, fallback response, or simulated order is used.
- The dashboard order list and detail routes are placeholders inside the existing ADMIN-guarded
  dashboard. They do not issue fabricated order requests.

## Backend support required to unblock order placement

The backend must publish and implement a tenant-scoped guest checkout contract, including shipping
address fields, product identifiers and quantities, server-side price/stock validation, supported
payment methods and COD semantics, delivery calculation (if applicable), idempotency/duplicate
submission behavior, and a confirmed order response. Separate authenticated ADMIN APIs are needed
for order listing, detail, status changes, and shipment data. Phone verification, fraud-check, and
courier operations require documented server-side contracts and access controls before the
frontend can call them.
