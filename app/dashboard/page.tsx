'use client';

import EmptyState from '@/components/dashboard/EmptyState';
import StatCard from '@/components/dashboard/StatCard';
import {
  Business,
  businessAPI,
  PaginatedResponse,
  Product,
  productAPI,
  Tenant,
  tenantAPI,
} from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import {
  ArrowRight,
  Boxes,
  CircleDollarSign,
  Package,
  ShoppingBag,
  ShoppingCart,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function DashboardOverview() {
  const [products, setProducts] = useState<PaginatedResponse<Product> | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState('');
  const [tenantUnavailable, setTenantUnavailable] = useState(false);
  const [businessUnavailable, setBusinessUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadOverview = async () => {
      const results = await Promise.allSettled([
        productAPI.getAll(0, 5),
        tenantAPI.getCurrent(),
        businessAPI.get(),
      ]);

      if (cancelled) return;

      const [productResult, tenantResult, businessResult] = results;
      if (productResult.status === 'fulfilled') {
        setProducts(productResult.value);
        setProductError('');
      } else {
        setProductError(getApiErrorMessage(productResult.reason, 'Product data is unavailable.'));
        toast.error(getApiErrorMessage(productResult.reason, 'Unable to load products.'));
      }

      if (tenantResult.status === 'fulfilled') {
        setTenant(tenantResult.value);
      } else {
        setTenantUnavailable(true);
      }

      if (businessResult.status === 'fulfilled') {
        setBusiness(businessResult.value);
      } else {
        setBusinessUnavailable(true);
      }

      setLoadingProducts(false);
    };

    loadOverview();
    return () => {
      cancelled = true;
    };
  }, []);

  const storeName = business?.name || tenant?.name;
  const productsOnPage = products?.content ?? [];
  const stockCountOnPage = productsOnPage.reduce(
    (total, product) => total + product.stockQuantity,
    0,
  );
  const outOfStockOnPage = productsOnPage.filter((product) => product.stockQuantity === 0).length;
  const stats = [
    {
      label: 'Active products',
      value: products ? String(products.totalElements) : loadingProducts ? '…' : 'Unavailable',
      detail: 'Count returned by the active-products API',
      icon: Package,
      accent: 'emerald' as const,
    },
    {
      label: 'Total orders',
      value: 'Unavailable',
      detail: 'The backend does not expose an orders API',
      icon: ShoppingCart,
      accent: 'blue' as const,
    },
    {
      label: 'Total customers',
      value: 'Unavailable',
      detail: 'The backend does not expose a customer directory',
      icon: Users,
      accent: 'violet' as const,
    },
    {
      label: 'Total revenue',
      value: 'Unavailable',
      detail: 'No order or revenue analytics API is available',
      icon: CircleDollarSign,
      accent: 'amber' as const,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-emerald-700">Business overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review data currently available for your tenant.
          </p>
        </div>
        <Link
          href="/dashboard/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          Add product <ArrowRight size={16} />
        </Link>
      </div>
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 md:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Store setup
            </p>
            <h2 className="mt-2 text-xl font-bold text-slate-950">
              {business && products?.content.length
                ? 'Your initial store setup is complete'
                : 'Complete your initial store setup'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Completion is based on real tenant data: a saved business profile and at least one
              returned active product.
            </p>
          </div>
          <div className="grid gap-2 text-sm sm:grid-cols-2 lg:min-w-[460px] lg:grid-cols-4">
            {[
              {
                label: '1. Store profile',
                done: Boolean(business),
                href: '/dashboard/settings',
              },
              {
                label: '2. Appearance',
                done: false,
                href: '/dashboard/settings',
              },
              {
                label: '3. First product',
                done: Boolean(products?.content.length),
                href: '/dashboard/products/new',
              },
              {
                label: '4. Complete',
                done: Boolean(business && products?.content.length),
                href: '/dashboard',
              },
            ].map((step) =>
              step.done ? (
                <Link
                  key={step.label}
                  href={step.href}
                  className="rounded-xl border border-emerald-200 bg-white px-3 py-3 font-semibold text-emerald-700"
                >
                  ✓ {step.label}
                </Link>
              ) : (
                <Link
                  key={step.label}
                  href={step.href}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 font-medium text-slate-600"
                >
                  {step.label}
                  {step.label === '2. Appearance' && (
                    <span className="mt-1 block text-xs text-slate-400">No supported API</span>
                  )}
                </Link>
              ),
            )}
          </div>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 md:px-6">
            <div>
              <h2 className="font-semibold text-slate-900">Products at a glance</h2>
              <p className="mt-1 text-xs text-slate-500">
                First page returned by the active-products endpoint
              </p>
            </div>
            <Link
              href="/dashboard/products"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              View products
            </Link>
          </div>

          {loadingProducts ? (
            <div className="space-y-4 p-6">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : productError ? (
            <div className="p-5">
              <EmptyState
                title="Products unavailable"
                description={productError}
                icon={Package}
                action={
                  <Link
                    href="/dashboard/products"
                    className="text-sm font-semibold text-emerald-700"
                  >
                    Open product management
                  </Link>
                }
              />
            </div>
          ) : products?.content.length ? (
            <div className="divide-y divide-slate-100">
              {products.content.map((product) => (
                <Link
                  key={product.id}
                  href={`/dashboard/products/${product.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50 md:px-6"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{product.name}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {product.category || 'Uncategorized'} · SKU {product.sku}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-slate-900">
                      {product.price.toFixed(2)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{product.stockQuantity} in stock</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState
                title="No active products returned"
                description="The backend returned an empty active-product page for this tenant."
                icon={Package}
                action={
                  <Link
                    href="/dashboard/products/new"
                    className="text-sm font-semibold text-emerald-700"
                  >
                    Create a product
                  </Link>
                }
              />
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Tenant information</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">
                {storeName || (loadingProducts ? 'Loading…' : 'Unavailable')}
              </h2>
            </div>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <Package size={19} />
            </span>
          </div>
          <dl className="mt-6 space-y-4">
            <div className="flex justify-between gap-3 border-b border-slate-100 pb-3">
              <dt className="text-sm text-slate-500">Tenant subdomain</dt>
              <dd className="break-all text-right text-sm font-medium text-slate-900">
                {tenant?.subdomain || (tenantUnavailable ? 'Unavailable' : '—')}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-slate-100 pb-3">
              <dt className="text-sm text-slate-500">Tenant status</dt>
              <dd className="text-sm font-medium text-slate-900">
                {tenant ? (tenant.isActive ? 'Active' : 'Inactive') : 'Unavailable'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sm text-slate-500">Business profile</dt>
              <dd className="text-sm font-medium text-slate-900">
                {business ? 'Available' : businessUnavailable ? 'Unavailable' : '—'}
              </dd>
            </div>
          </dl>
          {(!tenant || !business) && (
            <p className="mt-5 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
              Missing tenant or business data is not inferred from the frontend. Check the
              corresponding API response on the My Store page.
            </p>
          )}
          <Link
            href="/dashboard/store"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            View My Store <ArrowRight size={15} />
          </Link>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <Boxes size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">Product stock overview</h2>
              <p className="mt-1 text-xs text-slate-500">Based on the five products loaded above</p>
            </div>
          </div>
          {productError ? (
            <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              Stock data unavailable because the product request failed.
            </p>
          ) : loadingProducts ? (
            <div className="mt-5 h-16 animate-pulse rounded-xl bg-slate-100" />
          ) : (
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-xs text-slate-500">Products on loaded page</dt>
                <dd className="mt-2 text-xl font-semibold text-slate-900">
                  {productsOnPage.length}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <dt className="text-xs text-slate-500">Units on loaded page</dt>
                <dd className="mt-2 text-xl font-semibold text-slate-900">{stockCountOnPage}</dd>
              </div>
              <div className="col-span-2 rounded-xl bg-slate-50 p-4">
                <dt className="text-xs text-slate-500">Products with zero stock on loaded page</dt>
                <dd className="mt-2 text-xl font-semibold text-slate-900">{outOfStockOnPage}</dd>
              </div>
            </dl>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-violet-50 p-2.5 text-violet-700">
              <ShoppingBag size={19} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">Recent orders</h2>
              <p className="mt-1 text-xs text-slate-500">Order activity integration</p>
            </div>
          </div>
          <div className="mt-5">
            <EmptyState
              title="Order data unavailable"
              description="The backend does not expose order endpoints, so there are no order records to display here."
              icon={ShoppingBag}
            />
          </div>
        </section>
      </div>

      <section>
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">Quick actions</h2>
          <p className="mt-1 text-sm text-slate-500">Shortcuts to available account tasks.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Manage products', href: '/dashboard/products' },
            { label: 'Review store information', href: '/dashboard/store' },
            { label: 'Update profile', href: '/dashboard/profile' },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
            >
              {action.label}
              <ArrowRight size={15} className="ml-2 inline" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
