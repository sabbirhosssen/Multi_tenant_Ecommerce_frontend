# Phase 6 Completion Report

Date: 2026-12-16

## Phase 6 status update

Guest checkout is now integrated with the verified `POST /api/orders/guest` backend contract.
A real browser placement was executed against the live `clothshop` tenant:

- Order reference: `ORD-20261216-MHTFXH`
- Initial status: `PENDING`
- Payment: COD
- Initial payment status: `PENDING`
- Total: `19.99 BDT`
- Product: Classic T-Shirt × 1
- Result: backend persisted the order and returned the confirmation response
- Post-placement verification: the cart cleared and product `6` stock changed from `100` to `99`

## 1. Guest checkout implementation

Added a guest-facing `/checkout` page. No login, registration, customer account, or customer JWT is
required. The form validates the shipping fields locally, sends only product IDs and quantities
plus shipping/payment details to the verified guest endpoint, and displays success only after the
backend returns a confirmed order reference.

## 2. Add-to-cart redirect

Product cards and product details use the shared Add to Cart action. It checks the resolved tenant,
stock, and quantity, rejects cross-tenant products, prevents repeated clicks while navigation is
pending, displays confirmation feedback, and navigates to `/cart` after a successful add.

## 3. Cart functionality

The cart shows product image/name, current catalog price, quantity controls, remove, and subtotal.
It refreshes each product through the verified `GET /api/products/{id}` API and blocks progression
for unverified, unavailable, inactive, or out-of-stock items. Quantities are capped to the newly
returned stock. The browser's tenant-specific origin plus the persisted tenant ID keep each
subdomain's cart isolated. Delivery charge and grand total are reported as unavailable instead of
assuming a zero delivery charge.

## 4. Shipping information

Checkout collects full name, mobile, division, district, area/upazila, full address, and optional
delivery instructions. Required fields are checked; details stay in page state and are not
submitted or persisted without a verified backend endpoint.

## 5. Phone validation

Bangladesh mobile numbers accept local `01...` or country-code forms, normalize to `+880...`, and
reject malformed values. Format validity is not presented as phone verification.

## 6. Fraud-check integration readiness

Added typed phone-verification and fraud-check provider/result contracts in `lib/checkout.ts`.
The UI shows **Not checked** because no backend/provider exists. No OTP, fraud score, or safety
claim is generated.

## 7. COD implementation

The backend supports only `COD`. The placement request sends `paymentMethod: "COD"`. A successful
response returned `paymentStatus: "PENDING"` and did not mark COD paid. No card data or online
gateway is collected or integrated.

## 8. Order API verification

The verified backend source now exposes public `POST /api/orders/guest` and ADMIN
`GET /api/orders` / `GET /api/orders/{id}` contracts. Guest placement requires the tenant
filter/header and an `Idempotency-Key`. The exact request/response mapping is in
[order-shipping-api-mapping.md](./order-shipping-api-mapping.md).

## 9. Courier integration preparation

Added provider-neutral types for recipient/parcel mapping, provider configuration metadata,
delivery quotes, shipment creation/tracking, normalized status, and errors. No live adapters,
provider endpoints, secrets, or browser-to-courier calls exist. Details are in
[courier-integration-guide.md](./courier-integration-guide.md).

## 10–12. Pathao, Steadfast, and Carrybee

- **Pathao:** Not configured; no API documentation/credentials supplied; no calls made.
- **Steadfast:** Not configured; no API documentation/credentials supplied; no calls made.
- **Carrybee:** Not configured; no API documentation/credentials supplied; no calls made.

ADMIN Store Settings shows status placeholders only. Credentials must be configured in a trusted
backend secret store after secure backend support is provided.

## 13. Multi-tenant testing

Read-only backend checks on 2026-12-09:

| Tenant      | `GET /api/tenants/current` | Returned tenant ID | `GET /api/products?page=0&size=1` | Returned product tenant ID |
| ----------- | -------------------------: | -----------------: | --------------------------------: | -------------------------: |
| `hairshop`  |                      `200` |                `1` |                             `200` |                        `1` |
| `clothshop` |                      `200` |                `2` |                             `200` |                        `2` |

