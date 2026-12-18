import axios, { AxiosInstance } from 'axios';

// Types
export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  sku: string;
  stockQuantity: number;
  category: string | null;
  imageUrl: string | null;
  isActive: boolean;
  tenantId: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductInput {
  name: string;
  description: string | null;
  price: number;
  sku: string;
  stockQuantity: number;
  category: string | null;
  imageUrl: string | null;
  isActive: boolean;
}

export interface Tenant {
  id: number;
  name: string;
  subdomain: string;
  logo: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  isActive: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
  currentPage?: number;
  pageSize?: number;
}

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  phone?: string | null;
  role: 'CUSTOMER' | 'ADMIN';
  emailVerified: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInMs: number;
  user: UserProfile;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Business {
  id: number;
  name: string;
  description: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export type MediaCategory =
  'STORE_LOGO' | 'STORE_BANNER' | 'PRODUCT_IMAGE' | 'CATEGORY_IMAGE' | 'ABOUT_IMAGE';

export interface MediaResponse {
  id: number;
  category: MediaCategory;
  contentType: string;
  fileSize: number;
  url: string;
  createdAt: string;
}

export type UploadProgressHandler = (percentage: number) => void;

export interface BusinessRequest {
  name: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  logoUrl?: string;
}

export interface RegisterStoreRequest {
  storeName: string;
  subdomain: string;
  ownerFullName: string;
  ownerEmail: string;
  ownerPhone: string;
  password: string;
}

export interface SubdomainAvailabilityResponse {
  subdomain: string;
  available: boolean;
}

export interface StoreRegistrationResponse {
  storeName: string;
  subdomain: string;
  authentication: AuthResponse;
}

export interface GuestOrderItemRequest {
  productId: number;
  quantity: number;
}

export interface GuestOrderRequest {
  customerName: string;
  customerPhone: string;
  recipientName?: string;
  recipientPhone?: string;
  division: string;
  district: string;
  area: string;
  address: string;
  deliveryInstructions?: string;
  paymentMethod: 'COD';
  items: GuestOrderItemRequest[];
}

export interface GuestOrderShippingResponse {
  recipientName: string;
  recipientPhone: string;
  division: string;
  district: string;
  area: string;
  address: string;
  deliveryInstructions: string | null;
}

export interface GuestOrderItemResponse {
  productId: number;
  productName: string;
  sku: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface GuestOrderResponse {
  id: number;
  orderReference: string;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: 'COD';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  customerName: string;
  customerPhone: string;
  shipping: GuestOrderShippingResponse | null;
  items: GuestOrderItemResponse[];
  subtotal: number;
  shippingCharge: number;
  totalAmount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderSummaryResponse {
  id: number;
  orderReference: string;
  customerName: string;
  customerPhone: string;
  shippingDistrict: string | null;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: 'COD';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  totalAmount: number;
  currency: string;
  createdAt: string;
}

export function normalizeTenantSubdomain(value: string | undefined): string | null {
  const subdomain = value?.trim().toLowerCase();
  return subdomain && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(subdomain) ? subdomain : null;
}

export function getTenantFromHost(): string | null {
  if (typeof window === 'undefined') return null;

  const host = window.location.hostname.toLowerCase();
  if (host === 'www.hairstylerbd.shop') return null;
  for (const domain of ['localhost', 'www.hairstylerbd.shop', 'hairstylerbd.shop']) {
    const suffix = `.${domain}`;
    if (host.endsWith(suffix)) {
      return normalizeTenantSubdomain(host.slice(0, -suffix.length));
    }
  }

  return null;
}

export function isPlatformHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host === 'localhost' || host === 'hairstylerbd.shop' || host === 'www.hairstylerbd.shop';
}

// Create API client
class APIClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    const backendOrigin =
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      'http://localhost:8080';
    this.baseURL = `${backendOrigin.replace(/\/+$/, '').replace(/\/api$/i, '')}/api`;

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: { 'Content-Type': 'application/json' },
    });

    this.client.interceptors.request.use((config) => {
      const isAuthRequest = config.url?.startsWith('/auth/') ?? false;
      const isGuestOrderRequest = config.url?.startsWith('/orders/guest') ?? false;
      if (typeof window !== 'undefined') {
        const token = window.localStorage.getItem('auth-token');
        if (token && !isAuthRequest && !isGuestOrderRequest) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        const hostTenant = getTenantFromHost();
        const configuredTenantHeader = config.headers['X-Tenant-Subdomain'];
        const configuredTenant =
          typeof configuredTenantHeader === 'string'
            ? normalizeTenantSubdomain(configuredTenantHeader)
            : null;
        const authenticatedTenant =
          token &&
          !isAuthRequest &&
          normalizeTenantSubdomain(
            window.localStorage.getItem('auth-tenant-subdomain') ?? undefined,
          );
        const tenant = hostTenant || configuredTenant || authenticatedTenant;
        if (tenant) {
          config.headers['X-Tenant-Subdomain'] = tenant;
        }
      }

      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: unknown) => {
        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401 &&
          typeof window !== 'undefined' &&
          error.config?.headers?.Authorization &&
          !error.config.url?.startsWith('/auth/')
        ) {
          window.dispatchEvent(new Event('auth:unauthorized'));
        }

        return Promise.reject(error);
      },
    );
  }

  // Products
  async getProducts(page: number = 0, size: number = 12): Promise<PaginatedResponse<Product>> {
    const response = await this.client.get('/products', {
      params: { page, size },
    });
    return response.data;
  }

  async getProductById(id: number): Promise<Product> {
    const response = await this.client.get(`/products/${id}`);
    return response.data;
  }

  async getProductsByCategory(
    category: string,
    page: number = 0,
    size: number = 12,
  ): Promise<PaginatedResponse<Product>> {
    const response = await this.client.get(`/products/category/${encodeURIComponent(category)}`, {
      params: { page, size },
    });
    return response.data;
  }

  async createProduct(product: ProductInput): Promise<Product> {
    const response = await this.client.post('/products', product);
    return response.data;
  }

  async updateProduct(id: number, product: ProductInput): Promise<Product> {
    const response = await this.client.put(`/products/${id}`, product);
    return response.data;
  }

  async deleteProduct(id: number): Promise<void> {
    await this.client.delete(`/products/${id}`);
  }

  async replaceProductImage(
    id: number,
    image: File,
    onProgress?: UploadProgressHandler,
  ): Promise<MediaResponse> {
    const body = new FormData();
    body.append('image', image);
    const response = await this.client.post(`/products/${id}/image`, body, {
      headers: { 'Content-Type': undefined },
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    });
    return response.data;
  }

  async removeProductImage(id: number): Promise<void> {
    await this.client.delete(`/products/${id}/image`);
  }

  async deleteMedia(id: number): Promise<void> {
    await this.client.delete(`/media/${id}`);
  }

  async getMediaImage(id: number): Promise<Blob> {
    const response = await this.client.get(`/media/${id}`, { responseType: 'blob' });
    return response.data;
  }

  resolveImageUrl(value: string): string {
    if (/^https?:\/\//i.test(value)) return value;
    if (/^blob:/i.test(value)) return value;

    try {
      const backendOrigin = new URL(this.baseURL).origin;
      return new URL(value, `${backendOrigin}/`).toString();
    } catch {
      return value;
    }
  }

  // Tenants
  async getCurrentTenant(): Promise<Tenant> {
    const response = await this.client.get('/tenants/current');
    return response.data;
  }

  async register(request: RegisterRequest, tenantSubdomain: string): Promise<AuthResponse> {
    const tenant = normalizeTenantSubdomain(tenantSubdomain);
    if (!tenant) {
      throw new Error('Enter a valid store subdomain to create an account.');
    }

    const response = await this.client.post('/auth/register', request, {
      headers: { 'X-Tenant-Subdomain': tenant },
    });
    return response.data;
  }

  async login(request: LoginRequest, tenantSubdomain: string): Promise<AuthResponse> {
    const tenant = normalizeTenantSubdomain(tenantSubdomain);
    if (!tenant) {
      throw new Error('Enter a valid store subdomain to sign in.');
    }

    const response = await this.client.post('/auth/login', request, {
      headers: { 'X-Tenant-Subdomain': tenant },
    });
    return response.data;
  }

  async getProfile(): Promise<UserProfile> {
    const response = await this.client.get('/profile');
    return response.data;
  }

  async updateProfile(request: { fullName: string; phone?: string }): Promise<UserProfile> {
    const response = await this.client.put('/profile', request);
    return response.data;
  }

  async changePassword(request: { currentPassword: string; newPassword: string }): Promise<void> {
    await this.client.put('/profile/password', request);
  }

  async getBusiness(): Promise<Business> {
    const response = await this.client.get('/business');
    return response.data;
  }

  async uploadBusinessImage(
    kind: 'logo' | 'banner',
    image: File,
    onProgress?: UploadProgressHandler,
  ): Promise<MediaResponse> {
    const body = new FormData();
    body.append('image', image);
    const response = await this.client.post(`/business/${kind}`, body, {
      headers: { 'Content-Type': undefined },
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    });
    return response.data;
  }

  async createBusiness(request: BusinessRequest): Promise<Business> {
    const response = await this.client.post('/business', request);
    return response.data;
  }

  async updateBusiness(request: BusinessRequest): Promise<Business> {
    const response = await this.client.put('/business', request);
    return response.data;
  }

  async placeGuestOrder(
    request: GuestOrderRequest,
    tenantSubdomain: string,
    idempotencyKey: string,
  ): Promise<GuestOrderResponse> {
    const tenant = normalizeTenantSubdomain(tenantSubdomain);
    if (!tenant) {
      throw new Error('A valid store subdomain is required to place an order.');
    }

    const response = await this.client.post('/orders/guest', request, {
      headers: {
        'X-Tenant-Subdomain': tenant,
        'Idempotency-Key': idempotencyKey,
      },
    });
    return response.data;
  }

  async checkSubdomain(subdomain: string): Promise<SubdomainAvailabilityResponse> {
    const response = await this.client.get('/onboarding/check-subdomain', {
      params: { subdomain },
    });
    return response.data;
  }

  async registerStore(request: RegisterStoreRequest): Promise<StoreRegistrationResponse> {
    const response = await this.client.post('/onboarding/register-store', request);
    return response.data;
  }

  async getOrders(status: string | undefined, page: number, size: number) {
    const response = await this.client.get('/orders', {
      params: { status, page, size },
    });
    return response.data as PaginatedResponse<OrderSummaryResponse>;
  }

  async getOrderById(id: number): Promise<GuestOrderResponse> {
    const response = await this.client.get(`/orders/${id}`);
    return response.data;
  }
}

