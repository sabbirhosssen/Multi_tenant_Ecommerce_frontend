# Verified Request and Response Types

Types below reflect backend DTOs/entities and the live JSON field names. They are documentation contracts, not generated types. `?` indicates an optional or nullable value based on the Java model; date strings are expected JSON representations of Java `LocalDateTime`.

## Authentication

### `POST /api/auth/register`

```ts
interface RegisterRequest {
  email: string; // required, email, max 255
  password: string; // required, 8–72 characters
  fullName: string; // required, max 255
  phone?: string; // max 20
}
```

### `POST /api/auth/login`

```ts
interface LoginRequest {
  email: string; // required, email
  password: string; // required
}
```

### Auth response

Both operations return:

```ts
interface AuthResponse {
  token: string;
  tokenType: string; // "Bearer"
  expiresInMs: number;
  user: UserProfileResponse;
}

interface UserProfileResponse {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  role: string; // current service assigns "ADMIN" or "CUSTOMER"
  emailVerified: boolean;
  createdAt: string;
}
```

## Profile

```ts
interface UpdateProfileRequest {
  fullName: string; // required, max 255
  phone?: string; // max 20
}

interface ChangePasswordRequest {
  currentPassword: string; // required
  newPassword: string; // required, 8–72 characters
}
```

`GET /api/profile` and `PUT /api/profile` return `UserProfileResponse`. Password change returns `204 No Content`.

## Tenant

`GET /api/tenants/current` returns:

```ts
interface TenantResponse {
  id: number;
  name: string;
  subdomain: string;
  logo: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  isActive: boolean;
}
```

The live response uses a numeric `id`, matching the current frontend `Tenant` type. `isActive` is derived from `subscriptionStatus === "ACTIVE"`.

## Business

### Request

`POST /api/business` and `PUT /api/business` accept:

```ts
interface BusinessRequest {
  name: string; // required, max 255
  description?: string;
  email?: string; // email format, max 255
  phone?: string; // max 20
  address?: string; // max 255
  city?: string; // max 100
  country?: string; // max 100
  logoUrl?: string; // max 255
}
```

### Response

```ts
interface BusinessResponse {
  id: number;
  name: string;
  description: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
```

The current frontend `Business` interface matches the response fields above; tenant and owner IDs are not included in the backend DTO.

## Product and pagination

The backend returns the JPA entity directly; it does not define a product request/response DTO.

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

The live `Page<Product>` response included these top-level fields:

```ts
interface SpringPage<T> {
  content: T[];
  empty: boolean;
  first: boolean;
  last: boolean;
  number: number;
  numberOfElements: number;
  pageable: object;
  size: number;
  sort: object;
  totalElements: number;
  totalPages: number;
}
```

Requests use Spring Data paging parameters (`page`, `size`). The current frontend `PaginatedResponse` does not include `pageable` or `sort`, and has optional `currentPage`/`pageSize` names that the backend does not return. Its required core fields otherwise match.

## Error response

```ts
interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string>; // validation errors only
}
```

Security/filter errors and controller validation errors are emitted through separate backend paths; the client should treat the shape as best-effort and retain the HTTP status.

### Source references

- [AuthDtos](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/dto/AuthDtos.java)
- [BusinessDtos](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/dto/BusinessDtos.java)
- [Product entity](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/model/Product.java)
- [Tenant entity](https://github.com/sabbirhosssen/Multi_tenant_Ecommerce_backend/blob/1314786ba8600a12c55917f1674fe7abba3bff13/src/main/java/com/sabbirhosssen/saas_ecommerce_backend/model/Tenant.java)
