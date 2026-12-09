'use client';

import axios from 'axios';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { useStorefront } from '@/components/storefront/StorefrontProvider';
import { Product, productAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useCart } from '@/lib/store';

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const { status, tenant } = useStorefront();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const addItem = useCart((state) => state.addItem);
  const productId = Number(params.id);
  const validProductId = Number.isSafeInteger(productId) && productId > 0;

  useEffect(() => {
    if (status !== 'ready' || !tenant || !validProductId) return;
    let active = true;

    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      setNotFound(false);
      try {
        const result = await productAPI.getById(productId);
        if (!active) return;
        if (result.tenantId !== tenant.id || !result.isActive) {
          setNotFound(true);
          setProduct(null);
          return;
        }
        setProduct(result);
      } catch (requestError) {
        if (!active) return;
        if (axios.isAxiosError(requestError) && requestError.response?.status === 404) {
          setNotFound(true);
          setProduct(null);
        } else {
          setError(getApiErrorMessage(requestError, 'Product details could not be loaded.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchProduct();
    return () => {
      active = false;
    };
  }, [status, tenant, validProductId, productId, retryCount]);

  const handleAddToCart = () => {
    if (!product) return;
    if (addItem(product, quantity)) {
      toast.success(`${product.name} added to cart`);
    } else {
      toast.error('The available quantity for this product is already in your cart.');
    }
  };

  if (!validProductId) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-slate-950">Product unavailable</h1>
        <p className="mt-3 text-slate-600">This product could not be found in this store.</p>
        <Link
          href="/"
          className="mt-6 rounded-full bg-slate-950 px-5 py-3 font-semibold text-white"
        >
          Return to products
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
        <span className="sr-only">Loading product</span>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
          Product unavailable
        </p>
        <h1 className="mt-3 text-3xl font-bold text-slate-950">
          This product is not in this store
        </h1>
        <p className="mt-3 max-w-lg text-slate-600">
          The product could not be found in the catalog returned for this tenant.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-full bg-slate-950 px-5 py-3 font-semibold text-white"
        >
          Return to products
        </Link>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-slate-950">Product details unavailable</h1>
        <p className="mt-3 text-slate-600">{error || 'Product details could not be loaded.'}</p>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-6 rounded-full bg-slate-950 px-5 py-3 font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const primaryColor = tenant?.primaryColor || '#b45309';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-amber-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-slate-100">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Product image not available
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          {product.category && (
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
              {product.category}
            </p>
          )}
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-5 text-3xl font-bold text-slate-950">{product.price.toFixed(2)}</p>
          <p className="mt-1 text-xs text-slate-500">
            Currency is not specified by the product API.
          </p>

          <div className="mt-6">
            <span
              className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${
                product.stockQuantity > 0
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-red-50 text-red-800'
              }`}
            >
              {product.stockQuantity > 0 ? `${product.stockQuantity} available` : 'Out of stock'}
            </span>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h2 className="font-semibold text-slate-950">Description</h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
              {product.description || 'No description is available for this product.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 text-sm">
            <div>
              <p className="text-slate-500">SKU</p>
              <p className="mt-1 font-medium text-slate-900">{product.sku}</p>
            </div>
            <div>
              <p className="text-slate-500">Category</p>
              <p className="mt-1 font-medium text-slate-900">
                {product.category || 'Not specified'}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
              Quantity
              <input
                type="number"
                min={1}
                max={Math.max(product.stockQuantity, 1)}
                value={quantity}
                disabled={product.stockQuantity <= 0}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (Number.isInteger(next)) {
                    setQuantity(Math.min(Math.max(1, next), product.stockQuantity));
                  }
                }}
                className="w-24 rounded-xl border border-slate-300 px-3 py-3 text-center"
              />
            </label>
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stockQuantity <= 0}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-300"
              style={{ backgroundColor: product.stockQuantity > 0 ? primaryColor : undefined }}
            >
              <ShoppingCart className="h-5 w-5" />
              Add to cart
            </button>
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            Cart quantities use the last product data returned by the API. Stock is not reserved or
            validated by a checkout endpoint.
          </p>
        </div>
      </div>
    </div>
  );
}
