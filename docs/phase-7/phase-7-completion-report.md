# Phase 7 Store Setup and Owner Onboarding Completion Report

Date: 2026-12-17

## Scope completed

Phase 7 adds public store provisioning and initial owner-onboarding UI while preserving the
existing storefront, guest checkout, COD, cart isolation, authentication, and dashboard
authorization.

## Backend contracts used

| Method | Endpoint                                        | Request / response                                                                   |
| ------ | ----------------------------------------------- | ------------------------------------------------------------------------------------ |
| `GET`  | `/api/onboarding/check-subdomain?subdomain=...` | Returns `{ subdomain, available }`.                                                  |
| `POST` | `/api/onboarding/register-store`                | Returns `201 { storeName, subdomain, authentication }` with the real `AuthResponse`. |

`RegisterStoreRequest` fields are:

- `storeName`
- `subdomain`
- `ownerFullName`
- `ownerEmail`
- `ownerPhone`
- `password`

The frontend sends no role. The backend creates the tenant, initial owner, and sets the owner's
role to `ADMIN`.

## Frontend changes

- Added `/create-store`.
- Added debounced subdomain availability checks.
- Added reserved and taken-subdomain handling.
- Added store, owner, password, and confirmation validation.
- Added duplicate-submit locking.
- Added real backend response handling and owner JWT persistence.
- Redirects successful provisioning to the tenant dashboard settings route.
- Updated the platform homepage Set Up Your Store link to `/create-store`.
- Improved login role handling:
  - `ADMIN` may enter `/dashboard`.
  - `CUSTOMER` is redirected to the storefront when dashboard access is requested.
  - invalid credentials show the backend login error.
- Added dashboard setup steps based on real business/profile and product data.
- Appearance configuration remains unavailable because no supported tenant-appearance API exists.

## Existing tenant registrations

The existing `/register` flow remains tenant-host based. It sends no role and relies on the backend
to assign `ADMIN` to the new tenant's initial owner or `CUSTOMER` to subsequent users.

## Live HTTP verification

| Probe                           | Result                                        |
| ------------------------------- | --------------------------------------------- |
| Hairshop subdomain availability | `{ subdomain: "hairshop", available: false }` |
| Reserved `admin` availability   | `400 Subdomain is reserved`                   |
| Short subdomain `xx`            | `400 Subdomain must be 3-63...`               |
| Taken `hairshop` registration   | `409 Subdomain is already registered`         |
| Invalid hairshop login          | `401 Invalid email or password`               |
| Invalid clothshop login         | `401 Invalid email or password`               |
| Onboarding POST CORS preflight  | Allowed POST and JSON from `localhost:3000`   |

No successful store provisioning request was submitted. No fake tenant, JWT, role, or order was
created for testing.

## Browser verification

- `/create-store` rendered on desktop and mobile.
- Taken `hairshop` subdomain showed unavailable.
- Available `phase7new` subdomain showed available.
- Password mismatch blocked submission.
- Hairshop login with intentionally invalid credentials returned `401`.
- The `/create-store` page contained no Create Account link.
- No successful write request was sent.
- Mobile and tablet layouts had no horizontal overflow.

## Known limitations

- No real credentials were available for ADMIN/CUSTOMER login verification.
- No successful store provision was submitted to avoid creating a real tenant outside the user's
  explicit test workflow.
- Existing tenant appearance APIs remain unavailable.
- Store tenant URLs are still hostname-based and cannot change tenant metadata through this frontend.

## Quality checks

- `pnpm run typecheck`: passed
- `pnpm run lint`: passed
- `pnpm run build`: passed in an isolated source copy
- `git diff --check`: passed
