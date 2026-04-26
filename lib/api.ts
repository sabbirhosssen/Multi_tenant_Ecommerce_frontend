import axios, { AxiosInstance } from "axios";

// Types
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  sku: string;
  stockQuantity: number;
  category: string;
  imageUrl: string;
  isActive: boolean;
  tenantId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
  isActive: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

// Get tenant from subdomain
export function getTenantFromHost(): string {
  if (typeof window === "undefined") return "default";

  const host = window.location.hostname;
  const parts = host.split(".");

  // If subdomain exists (e.g., store1.localhost or store1.example.com)
  if (parts.length > 2 || (parts.length === 2 && !host.includes("localhost"))) {
    return parts[0];
  }

  return "default";
}

// Create API client
class APIClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL =
      process.env.NEXT_PUBLIC_BACKEND_URL ||
      "http://hairshop.localhost:8080/api";

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Add tenant header to all requests
    this.client.interceptors.request.use((config) => {
      const tenant = getTenantFromHost();
      config.headers["X-Tenant-Subdomain"] = tenant;
      return config;
    });
  }

  // Products
  async getProducts(
    page: number = 0,
    size: number = 12,
  ): Promise<PaginatedResponse<Product>> {
    const response = await this.client.get("/products", {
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
    const response = await this.client.get(`/products/category/${category}`, {
      params: { page, size },
    });
    return response.data;
  }

  async createProduct(product: Omit<Product, "id">): Promise<Product> {
    const response = await this.client.post("/products", product);
    return response.data;
  }

  async updateProduct(id: number, product: Partial<Product>): Promise<Product> {
    const response = await this.client.put(`/products/${id}`, product);
    return response.data;
  }

  async deleteProduct(id: number): Promise<void> {
    await this.client.delete(`/products/${id}`);
  }

  // Tenants
  async getCurrentTenant(): Promise<Tenant> {
    try {
      const response = await this.client.get("/tenants/current");
      return response.data;
    } catch (error) {
      // Return default tenant if endpoint not available
      return {
        id: "default",
        name: "Store",
        subdomain: "default",
        isActive: true,
      };
    }
  }
}

export const apiClient = new APIClient();

// Export API methods for convenience
export const productAPI = {
  getAll: (page: number, size: number) => apiClient.getProducts(page, size),
  getById: (id: number) => apiClient.getProductById(id),
  getByCategory: (category: string, page: number, size: number) =>
    apiClient.getProductsByCategory(category, page, size),
  create: (product: Omit<Product, "id">) => apiClient.createProduct(product),
  update: (id: number, product: Partial<Product>) =>
    apiClient.updateProduct(id, product),
  delete: (id: number) => apiClient.deleteProduct(id),
};

export const tenantAPI = {
  getCurrent: () => apiClient.getCurrentTenant(),
};
