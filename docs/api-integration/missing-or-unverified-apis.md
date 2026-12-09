# Missing or Unverified Backend APIs

Source checked: backend repository commit
[`1314786ba8600a12c55917f1674fe7abba3bff13`](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/tree/1314786ba8600a12c55917f1674fe7abba3bff13).
These capabilities were not found in its controllers, DTOs, entities, or repositories. They must not be simulated as successful frontend operations.

## Required for SaaS owner onboarding and stores

- Tenant/store creation from owner registration.
- Subdomain availability/reservation and conflict response.
- Linking a newly registered owner to the newly provisioned tenant.
- Store lifecycle operations/statuses (`DRAFT`, `PUBLISHED`, `SUSPENDED`) and publish action.
- Updating tenant metadata (name, logo, colors, domain, and status). `GET /api/tenants/current` is read-only.
- Store banner, theme, currency, shipping configuration, and full store settings.
- A production dashboard tenant identity flow when the dashboard is served from the platform apex. Existing auth and business requests require a resolved tenant.

`POST /api/business` is not a substitute for tenant creation: it creates a business row for the already-resolved tenant.

## Required for storefront commerce

- Category list/create/update/delete APIs. The current product `category` is a string.
- Order creation, order retrieval, order status updates, customer order history, and order tracking.
- Payment method/provider setup, payment authorization/capture, and payment status.
- Server-side price/discount/tax/shipping calculation and checkout validation.
- Stock availability validation/reservation and concurrency-safe inventory updates.
- Real order confirmation payload/ID. No current response can verify an order was placed.

## Required for management and content

- Tenant customer list/detail endpoints.
- Analytics/aggregate endpoints for revenue, orders, products, customers, and time series.
- Product image upload/storage endpoint. Current product model only has `imageUrl`.
- Product discount price and other requested merchandising fields.
- Product search/filter/sort contract if those operations must be backend-side.
- Product update support for SKU and image URL. `ProductController.updateProduct` currently does not assign either field.

## Authentication gaps / behavior requiring product confirmation

- Forgot-password and reset-password token flows.
- Email verification/resend flow. `emailVerified` is returned, but no verification endpoint was found.
- Logout/revocation. Current JWT is stateless and no revoke endpoint is present.
- The first registration within each tenant automatically receives `ADMIN`; later registrations become `CUSTOMER`. This does not model a global SaaS owner registration flow and should be confirmed before exposing public sign-up as owner provisioning.

## Tenant availability boundary

`TenantResponse.isActive` reflects whether subscription status equals `ACTIVE`, but the current `TenantFilter` resolves the tenant without rejecting inactive tenants. The model has subscription status, not the requested draft/published lifecycle. A storefront frontend can display an unavailable state, but it cannot enforce backend access or prevent direct API access.

## Verified vs. not verified

- Source-verified: endpoints listed in [api-endpoints.md](./api-endpoints.md).
- Live-shape-verified: tenant response fields and paginated product response field names for the configured local `hairshop` tenant.
- Product writes were exercised through the dashboard using one temporary QA product; it was created, edited, and deleted, then confirmed absent from the refreshed list. Login POST and profile/business profile mutations were not repeated; no password was supplied and existing user/business records were preserved.
- An unknown local tenant lookup returned `404`. The frontend tenant resolver no longer falls back to the configured development tenant for unknown hosts.
- No order, category, customer, analytics, upload, forgot-password, or tenant-provisioning routes were present in the inspected source.
