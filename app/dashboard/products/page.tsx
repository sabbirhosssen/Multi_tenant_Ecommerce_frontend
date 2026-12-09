'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Edit3, Eye, Loader2, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PaginatedResponse, Product, productAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import DataTable from '@/components/dashboard/DataTable';
import EmptyState from '@/components/dashboard/EmptyState';

const PAGE_SIZE = 10;

function isHttpUrl(value: string): boolean {
  try {
    const protocol = new URL(value).protocol;
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export default function DashboardProducts() {
  const router = useRouter();
  const [response, setResponse] = useState<PaginatedResponse<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('name-asc');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    productAPI
      .getAll(page, PAGE_SIZE)
      .then((result) => {
        if (active) setResponse(result);
      })
      .catch((error: unknown) => {
        if (active) setErrorMessage(getApiErrorMessage(error, 'Could not load products.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, reloadKey]);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          (response?.content ?? [])
            .map((product) => product.category?.trim())
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort((first, second) => first.localeCompare(second)),
    [response],
  );

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = (response?.content ?? []).filter((product) => {
      const matchesSearch =
        !query ||
        [product.name, product.sku, product.category ?? ''].some((value) =>
          value.toLowerCase().includes(query),
        );
      return matchesSearch && (category === 'all' || product.category === category);
    });

    return filtered.sort((first, second) => {
      switch (sort) {
        case 'name-desc':
          return second.name.localeCompare(first.name);
        case 'price-asc':
          return first.price - second.price;
        case 'price-desc':
          return second.price - first.price;
        case 'stock-asc':
          return first.stockQuantity - second.stockQuantity;
        case 'stock-desc':
          return second.stockQuantity - first.stockQuantity;
        default:
          return first.name.localeCompare(second.name);
      }
    });
  }, [category, response, search, sort]);

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(`Delete "${product.name}"? This action cannot be undone.`);
    if (!confirmed) return;

    setDeletingId(product.id);
    try {
      await productAPI.delete(product.id);
      toast.success('Product deleted.');
      if ((response?.content.length ?? 0) === 1 && page > 0) {
        setLoading(true);
        setErrorMessage('');
        setPage((current) => current - 1);
      } else {
        setLoading(true);
        setErrorMessage('');
        setReloadKey((current) => current + 1);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not delete this product.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-emerald-700">Catalog</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Products</h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage the products returned for your current tenant.
          </p>
        </div>
        <Link
          href="/dashboard/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Plus size={17} /> Add product
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between md:p-5">
          <div className="relative w-full md:max-w-sm">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search this page by name, SKU…"
              aria-label="Search current product page"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="flex items-center gap-2 text-sm text-slate-500">
              Category
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500"
              >
                <option value="all">All on this page</option>
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-500">
              Sort
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500"
              >
                <option value="name-asc">Name A–Z</option>
                <option value="name-desc">Name Z–A</option>
                <option value="price-asc">Price low to high</option>
                <option value="price-desc">Price high to low</option>
                <option value="stock-asc">Stock low to high</option>
                <option value="stock-desc">Stock high to low</option>
              </select>
            </label>
          </div>
        </div>

        <div className="border-b border-slate-100 px-4 py-3 text-xs leading-5 text-slate-500 md:px-5">
          Search, category filtering, and sorting apply to the currently loaded page only. The
          backend list API does not provide those filters or inactive-product results. Prices are
          displayed without a currency because the API does not return one.
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
          </div>
        ) : errorMessage ? (
          <div className="p-5">
            <EmptyState title="Could not load products" description={errorMessage} />
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setErrorMessage('');
                  setReloadKey((current) => current + 1);
                }}
                className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Retry
              </button>
            </div>
          </div>
        ) : !visibleProducts.length ? (
          <div className="p-5">
            <EmptyState
              title={response?.content.length ? 'No matching products' : 'No active products'}
              description={
                response?.content.length
                  ? 'Try another search or category. Filters only cover the current backend page.'
                  : 'The API returned no active products for this tenant page.'
              }
              action={
                !response?.content.length ? (
                  <Link
                    href="/dashboard/products/new"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <Plus size={16} /> Create product
                  </Link>
                ) : undefined
              }
            />
          </div>
        ) : (
          <DataTable
            columns={[
              {
                label: 'Product',
                render: (product) => (
                  <div className="flex min-w-48 items-center gap-3">
                    {product.imageUrl && isHttpUrl(product.imageUrl) ? (
                      <Image
                        src={product.imageUrl}
                        alt=""
                        width={44}
                        height={44}
                        unoptimized
                        className="h-11 w-11 rounded-lg object-cover ring-1 ring-slate-200"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">
                        {product.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{product.name}</p>
                      <p className="mt-1 max-w-56 truncate text-xs text-slate-500">
                        {product.description || 'No description'}
                      </p>
                    </div>
                  </div>
                ),
              },
              { label: 'SKU', render: (product) => product.sku },
              { label: 'Category', render: (product) => product.category || '—' },
              { label: 'Price', render: (product) => product.price.toFixed(2) },
              {
                label: 'Stock',
                render: (product) => (
                  <span
                    className={
                      product.stockQuantity === 0 ? 'font-semibold text-rose-600' : 'text-slate-600'
                    }
                  >
                    {product.stockQuantity}
                  </span>
                ),
              },
              {
                label: 'Status',
                render: (product) => (
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                      product.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                ),
              },
              {
                label: 'Actions',
                className: 'text-right',
                render: (product) => (
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      aria-label={`View ${product.name}`}
                      onClick={() => router.push(`/dashboard/products/${product.id}`)}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${product.name}`}
                      onClick={() => router.push(`/dashboard/products/${product.id}/edit`)}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${product.name}`}
                      disabled={deletingId === product.id}
                      onClick={() => void handleDelete(product)}
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                    >
                      {deletingId === product.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                ),
              },
            ]}
            rows={visibleProducts}
            emptyMessage="No products match the current page filters."
          />
        )}

        {!loading && !errorMessage && response && response.totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
            <p className="text-sm text-slate-500">
              Page {response.number + 1} of {response.totalPages} · {response.totalElements} active
              products
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={response.first}
                onClick={() => {
                  setLoading(true);
                  setErrorMessage('');
                  setPage((current) => Math.max(0, current - 1));
                }}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={response.last}
                onClick={() => {
                  setLoading(true);
                  setErrorMessage('');
                  setPage((current) => current + 1);
                }}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
