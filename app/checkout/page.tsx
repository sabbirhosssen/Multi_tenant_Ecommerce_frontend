'use client';

import Link from 'next/link';
import { ArrowLeft, CreditCard } from 'lucide-react';
import { useStorefront } from '@/components/storefront/StorefrontProvider';

export default function Checkout() {
  const { tenant } = useStorefront();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col justify-center px-4 py-12 sm:px-6">
      <Link
        href="/cart"
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-slate-600 hover:text-amber-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to cart
      </Link>
      <section className="mt-7 rounded-3xl border border-amber-200 bg-amber-50 p-7 sm:p-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-amber-800">
          <CreditCard className="h-6 w-6" />
        </span>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-amber-800">
          Checkout unavailable
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Orders cannot be placed yet</h1>
        <p className="mt-4 leading-7 text-slate-700">
          The backend does not provide verified order creation, payment, shipping, or checkout APIs
          for {tenant?.name || 'this store'}. Your cart remains local to this browser. No payment
          details have been collected and no order has been submitted.
        </p>
        <Link
          href="/cart"
          className="mt-7 inline-flex rounded-full bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800"
        >
          Return to cart
        </Link>
      </section>
    </div>
  );
}
