# Verified Backend API Endpoints

This inventory is based on the read-only backend checkout at commit
[`1314786ba8600a12c55917f1674fe7abba3bff13`](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/tree/1314786ba8600a12c55917f1674fe7abba3bff13)
and, where noted, live responses from `http://localhost:8080`.

## Shared request rules

- API prefix: `/api`.
- Every `/api/**` request must resolve a tenant. Send `X-Tenant-Subdomain` with the tenant's subdomain. The backend validates its format and looks it up; without the header it attempts to resolve a recognized tenant subdomain from `Host`.
- Protected requests use `Authorization: Bearer <token>`. JWT tenant claims must match the resolved request tenant.
- CORS allows `GET`, `POST`, `PUT`, `DELETE`, and `OPTIONS`; configured request headers include `Authorization`, `Content-Type`, and `X-Tenant-Subdomain`.
- Error responses generally contain `{ "status": number, "message": string }`. Validation errors additionally include an `errors` object keyed by field.

## Endpoints

| Method and path                                        | Access                      | Request                              | Response / behavior                                                                                                                                    |
| ------------------------------------------------------ | --------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST /api/auth/register`                              | Public, but tenant required | `RegisterRequest`                    | `201 AuthResponse`. First registered user for that tenant is assigned `ADMIN`; later registrations are `CUSTOMER`.                                     |
| `POST /api/auth/login`                                 | Public, but tenant required | `LoginRequest`                       | `200 AuthResponse`; credentials are looked up within the resolved tenant.                                                                              |
| `POST /api/onboarding/register-store`                  | Public                      | `RegisterStoreRequest`               | `201 StoreRegistrationResponse`; creates the tenant and initial `ADMIN` owner and returns real authentication.                                         |
| `GET /api/onboarding/check-subdomain?subdomain=...`    | Public                      | Subdomain query parameter            | `200 SubdomainAvailabilityResponse`; reserved/invalid subdomains return `400`.                                                                         |
| `GET /api/tenants/current`                             | Public, tenant required     | None                                 | `200 TenantResponse`; `404` if no tenant is found.                                                                                                     |
| `GET /api/business`                                    | Public, tenant required     | None                                 | `200 BusinessResponse`; `404` if the tenant has no business profile.                                                                                   |
| `POST /api/business`                                   | `ADMIN`                     | `BusinessRequest`                    | `201 BusinessResponse`; `409` if a business already exists for the tenant.                                                                             |
| `PUT /api/business`                                    | `ADMIN`                     | `BusinessRequest`                    | `200 BusinessResponse`; `404` if no business profile exists.                                                                                           |
| `GET /api/products?page=0&size=12`                     | Public, tenant required     | Spring `Pageable` query parameters   | `200 Page<Product>` containing active products for this tenant.                                                                                        |
| `GET /api/products/{id}`                               | Public, tenant required     | Product ID                           | `200 Product`; `404` if not found for this tenant.                                                                                                     |
| `GET /api/products/category/{category}?page=0&size=12` | Public, tenant required     | Category path segment and `Pageable` | `200 Page<Product>` for the tenant and exact category.                                                                                                 |
| `POST /api/products`                                   | `ADMIN`                     | Product entity JSON                  | `201 Product`; backend assigns the current tenant and generated ID.                                                                                    |
| `PUT /api/products/{id}`                               | `ADMIN`                     | Product entity JSON                  | `200 Product`; updates name, description, price, category, stock quantity, and active status. Current implementation does not update SKU or image URL. |
| `DELETE /api/products/{id}`                            | `ADMIN`                     | Product ID                           | `204` on deletion; `404` if not found for this tenant.                                                                                                 |
| `GET /api/profile`                                     | Authenticated               | None                                 | `200 UserProfileResponse`.                                                                                                                             |
| `PUT /api/profile`                                     | Authenticated               | `UpdateProfileRequest`               | `200 UserProfileResponse`; updates full name and phone.                                                                                                |
| `PUT /api/profile/password`                            | Authenticated               | `ChangePasswordRequest`              | `204`; verifies the current password and saves the new password.                                                                                       |

### Media endpoints (verified Phase 8 backend contract)

All upload, replace, association, and delete operations require an ADMIN token
for the currently resolved tenant. Multipart requests use one file part named
`image`; accepted formats are JPEG, PNG, and WebP, with a default 5 MiB limit.
The frontend must not send a tenant ID or set the multipart boundary itself.

| Method and path                          | Request           | Response / behavior                                                                                           |
| ---------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------- |
| `POST /api/business/logo`                | Multipart `image` | Replaces and publishes the tenant business logo; returns media metadata and updates `Business.logoUrl`.       |
| `POST /api/business/banner`              | Multipart `image` | Replaces and publishes the tenant business banner; returns media metadata.                                    |
| `POST /api/products/{productId}/image`   | Multipart `image` | Replaces the product's single image; returns media metadata.                                                  |
| `DELETE /api/products/{productId}/image` | None              | Removes the product image association and stored media; `204`.                                                |
| `POST /api/media?category={category}`    | Multipart `image` | Creates private, unassociated media for one of the defined categories.                                        |
| `PUT /api/media/{mediaId}`               | Multipart `image` | Replaces a tenant-owned media item without changing its association.                                          |
| `DELETE /api/media/{mediaId}`            | None              | Deletes tenant-owned media and clears supported business/product associations; `204`.                         |
| `GET /api/media/{mediaId}`               | None              | Returns image bytes only for the resolved tenant and an intentionally published association; otherwise `404`. |

`GET /api/business` includes `bannerUrl`; product responses retain the existing
`imageUrl` field. The backend supports one product image, not a gallery. It
defines `CATEGORY_IMAGE` and `ABOUT_IMAGE` upload categories but has no
association or retrieval-by-page/category contract for those images, so the
frontend does not present them as persistent category/About content.

### Source references

- [AuthController](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/controller/AuthController.java)
- [TenantController](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/controller/TenantController.java)
- [BusinessController](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/controller/BusinessController.java)
- [ProductController](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/controller/ProductController.java)
- [ProfileController](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/controller/ProfileController.java)
- [SecurityConfig](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/config/SecurityConfig.java)
- [TenantFilter](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/filter/TenantFilter.java)

Live response field names for `GET /api/tenants/current` and `GET /api/products` were checked using the `hairshop` tenant header. Exact DTO fields and frontend type mismatches are detailed in [request-response-types.md](./request-response-types.md).
