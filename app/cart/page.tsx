'use client';

import { useStorefront } from '@/components/storefront/StorefrontProvider';
import { useCart } from '@/lib/store';
import { ArrowLeft, ShoppingCart, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function Cart() {
  const { tenant } = useStorefront();
  const { items, hasHydrated, removeItem, updateQuantity } = useCart();
  const tenantItems = items.filter((item) => item.product.tenantId === tenant?.id);
  const subtotal = tenantItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );

  if (!hasHydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-600" role="status">
        Loading your cart…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-amber-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Continue shopping
      </Link>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
            Your selection
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Shopping cart
          </h1>
        </div>
        {tenantItems.length > 0 && (
          <p className="text-sm text-slate-500">
            {tenantItems.length} {tenantItems.length === 1 ? 'product' : 'products'}
          </p>
        )}
      </div>

      {tenantItems.length === 0 ? (
        <section className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-5 text-2xl font-semibold text-slate-950">Your cart is empty</h2>
          <p className="mt-2 text-slate-600">Products you add from this store will appear here.</p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-slate-950 px-5 py-3 font-semibold text-white"
          >
            Browse products
          </Link>
        </section>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <section aria-label="Cart items" className="space-y-4">
            {tenantItems.map(({ product, quantity }) => (
              <article
                key={product.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:aspect-square sm:h-28 sm:w-28">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="112px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      No image
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${product.id}`}
                    className="font-semibold text-slate-950 hover:text-amber-700"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1 text-sm text-slate-600">{product.price.toFixed(2)} each</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Last returned stock: {product.stockQuantity}
                  </p>
                  <div className="mt-4 inline-flex items-center rounded-full border border-slate-200">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      disabled={quantity <= 1}
                      aria-label={`Decrease quantity of ${product.name}`}
                      className="px-3 py-1.5 text-slate-700 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-10 px-2 text-center text-sm font-medium">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      disabled={quantity >= product.stockQuantity}
                      aria-label={`Increase quantity of ${product.name}`}
                      className="px-3 py-1.5 text-slate-700 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="font-bold text-slate-950">
                    {(product.price * quantity).toFixed(2)}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeItem(product.id)}
                    aria-label={`Remove ${product.name} from cart`}
                    className="rounded-full p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:sticky lg:top-28">
            <h2 className="text-lg font-semibold text-slate-950">Cart summary</h2>
            <div className="mt-5 flex justify-between border-t border-slate-200 pt-4 text-slate-700">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-950">{subtotal.toFixed(2)}</span>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Currency, taxes, and shipping are not provided by the current API. This cart does not
              reserve inventory or create an order.
            </p>
            <Link
              href="/checkout"
              className="mt-6 block rounded-xl bg-slate-950 px-5 py-3 text-center font-semibold text-white transition hover:bg-slate-800"
            >
              Check checkout availability
            </Link>
            <Link
              href="/"
              className="mt-3 block rounded-xl border border-slate-300 px-5 py-3 text-center font-semibold text-slate-700 transition hover:bg-white"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
