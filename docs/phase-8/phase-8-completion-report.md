# Phase 8 — Store Branding and Product Media

## Implementation

- Added reusable image preview, upload, store-logo, store-banner, product-image
  upload, and product-image display components.
- Added authenticated multipart API methods for business logo/banner uploads,
  product image replacement/removal, and tenant-owned media deletion.
- Media previews fetch backend-managed image bytes through the existing Axios
  client, which attaches the current tenant hostname and any stored ADMIN
  token. Image bytes stay in short-lived object URLs in component memory; they
  are not persisted to local storage or Zustand.
- Added image management to Store Settings and product create/edit flows.
  Product creation saves the product first, then uploads its image. If that
  second operation fails, the UI reports that the product exists and links to
  its edit screen rather than claiming the image was saved.
- Storefront header/home/About, product cards/details, cart, checkout summary,
  and dashboard product list/details now render backend-managed and legacy
  image URLs with empty-image fallbacks.

## Verified backend contract

The implementation was checked against the local Phase 8 backend report,
controller, and DTO source. Uploads use a multipart part named `image`, JPEG,
PNG, or WebP, with a default maximum of 5 MiB. The browser does not set the
multipart boundary.

- `POST /api/business/logo` and `POST /api/business/banner`
- `POST /api/products/{productId}/image`
- `DELETE /api/products/{productId}/image`
- `DELETE /api/media/{mediaId}`
- `GET /api/media/{mediaId}` for public, tenant-associated images

`GET /api/business` returns `bannerUrl`; product responses keep the existing
`imageUrl`. Backend authorization and tenant ownership checks remain
authoritative.

## Scope limitations and live verification

- The backend supports one product image, not a gallery.
- `CATEGORY_IMAGE` and `ABOUT_IMAGE` are accepted media categories, but there
  is no backend association/persistence contract for category or About content.
  No frontend-only persistence was added.
- Backend Phase 8 verification reports zero media metadata rows. The frontend
  was not tested with an authenticated ADMIN upload or deletion, to avoid
  mutating a real tenant without an authorized test account. Therefore actual
  successful upload, replace, delete, progress, and persisted display remain
  unverified against the live database.
- Browser checks confirmed tenant-specific storefront data for hairshop and
  clothshop. Direct, read-only backend requests for nonexistent media ID `1`
  returned `404` for both tenant headers. This does not substitute for testing
  an existing associated media record or a cross-tenant media attack.
- Responsive browser checks covered the platform homepage; tenant home,
  About, cart, product detail, and mobile navigation at desktop, tablet, and
  mobile widths. No horizontal overflow was observed. Authenticated dashboard
  image controls were not browser-tested because no ADMIN session was
  available.

## Quality checks

- `pnpm run typecheck` — passed.
- `pnpm run lint` — passed.
- `pnpm run build` — passed using an isolated copy with local hard-linked
  dependencies so the running development server was not disturbed.
- `git diff --check` — passed.
