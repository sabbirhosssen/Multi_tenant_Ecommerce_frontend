'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, ShoppingBag } from 'lucide-react';
import { orderAPI, OrderSummaryResponse, PaginatedResponse } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';

export default function OrdersPage() {
  const [orders, setOrders] = useState<PaginatedResponse<OrderSummaryResponse> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    orderAPI
      .list(undefined, 0, 20)
      .then((response) => {
        if (active) setOrders(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Orders could not be loaded.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">Sales</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Orders</h1>
      </div>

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
      {!loading && !error && orders?.content.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-9 w-9 text-slate-400" />
          <h2 className="mt-4 text-lg font-semibold text-slate-950">No orders yet</h2>
        </div>
      )}
      {!loading && !error && orders && orders.content.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.content.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <Link
                      href={`/dashboard/orders/${order.id}`}
                      className="font-mono font-semibold text-slate-950 hover:text-emerald-700"
                    >
                      {order.orderReference}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-slate-700">{order.customerName}</td>
                  <td className="px-5 py-4 text-slate-700">{order.status}</td>
                  <td className="px-5 py-4 text-slate-700">
                    {order.paymentMethod} · {order.paymentStatus}
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-950">
                    {order.totalAmount.toFixed(2)} {order.currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