export const apiClient = new APIClient();

export function getMediaIdFromUrl(value: string | null | undefined): number | null {
  if (!value) return null;
  try {
    const pathname = new URL(value, 'http://media.local').pathname;
    const parsedUrl = new URL(value, 'http://media.local');
    const backendOrigin = new URL(
      process.env.NEXT_PUBLIC_API_URL ||
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        'http://localhost:8080',
    ).origin;
    if (parsedUrl.origin !== 'http://media.local' && parsedUrl.origin !== backendOrigin) {
      return null;
    }

    const match = pathname.match(/\/api\/media\/(\d+)\/?$/);
    if (!match) return null;
    const id = Number(match[1]);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

export function resolveImageUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  return apiClient.resolveImageUrl(value.trim());
}

// Export API methods for convenience
export const productAPI = {
  getAll: (page: number, size: number) => apiClient.getProducts(page, size),
  getById: (id: number) => apiClient.getProductById(id),
  getByCategory: (category: string, page: number, size: number) =>
    apiClient.getProductsByCategory(category, page, size),
  create: (product: ProductInput) => apiClient.createProduct(product),
  update: (id: number, product: ProductInput) => apiClient.updateProduct(id, product),
  delete: (id: number) => apiClient.deleteProduct(id),
};

export const tenantAPI = {
  getCurrent: () => apiClient.getCurrentTenant(),
};

export const authAPI = {
  register: (request: RegisterRequest, tenantSubdomain: string) =>
    apiClient.register(request, tenantSubdomain),
  login: (request: LoginRequest, tenantSubdomain: string) =>
    apiClient.login(request, tenantSubdomain),
};

export const profileAPI = {
  get: () => apiClient.getProfile(),
  update: (request: { fullName: string; phone?: string }) => apiClient.updateProfile(request),
  changePassword: (request: { currentPassword: string; newPassword: string }) =>
    apiClient.changePassword(request),
};

export const businessAPI = {
  get: () => apiClient.getBusiness(),
  create: (request: BusinessRequest) => apiClient.createBusiness(request),
  update: (request: BusinessRequest) => apiClient.updateBusiness(request),
  uploadImage: (kind: 'logo' | 'banner', image: File, onProgress?: UploadProgressHandler) =>
    apiClient.uploadBusinessImage(kind, image, onProgress),
};

export const mediaAPI = {
  delete: (id: number) => apiClient.deleteMedia(id),
  getImage: (id: number) => apiClient.getMediaImage(id),
};

export const productImageAPI = {
  replace: (id: number, image: File, onProgress?: UploadProgressHandler) =>
    apiClient.replaceProductImage(id, image, onProgress),
  remove: (id: number) => apiClient.removeProductImage(id),
};

export const orderAPI = {
  placeGuest: (request: GuestOrderRequest, tenantSubdomain: string, idempotencyKey: string) =>
    apiClient.placeGuestOrder(request, tenantSubdomain, idempotencyKey),
  list: (status: string | undefined, page: number, size: number) =>
    apiClient.getOrders(status, page, size),
  getById: (id: number) => apiClient.getOrderById(id),
};

export const onboardingAPI = {
  checkSubdomain: (subdomain: string) => apiClient.checkSubdomain(subdomain),
  registerStore: (request: RegisterStoreRequest) => apiClient.registerStore(request),
};
