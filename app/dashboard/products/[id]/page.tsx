'use client';

import EmptyState from '@/components/dashboard/EmptyState';
import { Product, productAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { ArrowLeft, Edit3, Loader2, Package } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import ProductImageGallery from '@/components/images/ProductImageGallery';

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  const invalidProductId = !Number.isSafeInteger(productId) || productId <= 0;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (invalidProductId) return;
    let active = true;

    productAPI
      .getById(productId)
      .then((result) => {
        if (active) setProduct(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setErrorMessage(getApiErrorMessage(error, 'Could not load this product.'));
          toast.error(getApiErrorMessage(error, 'Could not load this product.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [invalidProductId, productId]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/dashboard/products"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} /> Products
      </Link>
      {loading && !invalidProductId ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
        </div>
      ) : invalidProductId || errorMessage || !product ? (
        <EmptyState
          title="Product unavailable"
          description={
            invalidProductId
              ? 'The product ID is invalid.'
              : errorMessage || 'The API did not return this product for the current tenant.'
          }
          icon={Package}
          action={
            <Link href="/dashboard/products" className="text-sm font-semibold text-emerald-700">
              Return to products
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-emerald-700">Product details</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                {product.name}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                ID {product.id} · SKU {product.sku}
              </p>
            </div>
            <Link
              href={`/dashboard/products/${product.id}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Edit3 size={16} /> Edit product
            </Link>
          </div>

          <ProductImageGallery imageUrl={product.imageUrl} productName={product.name} />

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-7">
            <dl className="grid gap-5 sm:grid-cols-2">
              {[
                ['Description', product.description || 'No description'],
                ['Price', product.price.toFixed(2)],
                ['Stock quantity', String(product.stockQuantity)],
                ['Category', product.category || 'Not set'],
                ['Image URL', product.imageUrl || 'Not set'],
                ['Status', product.isActive ? 'Active' : 'Inactive'],
                ['Tenant ID', String(product.tenantId)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-2 wrap-anywherebreak-words text-sm font-medium text-slate-900">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}
    </div>
  );
}
