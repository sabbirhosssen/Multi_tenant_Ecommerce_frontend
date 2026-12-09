# Phase 5 Storefront Completion Report

## Status

The tenant-aware storefront implementation is complete. Multi-tenant storefront validation has now
been performed for `hairshop` and `clothshop` using live read-only backend requests. Authentication,
authenticated profile behavior, and ADMIN dashboard access remain unverified because no authorized
account/session was available. No backend code or database was changed.

## Storefront architecture

- Tenant context is derived only from a single-label subdomain under `.localhost` or
  `shopshoily.com`. Bare platform hosts do not use a development tenant fallback.
- A tenant host must resolve through `GET /api/tenants/current`; the returned subdomain is checked
  against the hostname before store content is rendered.
- Optional branding/contact data comes from `GET /api/business`. A `404` is treated as an
  unconfigured business profile; other errors are surfaced as a branding limitation.
- Product catalog and detail responses are checked against the resolved tenant before display.
  Backend tenant filtering remains the security boundary.
- Cart state remains client-side. It hydrates after navigation, stores the resolved tenant ID, and
  drops persisted items when the resolved tenant changes. Stock limits are based on last-returned
  product data and are not an order-time validation.
- The platform root shows a platform landing page. Unknown tenant hosts show an unavailable state
  without loading a default catalog.

## APIs verified

Read-only checks against the local Spring backend:

| API/check                                                 | Result                                                    |
| --------------------------------------------------------- | --------------------------------------------------------- |
| `GET /api/tenants/current` for `hairshop`                 | `200`; tenant ID `1`                                      |
| `GET /api/tenants/current` for `clothshop`                | `200`; tenant ID `2`                                      |
| `GET /api/business` for `hairshop`                        | `200`                                                     |
| `GET /api/business` for `clothshop`                       | `404`; no business profile is configured                  |
| `GET /api/products?page=0&size=100` for both tenants      | `200`; five products per tenant, with matching tenant IDs |
| `GET /api/products/category/Conditioner?page=0&size=12`   | `200`; returned the matching hairshop product             |
| `GET /api/products/2` on the `hairshop` host              | `200`; real hairshop product details loaded               |
| `GET /api/products/6` on the `clothshop` host             | `200`; real clothshop product details loaded              |
| `GET /api/products/999999` on the `hairshop` host         | `404`; product unavailable state shown                    |
| Tenant resolution for unknown hosts (`crimshop`, test ID) | `404`; unavailable state shown                            |
| `GET /api/tenants/current` without a tenant header        | `400`; backend requires tenant resolution                 |
| Bare platform root                                        | No default tenant or catalog rendered                     |

## Multi-Tenant Validation: hairshop vs clothshop

All backend requests in this section were read-only `GET` requests. No products or tenant data were
modified.

### Passed

| Test                               | Result                                                                                                                                                                                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resolve each hostname              | `hairshop.localhost` resolved to `Hair Shop` (`hairshop`), tenant ID `1`; `clothshop.localhost` resolved to `Cloth Shop` (`clothshop`), tenant ID `2`. Both tenant APIs returned `200`.                                                                                                                             |
| Load each business profile         | Hairshop `GET /api/business`: `200`, business ID `1`, name `hairshop`. Clothshop: `404`; the storefront displayed its unconfigured-contact state and used tenant metadata instead.                                                                                                                                  |
| Load real catalogs                 | Both `GET /api/products?page=0&size=100` calls returned `200` and five products. Every hairshop product had `tenantId: 1`; every clothshop product had `tenantId: 2`.                                                                                                                                               |
| Hairshop product set               | IDs `2, 3, 4, 5, 11`: Conditioner Deluxe, Hair Styling Gel, Hair Dryer Pro, Scalp Treatment Serum, Hair Dryer normal.                                                                                                                                                                                               |
| Clothshop product set              | IDs `6, 7, 8, 9, 10`: Classic T-Shirt, Denim Jeans, Casual Hoodie, Summer Dress, Leather Jacket.                                                                                                                                                                                                                    |
| Open product details               | Hairshop product `2` returned `200` and rendered Conditioner Deluxe. Clothshop product `6` returned `200` and rendered Classic T-Shirt.                                                                                                                                                                             |
| Cross-tenant product detail checks | All five hairshop product IDs requested under clothshop returned `404`. All five clothshop product IDs requested under hairshop returned `404`.                                                                                                                                                                     |
| Switch hostnames and refresh       | Each catalog was loaded, refreshed, switched to the other hostname, refreshed again, and switched back. Each page consistently showed only its tenant’s brand and five product names; no stale catalog was observed.                                                                                                |
| Cart separation                    | Both tenant carts were empty before testing. Adding Conditioner Deluxe showed one item on hairshop and zero on clothshop. Adding Classic T-Shirt then showed one item on clothshop; switching back retained the separate hairshop item. Both temporary cart items were removed and both carts were empty afterward. |
| Unknown tenant                     | Unknown tenant resolution returned `404`; browser displayed an unavailable state with zero product cards. `crimshop` also remained unavailable.                                                                                                                                                                     |
| Bare platform hostname             | `localhost:3000` rendered the Shopshoily platform landing with zero product cards, not either tenant’s catalog. The backend returns `400` for tenant resolution without a tenant header.                                                                                                                            |

