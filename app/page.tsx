'use client';

import { useStorefront } from '@/components/storefront/StorefrontProvider';
import { Product, productAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useCart } from '@/lib/store';
import {
  ArrowRight,
  LayoutDashboard,
  Loader2,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

const PAGE_SIZE = 12;

export default function Home() {
  const { status, tenant, business, businessError } = useStorefront();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const addItem = useCart((state) => state.addItem);

  useEffect(() => {
    if (status !== 'ready' || !tenant) return;
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const response = selectedCategory
          ? await productAPI.getByCategory(selectedCategory, page, PAGE_SIZE)
          : await productAPI.getAll(page, PAGE_SIZE);
        if (!active) return;

        if (response.content.some((product) => product.tenantId !== tenant.id)) {
          throw new Error('The API returned products outside the resolved store.');
        }

        setProducts(response.content.filter((product) => product.isActive));
        setTotalPages(response.totalPages);
        if (!selectedCategory && page === 0) {
          setCategories(
            Array.from(
              new Set(
                response.content
                  .map((product) => product.category?.trim())
                  .filter((category): category is string => Boolean(category)),
              ),
            ),
          );
        }
      } catch (requestError) {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Products could not be loaded.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchProducts();
    return () => {
      active = false;
    };
  }, [status, tenant, selectedCategory, page, retryCount]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      [product.name, product.description, product.category].some((value) =>
        value?.toLowerCase().includes(query),
      ),
    );
  }, [products, search]);

  const handleAddToCart = (product: Product) => {
    if (addItem(product)) {
      toast.success(`${product.name} added to cart`);
    } else {
      toast.error('The available quantity for this product is already in your cart.');
    }
  };

  if (status === 'platform') {
    return (
      <div className="bg-white">
        <section className="relative overflow-hidden bg-slate-950 text-white">
          <div className="absolute inset-0 `bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))]` from-amber-500/25 via-transparent to-transparent" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-300">
                Shopshoily platform
              </p>
              <h1 className="mt-5 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
                A commerce platform for independent stores.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
                Give each provisioned business its own tenant storefront, while managing its
                products and business profile through the authenticated dashboard.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-100"
                >
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-full bg-amber-600 px-6 py-3 font-semibold text-white transition hover:bg-amber-700"
                >
                  Create Account
                </Link>
                <a
                  href="#store-setup"
                  className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
                >
                  Set Up Your Store
                </a>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">
                Sign in here using your store subdomain. Account registration still requires the
                existing store&apos;s subdomain.
              </p>
            </div>
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6 shadow-2xl backdrop-blur sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 font-bold text-white">
                  S
                </span>
                <div>
                  <p className="text-sm text-slate-300">Platform</p>
                  <p className="text-xl font-bold text-white">Shopshoily</p>
                </div>
              </div>
              <div className="mt-8 space-y-4">
                {[
                  'A distinct subdomain for each provisioned tenant',
                  'Tenant-scoped product catalogs',
                  'ADMIN-protected business dashboard',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-slate-200"
                  >
                    <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-amber-300" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
              For store owners
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
              Manage a store that has been provisioned for your business.
            </h2>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Package,
                title: 'Manage your catalog',
                description:
                  'ADMIN users can view and manage products from the tenant-scoped business dashboard.',
              },
              {
                icon: LayoutDashboard,
                title: 'Keep business details current',
                description:
                  'The existing dashboard supports business profile details where that profile is configured.',
              },
              {
                icon: ShieldCheck,
                title: 'Separate tenant storefronts',
                description:
                  'Each existing tenant resolves from its own subdomain; the platform homepage never selects a default store.',
              },
            ].map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="store-setup" className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl rounded-3xl border border-amber-200 bg-white p-7 sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
              Store setup
            </p>
            <h2 className="mt-3 text-2xl font-bold text-slate-950">
              New store creation is not available from this page yet.
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              The current backend does not expose tenant creation, subdomain reservation, or store
              publishing APIs. This button cannot create a store. For an existing tenant, open its
              subdomain before signing in or registering.
            </p>
            <Link
              href="/register"
              className="mt-6 inline-flex rounded-full border border-slate-300 px-5 py-3 font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Register for an existing store
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (status !== 'ready' || !tenant) return null;

  const storeName = business?.name || tenant.name;
  const primaryColor = tenant.primaryColor || '#b45309';

  return (
    <div className="bg-white">
      <section className="relative isolate overflow-hidden bg-slate-950">
        <div
          className="absolute inset-0 -z-10 opacity-25"
          style={{
            background: `radial-gradient(ellipse at top right, ${tenant.primaryColor || '#f59e0b'}, transparent 60%)`,
          }}
        />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 text-white sm:px-6 sm:py-24 lg:grid-cols-[1.4fr_0.6fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-300">
              Welcome to {storeName}
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
              Find products from your store.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
              {business?.description ||
                `Browse the products currently available from ${storeName}.`}
            </p>
            {businessError && (
              <p className="mt-4 text-sm text-amber-200">
                Some optional store profile details could not be loaded.
              </p>
            )}
            <a
              href="#products"
              className="mt-8 inline-flex rounded-full px-6 py-3 font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: primaryColor }}
            >
              Browse products
            </a>
          </div>
          <div className="hidden min-h-64 items-center justify-center rounded-3xl border border-white/15 bg-white/5 p-8 text-center lg:flex">
            <div>
              <span className="text-6xl font-semibold" aria-hidden="true">
                {storeName.trim().charAt(0).toUpperCase()}
              </span>
              <p className="mt-4 text-sm text-slate-300">
                Store banners are not available from the current backend API.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
              Catalog
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Products from {storeName}
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Search filters the currently loaded page; the backend does not provide catalog search.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Prices are shown as returned; the product API does not specify a currency.
            </p>
          </div>
          <label className="relative block w-full lg:max-w-sm">
            <span className="sr-only">Search this product page</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search this page"
              className="w-full rounded-full border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </label>
        </div>

        {categories.length > 0 && (
          <div className="mt-8 flex gap-2 overflow-x-auto pb-2" aria-label="Product categories">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(null);
                setPage(0);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                selectedCategory === null
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All products
            </button>
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => {
                  setSelectedCategory(category);
                  setPage(0);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selectedCategory === category
                    ? 'bg-slate-950 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="flex min-h-64 items-center justify-center" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
            <span className="sr-only">Loading products</span>
          </div>
        )}

        {!loading && error && (
          <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <h3 className="font-semibold text-red-950">Products could not be loaded</h3>
            <p className="mt-2 text-sm text-red-800">{error}</p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 rounded-full bg-red-900 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && visibleProducts.length > 0 && (
          <>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleProducts.map((product) => (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link href={`/products/${product.id}`} className="block">
                    <div className="relative `aspect-[4/3]` overflow-hidden bg-slate-100">
                      {product.imageUrl ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">
                          Image not available
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      {product.category && (
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-700">
                          {product.category}
                        </p>
                      )}
                      <h3 className="mt-2 line-clamp-2 min-h-12 font-semibold text-slate-950">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                          {product.description}
                        </p>
                      )}
                    </div>
                  </Link>
                  <div className="flex items-center justify-between gap-3 px-5 pb-5">
                    <div>
                      <p className="font-bold text-slate-950">{product.price.toFixed(2)}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {product.stockQuantity > 0
                          ? `${product.stockQuantity} available`
                          : 'Out of stock'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stockQuantity <= 0}
                      className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-300"
                      style={{
                        backgroundColor: product.stockQuantity > 0 ? primaryColor : undefined,
                      }}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {totalPages > 1 && (
              <nav
                className="mt-10 flex items-center justify-center gap-4"
                aria-label="Product pages"
              >
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                  disabled={page === 0}
                  className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-600">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))}
                  disabled={page >= totalPages - 1}
                  className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}

        {!loading && !error && visibleProducts.length === 0 && (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
            <h3 className="text-xl font-semibold text-slate-950">
              {products.length === 0 ? 'No products are available yet' : 'No matching products'}
            </h3>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">
              {products.length === 0
                ? 'This store has not returned any active products.'
                : 'Try a different search or clear the current category filter.'}
            </p>
            {(search || selectedCategory) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory(null);
                  setPage(0);
                }}
                className="mt-5 rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
