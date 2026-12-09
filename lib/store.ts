'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, UserProfile } from './api';

// Cart Store
export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  tenantId: number | null;
  hasHydrated: boolean;
  addItem: (product: Product, quantity?: number) => boolean;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  updateProduct: (product: Product) => void;
  clearCart: () => void;
  setTenantId: (tenantId: number) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      tenantId: null,
      hasHydrated: false,

      addItem: (product, quantity = 1) => {
        let added = false;
        set((state) => {
          if (
            state.tenantId !== product.tenantId ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            quantity > product.stockQuantity ||
            product.stockQuantity <= 0 ||
            !product.isActive
          ) {
            return state;
          }

          const existingItem = state.items.find((item) => item.product.id === product.id);

          if (existingItem) {
            const nextQuantity = Math.min(product.stockQuantity, existingItem.quantity + quantity);
            if (nextQuantity === existingItem.quantity) return state;
            added = true;
            return {
              items: state.items.map((item) =>
                item.product.id === product.id ? { product, quantity: nextQuantity } : item,
              ),
            };
          }

          added = true;
          return {
            items: [...state.items, { product, quantity }],
          };
        });
        return added;
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (!Number.isInteger(quantity)) return;
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId
              ? {
                  ...item,
                  quantity: Math.min(Math.floor(quantity), item.product.stockQuantity),
                }
              : item,
          ),
        }));
      },

      updateProduct: (product) => {
        set((state) => {
          if (state.tenantId !== product.tenantId) return state;
          return {
            items: state.items.map((item) =>
              item.product.id === product.id
                ? {
                    product,
                    quantity:
                      product.stockQuantity > 0
                        ? Math.min(item.quantity, product.stockQuantity)
                        : item.quantity,
                  }
                : item,
            ),
          };
        });
      },

      clearCart: () => {
        set({ items: [] });
      },

      setTenantId: (tenantId) => {
        set((state) => ({
          tenantId,
          items:
            state.tenantId === tenantId
              ? state.items.filter(
                  (item) =>
                    item?.product?.tenantId === tenantId &&
                    Number.isInteger(item.quantity) &&
                    item.quantity > 0,
                )
              : [],
        }));
      },

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      getTotalPrice: () => {
        return get().items.reduce((total, item) => total + item.product.price * item.quantity, 0);
      },

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
      skipHydration: true,
      partialize: (state) => ({ items: state.items, tenantId: state.tenantId }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

interface AuthStore {
  token: string | null;
  user: UserProfile | null;
  tenantSubdomain: string | null;
  hasHydrated: boolean;
  setAuth: (token: string, user: UserProfile, tenantSubdomain?: string) => void;
  clearAuth: () => void;
  setHasHydrated: (hasHydrated: boolean) => void;
}

export const useAuth = create<AuthStore>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      tenantSubdomain: null,
      hasHydrated: false,

      setAuth: (token, user, tenantSubdomain) => {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('auth-token', token);
          if (tenantSubdomain) {
            window.localStorage.setItem('auth-tenant-subdomain', tenantSubdomain);
          }
        }
        set((state) => ({
          token,
          user,
          tenantSubdomain: tenantSubdomain ?? state.tenantSubdomain,
        }));
      },

      clearAuth: () => {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem('auth-token');
          window.localStorage.removeItem('auth-tenant-subdomain');
        }
        set({ token: null, user: null, tenantSubdomain: null });
      },

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: 'auth-storage',
      skipHydration: true,
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        tenantSubdomain: state.tenantSubdomain,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
