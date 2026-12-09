'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Product, productAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import EmptyState from '@/components/dashboard/EmptyState';
import ProductForm from '@/components/dashboard/ProductForm';

export default function EditProductPage() {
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
        href={invalidProductId ? '/dashboard/products' : `/dashboard/products/${productId}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} /> Product details
      </Link>
      <div>
        <p className="text-sm font-medium text-emerald-700">Catalog</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Edit product</h1>
      </div>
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
        />
      ) : (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-7">
          <ProductForm mode="edit" product={product} />
        </section>
      )}
    </div>
  );
}