### Failed

None of the tests above failed.

### Blocked / limitations

- Clothshop has no business profile (`GET /api/business` returned `404`), so real business-profile
  content could not be verified for that tenant. The missing-profile UI state was verified.
- The cross-tenant `404` results cover all currently returned product IDs for these two tenants, but
  they are not a comprehensive proof of backend tenant isolation. Backend security and repository
  scoping remain authoritative.
- No authenticated account was used, so customer/admin login, profile, logout, and dashboard
  authorization were not part of this tenant validation.

`POST /api/auth/login`, `POST /api/auth/register`, and authenticated `GET /api/profile` were not
called. Registration and login remain shared tenant-scoped endpoints; the backend-assigned role is
preserved. The registration page warns that the first tenant account can receive `ADMIN`.

## Features completed

- Platform and tenant host handling, tenant verification, tenant-specific branding, and unavailable
  states.
- The platform homepage links to the existing sign-in and registration routes for accounts on
  existing stores. On the platform host, both routes show a tenant-address requirement; their forms
  only load on a tenant subdomain. The store-setup action explains that provisioning is not
  supported.
- Existing tenants can use separate subdomains. New tenant provisioning and a public store
  directory remain unavailable because the backend exposes neither API.
- Responsive product catalog with backend pagination and category filtering. Search is explicitly
  limited to the currently loaded page because no search API exists.
- Product details, availability display, quantity limits, and tenant checks.
- Persisted local cart with add/remove/update, subtotal, tenant scoping, and hydration handling.
- Checkout is explicitly unavailable. It collects no payment details and does not claim an order
  was placed.
- Shared responsive header/footer and optional business profile branding.
- Tenant header navigation is limited to Shop, About, and Cart. The About page uses the resolved
  tenant and only displays business profile fields returned by the backend; an absent profile is
  shown as an explicit empty state.
- Shared registration flow now routes according to the actual returned role and does not promote
  `CUSTOMER` users.
- Dashboard APIs require a tenant host; the existing `ADMIN` role guard remains in place. The
  dashboard on a platform host presents a tenant-address notice rather than requesting
  tenant-scoped data.

## Responsive and browser verification

- Valid `hairshop.localhost` storefront loaded real tenant, business, product, category, and detail
  data.
- Cart add/remove and persistence across navigation were exercised with a real catalog product;
  the cart was returned to empty.
- Mobile navigation opened and exposed its links.
- Product listing and product detail layouts had no horizontal overflow at:
  - Desktop: `1440×900`
  - Tablet: `820×1180`
  - Mobile: `390×844`
- An unauthenticated `/dashboard/products` deep link redirected to
  `/login?next=%2Fdashboard%2Fproducts`, preserving the requested route.
- `localhost:3000/login` displays the sign-in form with a required store-subdomain field. The
  tenant subdomain is sent as `X-Tenant-Subdomain`, matching the verified backend login contract.
- `localhost:3000/register` displays an account form requiring an existing store subdomain.
  Registration uses the verified tenant-scoped endpoint; it does not create a tenant.
- After a successful backend registration response, the page displays the assigned role and a
  completion message, then redirects to `/login`. No returned token is stored or treated as a
  successful sign-in.
- Set Up Your Store navigates to the homepage explanation that tenant provisioning, subdomain
  reservation, and publishing are unavailable; it does not create a tenant.
