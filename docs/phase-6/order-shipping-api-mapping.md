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
through `X-Tenant-Subdomain`. Protected operations additionally require a bearer token. The guest
checkout write endpoint is verified in the backend source and permit-all with tenant resolution.

## Verified commerce APIs

| Method and URL                     | Authentication / tenant | Request                                            | Verified response and limits                                                                                 |
| ---------------------------------- | ----------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `GET /api/products?page=0&size=12` | Public; tenant required | Spring `page` and `size` query parameters; no body | `200 Page<Product>` for the resolved tenant. Active catalog products.                                        |
| `GET /api/products/{id}`           | Public; tenant required | Product ID in path; no body                        | `200 Product` for the resolved tenant, otherwise `404`. Used to refresh cart price, active state, and stock. |
| `GET /api/tenants/current`         | Public; tenant required | No body                                            | `200 TenantResponse`; `404` if no tenant resolves. Does not create orders.                                   |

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

## Verified guest order API

| Method and URL           | Authentication / tenant                   | Request                                           | Verified response                                                           |
| ------------------------ | ----------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------- |
| `POST /api/orders/guest` | Public; tenant from trusted filter/header | `GuestOrderRequest` plus `Idempotency-Key` header | `201` for a newly persisted order, `200` for an existing idempotency result |

The backend DTO accepts:

- `customerName` (required, max 255)
- `customerPhone` (required, max 20)
- `recipientName` and `recipientPhone` (optional)
- `division`, `district`, `area` (required, max 100)
- `address` (required, 5-500)
- `deliveryInstructions` (optional, max 500)
- `paymentMethod` (must be `COD`)
- `items` (1-50 entries; each product ID and quantity 1-100)

The browser must not send tenant ID, price, subtotal, shipping charge, or total. The backend
calculates the subtotal and charge, decrements stock, persists shipping details, and returns:

`id`, `orderReference`, `status`, `paymentMethod`, `paymentStatus`, `customerName`,
`customerPhone`, `shipping`, `items`, `subtotal`, `shippingCharge`, `totalAmount`, `currency`,
`createdAt`, and `updatedAt`.

The backend initial states are `PENDING` for order status and `PENDING` for COD payment status.
The supported payment method is only `COD`.

## Remaining unverified or missing capabilities

| Capability                                  | Verified API             | Consequence                                                                   |
| ------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------- |
| Tenant-scoped order listing                 | `GET /api/orders`        | ADMIN and JWT required; implemented in `/dashboard/orders`.                   |
| Order details                               | `GET /api/orders/{id}`   | ADMIN and JWT required; implemented in `/dashboard/orders/{id}`.              |
| Order status / fulfillment updates          | No update endpoint found | Status is returned; no status-edit contract is implemented.                   |
| Phone verification / OTP                    | None                     | Local format validation only; there is no verified/OTP result.                |
| Fraud checking                              | None                     | No score, safe/unsafe claim, or provider result is generated.                 |
| Courier quote, booking, tracking, or status | None                     | Provider integrations remain contracts/placeholders; no courier call is made. |

Existing authentication endpoints (`POST /api/auth/login` and `POST /api/auth/register`) concern
account authentication, not guest orders. They are not used by checkout, and no customer login,
registration, or customer JWT requirement has been added. `GET /api/profile` is authenticated
profile access and is not an order-history API.

## Live read-only observations

On 2026-12-09, direct read-only requests to the local backend returned:

| Request                                                            | Result                                                   |
| ------------------------------------------------------------------ | -------------------------------------------------------- |
| `GET /api/tenants/current`, `X-Tenant-Subdomain: hairshop`         | `200`                                                    |
| `GET /api/products?page=0&size=1`, `X-Tenant-Subdomain: hairshop`  | `200`                                                    |
| `GET /api/tenants/current`, `X-Tenant-Subdomain: clothshop`        | `200`                                                    |
| `GET /api/products?page=0&size=1`, `X-Tenant-Subdomain: clothshop` | `200`                                                    |
| `GET /api/products/6`, `X-Tenant-Subdomain: hairshop`              | `404`                                                    |
| `GET /api/products/2`, `X-Tenant-Subdomain: clothshop`             | `404`                                                    |
| Anonymous `GET /api/orders`, `X-Tenant-Subdomain: hairshop`        | `401 {"status":401,"message":"Authentication required"}` |
| Anonymous `GET /api/checkout`, `X-Tenant-Subdomain: hairshop`      | `401 {"status":401,"message":"Authentication required"}` |
| Anonymous `GET /api/payments`, `X-Tenant-Subdomain: hairshop`      | `401 {"status":401,"message":"Authentication required"}` |
| Anonymous `GET /api/shipping`, `X-Tenant-Subdomain: hairshop`      | `401 {"status":401,"message":"Authentication required"}` |
| Anonymous `GET /api/fraud-check`, `X-Tenant-Subdomain: hairshop`   | `401 {"status":401,"message":"Authentication required"}` |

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
- Guest shipping fields are validated in the browser and submitted only through the verified guest
  order endpoint.
- Phone normalization is syntactic only. The UI explicitly reports that verification and fraud
  checks were not performed.
- Checkout displays a catalog-estimated subtotal from the latest product response. The backend
  calculates shipping charge and grand total and returns them in the confirmed response.
- Success is shown only after the backend returns an order ID and order reference. The cart is
  cleared only after that confirmed response.
- The dashboard order list/detail routes use the verified ADMIN endpoints and remain protected by
  the existing role guard.

## Known remaining backend limitations

No order-status update endpoint, shipment-status endpoint, payment-provider endpoint, courier
integration, phone-verification/OTP contract, or fraud-check contract is exposed in the verified
source. COD is implemented with initial `PENDING` payment status; it is not marked paid.
