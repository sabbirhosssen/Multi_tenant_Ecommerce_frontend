'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { GuestOrderResponse, orderAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  const invalidOrderId = !Number.isSafeInteger(orderId) || orderId <= 0;
  const [order, setOrder] = useState<GuestOrderResponse | null>(null);
  const [loading, setLoading] = useState(!invalidOrderId);
  const [error, setError] = useState(invalidOrderId ? 'Invalid order ID.' : '');

  useEffect(() => {
    if (invalidOrderId) return;
    let active = true;
    orderAPI
      .getById(orderId)
      .then((response) => {
        if (active) setOrder(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'The order could not be loaded.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [invalidOrderId, orderId]);

  return (
    <div>
      <Link
        href="/dashboard/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to orders
      </Link>
      {loading && (
        <div className="flex min-h-64 items-center justify-center" role="status">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
        </div>
      )}
      {!loading && error && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          {error}
        </div>
      )}
      {!loading && order && (
        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Order
          </p>
          <h1 className="mt-2 font-mono text-3xl font-bold text-slate-950">
            {order.orderReference}
          </h1>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Status', order.status],
              ['Payment', `${order.paymentMethod} · ${order.paymentStatus}`],
              ['Customer', order.customerName],
              ['Total', `${order.totalAmount.toFixed(2)} ${order.currency}`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="mt-2 font-semibold text-slate-950">{value}</p>
              </div>
            ))}
          </div>
          {order.shipping && (
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-semibold text-slate-950">Shipping</h2>
              <p className="mt-3 text-sm leading-6 text-slate-700">
                {order.shipping.recipientName} · {order.shipping.recipientPhone}
                <br />
                {order.shipping.address}, {order.shipping.area}, {order.shipping.district},{' '}
                {order.shipping.division}
              </p>
            </section>
          )}
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold text-slate-950">Items</h2>
            <ul className="mt-3 divide-y divide-slate-100">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-4 py-3 text-sm">
                  <span className="text-slate-700">
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-semibold text-slate-950">
                    {item.lineTotal.toFixed(2)} {order.currency}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