Cross-tenant product-detail probes returned `404`: product ID `6` under `hairshop` and product ID
`2` under `clothshop`.

Browser smoke checks at `hairshop.localhost:3000` and `clothshop.localhost:3000` confirmed:

- each catalog shows its own tenant's products;
- adding a product from a card and product detail redirects to `/cart`;
- rapid double-click on a product card leaves its quantity at one;
- each cart retained its own tenant's product and did not show the other tenant's item after
  refresh; and
- Bangladeshi phone format validation rejected an invalid number and normalized a valid local
  number to `+8801712345678`.

Guest order placement was successfully verified once for `clothshop` on 2026-12-16. Cross-tenant
product isolation was also reverified with live catalog/detail requests.

## 14. Files changed

- `app/cart/page.tsx`
- `app/checkout/page.tsx`
- `app/dashboard/orders/page.tsx`
- `app/dashboard/orders/[id]/page.tsx`
- `lib/api.ts`
- `app/dashboard/settings/page.tsx`
- `app/page.tsx`
- `app/products/[id]/page.tsx`
- `components/dashboard/CourierIntegrationsPlaceholder.tsx`
- `components/storefront/AddToCartButton.tsx`
- `lib/checkout.ts`
- `lib/couriers/contracts.ts`
- `lib/store.ts`
- `docs/phase-6/order-shipping-api-mapping.md`
- `docs/phase-6/courier-integration-guide.md`
- `docs/phase-6/phase-6-completion-report.md`

The pre-existing working-tree modification in `app/dashboard/page.tsx` was not changed.

## 15. Actual HTTP responses

- `GET /api/tenants/current` with `X-Tenant-Subdomain: hairshop`: `200`, tenant ID `1`.
- `GET /api/products?page=0&size=1` with `X-Tenant-Subdomain: hairshop`: `200`, returned
  product `tenantId` `1`.
- `GET /api/tenants/current` with `X-Tenant-Subdomain: clothshop`: `200`, tenant ID `2`.
- `GET /api/products?page=0&size=1` with `X-Tenant-Subdomain: clothshop`: `200`, returned
  product `tenantId` `2`.
- `GET /api/products/6` with `X-Tenant-Subdomain: hairshop`: `404`.
- `GET /api/products/2` with `X-Tenant-Subdomain: clothshop`: `404`.
- Guest order placement to `POST /api/orders/guest` on `clothshop`: `201` confirmed, order reference
  `ORD-20261216-MHTFXH`, status `PENDING`, COD payment status `PENDING`, total `19.99 BDT`.
- Product `GET /api/products/6` after placement: `200`, stock changed from `100` to `99`.
- Unknown tenant guest checkout: `404 {"status":404,"message":"Tenant not found"}`.
- Unavailable product guest checkout: `400 {"status":400,"message":"One or more products are not available"}`.
- CORS preflight for `clothshop.localhost:3000`: `200`, allowing `Idempotency-Key`.

## 16. Quality checks

- `pnpm run typecheck` — passed.
- `pnpm run lint` — passed.
- `pnpm run build` — passed in an isolated source copy.
- `git diff --check` — passed.
- Browser smoke checks covered cart add/remove, checkout validation, a live COD placement,
  confirmation, cart clearing, stock decrement, tenant separation, and mobile overflow.

## 17. Missing backend APIs

No order-status update endpoint, shipment-status endpoint, payment-provider endpoint, OTP/phone
verification contract, fraud-check contract, or secure courier contract was found. COD remains
initially `PENDING` and is not marked paid.

## 18. Blocked tests

ADMIN order list/detail rendering was implemented but credentialed dashboard visibility was not
tested. Backend duplicate-idempotency behavior needs a repeated request with the same key. OTP,
fraud, courier, and payment-provider integrations remain blocked by missing contracts.