- Browser verification confirmed the Create Account CTA links to `/register`; both platform and
  tenant-host forms explain backend-assigned roles. The platform form requires the existing store
  subdomain.
- Registration form rendering was checked on desktop, tablet, and mobile for both `localhost` and
  `hairshop.localhost`; the platform form shows the subdomain field, the tenant form derives it from
  the hostname, and neither layout overflowed horizontally.
- Checkout showed the unavailable state and no payment inputs.

## Platform homepage, tenant navigation, and About page update

| Test                       | Result                                                                                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Platform landing           | `localhost:3000` shows the Shopshoily platform brand and hero, with no tenant catalog or default tenant.                                                                      |
| Sign In destination        | The CTA points to `/login`; the platform-host form asks for the existing store subdomain before submitting tenant-scoped authentication.                                      |
| Login tenant context       | The form sends the selected subdomain as `X-Tenant-Subdomain` and retains it with authenticated state for root-host dashboard requests.                                       |
| Login redirect             | After successful login, the requested same-origin deep link is preserved or the user is sent to `/dashboard`.                                                                 |
| Role protection            | The existing dashboard guard still requires `ADMIN`; a `CUSTOMER` login is routed to the dashboard but remains denied by that guard. Role behavior was not credential-tested. |
| Create Account destination | The CTA points to `/register`; the form accepts an existing store subdomain and does not claim to provision a new tenant.                                                     |
| Registration completion    | Implemented to display the backend-assigned role and completion message, then redirect to `/login`. No token is persisted; a real registration was not submitted.             |
| Set Up Your Store behavior | The CTA scrolls to the honest limitation notice. No tenant-creation API or setup flow is simulated.                                                                           |
| Tenant navigation          | Desktop and opened mobile navigation expose only Shop, About, and Cart.                                                                                                       |
| Hairshop About             | Resolved Hair Shop data. Business profile returned `200`; the page displayed actual profile description, email, phone, and address fields.                                    |
| Clothshop About            | Resolved Cloth Shop data. Business profile returned `404`; the page showed the explicit unconfigured-profile state and did not invent details.                                |
| Unknown tenant             | `unknownstore.localhost:3000` remained unavailable with “Tenant not found”; no storefront content loaded.                                                                     |
| Responsive layouts         | Platform homepage and tenant Shop, About, and Cart had no horizontal overflow at desktop (`1440×900`), tablet (`820×1180`), or mobile (`390×844`).                            |

## Quality checks

| Check                   | Result                                                                                                      |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| `pnpm run typecheck`    | Passed                                                                                                      |
| `pnpm run lint`         | Passed with `--max-warnings=0`                                                                              |
| `pnpm run build`        | Passed in an isolated copy of the updated source to avoid disturbing the already-running development server |
| `git diff --check`      | Passed                                                                                                      |
| Targeted Prettier check | Passed                                                                                                      |

## Missing APIs and blocked verification

- No order creation, order retrieval, payment, shipping, server-side cart, stock reservation, or
  authoritative checkout validation APIs.
- No tenant provisioning, subdomain availability, store publishing, banner, currency, or theme
  configuration APIs. The homepage links to registration for existing tenants and clearly states
  that it cannot set up a new store or provide a store directory. `isActive` is not a
  published-store status.
- No category management/list API, catalog search/sort API, customer directory, saved addresses, or
  customer order history.
- No customer-only registration or role assignment contract.
- No authorized account credentials/session were available. JWT login/token persistence, profile
  retrieval, registration, logout, `ADMIN` dashboard access, and `CUSTOMER` denial were not tested
  in this phase.
- The platform login form and tenant-subdomain input were browser-verified, but no credentials were
  submitted. The numeric tenant ID is not a supported login field; the verified API requires the
  store subdomain header.
- No registration request was submitted because a successful registration would create a real
  tenant user. The success-message and redirect sequence was therefore not verified against a live
  registration response.
- The business-profile `404` state was observed for clothshop. Both current tenants have products,
  so the empty-catalog UI state was not exercised against live data.

## Remaining work

1. Retest login, role-based dashboard access, profile, and logout with an authorized account on its
   tenant subdomain.
2. Use backend integration/security testing for broader tenant-isolation assurance beyond the
   currently enumerated product IDs.
3. Add backend support before implementing checkout, payment, order history, currency, publish
   status, or customer-only onboarding.
4. Exercise empty business-profile and empty-catalog states when a suitable tenant is available.
