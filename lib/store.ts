"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product, Tenant } from "./api";

// Cart Store
export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.product.id === product.id,
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              ),
            };
          }

          return {
            items: [...state.items, { product, quantity }],
          };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item,
          ),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.product.price * item.quantity,
          0,
        );
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: "cart-storage",
    },
  ),
);

// Tenant Store
interface TenantStore {
  tenant: Tenant | null;
  setTenant: (tenant: Tenant) => void;
  tenantName: string;
  tenantLogo: string;
  primaryColor: string;
}

export const useTenant = create<TenantStore>((set) => ({
  tenant: null,
  tenantName: "Store",
  tenantLogo: "🏪",
  primaryColor: "#f59e0b",

  setTenant: (tenant) => {
    set({
      tenant,
      tenantName: tenant.name || "ShopShoily",
      tenantLogo: tenant.logo || "🏪",
      primaryColor: tenant.primaryColor || "#f59e0b",
    });
  },
}));
