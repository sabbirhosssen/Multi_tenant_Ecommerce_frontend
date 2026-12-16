'use client';

import { useStorefront } from '@/components/storefront/StorefrontProvider';
import { normalizeBangladeshiPhone } from '@/lib/checkout';
import { GuestOrderResponse, orderAPI, Product, productAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useCart } from '@/lib/store';
import axios from 'axios';
import { ArrowLeft, CheckCircle2, MapPin, ShieldAlert } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';

interface ShippingForm {
  fullName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  address: string;
  deliveryInstructions: string;
}

interface ProductValidationResult {
  itemIds: string;
  error: string;
}

const initialForm: ShippingForm = {
  fullName: '',
  phone: '',
  division: '',
  district: '',
  area: '',
  address: '',
  deliveryInstructions: '',
};

const fieldClassName =
  'mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-amber-600 focus:ring-4 focus:ring-amber-600/10';

export default function Checkout() {
  const { status, tenant } = useStorefront();
  const { items, hasHydrated, updateProduct, clearCart } = useCart();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingForm, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [order, setOrder] = useState<GuestOrderResponse | null>(null);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);
  const [validationResult, setValidationResult] = useState<ProductValidationResult | null>(null);
  const tenantItems = useMemo(
    () => items.filter((item) => item.product.tenantId === tenant?.id),
    [items, tenant?.id],
  );
  const itemIds = tenantItems
    .map(({ product }) => product.id)
    .sort((left, right) => left - right)
    .join(',');
  const isRevalidating = tenantItems.length > 0 && validationResult?.itemIds !== itemIds;
  const revalidationComplete = tenantItems.length === 0 || !isRevalidating;
  const revalidationError = validationResult?.itemIds === itemIds ? validationResult.error : '';

  useEffect(() => {
    if (!hasHydrated || status !== 'ready' || !tenant) return;
    const ids = itemIds ? itemIds.split(',').map(Number) : [];
    if (ids.length === 0) return;

    let active = true;

    const verifyItems = async () => {
      const results = await Promise.all(
        ids.map(async (id): Promise<{ product?: Product; error?: string }> => {
          try {
            const product = await productAPI.getById(id);
            if (!active) return {};
            if (product.tenantId !== tenant.id || !product.isActive) {
              return { error: `${product.name} is no longer available in this store.` };
            }
            if (product.stockQuantity <= 0) {
              return { error: `${product.name} is out of stock.` };
            }
            return { product };
          } catch (error) {
            return {
              error:
                axios.isAxiosError(error) && error.response?.status === 404
                  ? 'A cart product is no longer available in this store.'
                  : getApiErrorMessage(error, 'Current product availability could not be checked.'),
            };
          }
        }),
      );
      if (!active) return;

      const products = results.flatMap((result) => (result.product ? [result.product] : []));
      products.forEach(updateProduct);
      const messages = results.flatMap((result) => (result.error ? [result.error] : []));
      setValidationResult({ itemIds, error: messages.join(' ') });
    };

    void verifyItems();
    return () => {
      active = false;
    };
  }, [hasHydrated, itemIds, status, tenant, updateProduct]);

  const subtotal = tenantItems.reduce((total, item) => {
    if (!item.product.isActive || item.product.stockQuantity <= 0) return total;
    return total + item.product.price * item.quantity;
  }, 0);
  const subtotalDisplay = isRevalidating
    ? 'Checking…'
    : revalidationError
      ? 'Unavailable'
      : subtotal.toFixed(2);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitError('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const nextErrors: Partial<Record<keyof ShippingForm, string>> = {};
    const requiredFields: Array<keyof ShippingForm> = [
      'fullName',
      'phone',
      'division',
      'district',
      'area',
      'address',
    ];

    requiredFields.forEach((field) => {
      if (!form[field].trim()) nextErrors[field] = 'This field is required.';
    });

    if (form.fullName.trim().length > 255) {
      nextErrors.fullName = 'Customer name must be 255 characters or fewer.';
    }
    if (form.address.trim() && form.address.trim().length < 5) {
      nextErrors.address = 'Enter a complete address of at least 5 characters.';
    }
    if (form.address.trim().length > 500) {
      nextErrors.address = 'Address must be 500 characters or fewer.';
    }
    if (form.deliveryInstructions.trim().length > 500) {
      nextErrors.deliveryInstructions = 'Delivery instructions must be 500 characters or fewer.';
    }
    (['division', 'district', 'area'] as const).forEach((field) => {
      if (form[field].trim().length > 100) {
        nextErrors[field] =
          `${field === 'area' ? 'Area / Upazila' : field} must be 100 characters or fewer.`;
      }
    });

    const phone = normalizeBangladeshiPhone(form.phone);
    if (form.phone.trim() && !phone) {
      nextErrors.phone = 'Enter a valid Bangladeshi mobile number, such as 01XXXXXXXXX.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !phone) {
      return;
    }

    if (!tenant || status !== 'ready') {
      setSubmitError('The store could not be verified. Refresh the page and try again.');
      return;
    }
    if (tenantItems.length === 0) {
      setSubmitError('Your cart is empty.');
      return;
    }
    if (isRevalidating) {
      setSubmitError('Please wait while the cart is verified against the store catalog.');
      return;
    }
    if (revalidationError) {
      setSubmitError('Remove unavailable items or update quantities before placing the order.');
      return;
    }
    if (
      tenantItems.some(
        ({ product, quantity }) =>
          product.tenantId !== tenant.id ||
          !product.isActive ||
          product.stockQuantity <= 0 ||
          quantity > product.stockQuantity ||
          quantity < 1,
      )
    ) {
      setSubmitError('The cart contains an unavailable product or invalid quantity.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    if (!idempotencyKeyRef.current) {
      const randomId =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
      idempotencyKeyRef.current = randomId.replace(/-/g, '');
    }

    try {
      const response = await orderAPI.placeGuest(
        {
          customerName: form.fullName.trim(),
          customerPhone: phone,
          recipientName: form.fullName.trim(),
          recipientPhone: phone,
          division: form.division.trim(),
          district: form.district.trim(),
          area: form.area.trim(),
          address: form.address.trim(),
          deliveryInstructions: form.deliveryInstructions.trim() || undefined,
          paymentMethod: 'COD',
          items: tenantItems.map(({ product, quantity }) => ({
            productId: product.id,
            quantity,
          })),
        },
        tenant.subdomain,
        idempotencyKeyRef.current,
      );

      if (!response?.id || !response?.orderReference) {
        throw new Error('The server did not return a confirmed order reference.');
      }

      clearCart();
      setForm((current) => ({ ...current, phone }));
      setOrder(response);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const statusCode = error.response.status;
        if (statusCode === 400) {
          setSubmitError(getApiErrorMessage(error, 'Check the shipping details and cart items.'));
        } else if (statusCode === 409) {
          setSubmitError(getApiErrorMessage(error, 'A product is unavailable or out of stock.'));
        } else if (statusCode === 429) {
          setSubmitError('Too many checkout attempts. Please wait and try again.');
        } else if (statusCode === 404) {
          setSubmitError('This store or one of its products could not be found.');
        } else if (statusCode === 401 || statusCode === 403) {
          setSubmitError('Guest checkout was rejected by the server. Please try again.');
        } else if (statusCode >= 500) {
          setSubmitError('The server could not place the order. Please try again.');
        } else {
          setSubmitError(getApiErrorMessage(error, 'The order could not be placed.'));
        }
      } else {
        setSubmitError(
          error instanceof Error && error.message.includes('did not return')
            ? error.message
            : getApiErrorMessage(error, 'The order could not be placed. Please try again.'),
        );
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (!hasHydrated || status === 'loading') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-600" role="status">
        Preparing guest checkout…
      </div>
    );
  }

  if (order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <section className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Order confirmed
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Thank you for your order</h1>
          <p className="mt-3 text-slate-600">
            The backend confirmed that this order was saved. Your cart has been cleared.
          </p>
          <div className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Order reference
              </p>
              <p className="mt-1 font-mono font-semibold text-slate-950">{order.orderReference}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Initial status
              </p>
              <p className="mt-1 font-semibold text-slate-950">{order.status}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Payment
              </p>
              <p className="mt-1 font-semibold text-slate-950">
                {order.paymentMethod} · {order.paymentStatus}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total</p>
              <p className="mt-1 font-semibold text-slate-950">
                {order.totalAmount.toFixed(2)} {order.currency}
              </p>
            </div>
          </div>

          {order.shipping && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold text-slate-950">Delivery information</h2>
              <dl className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Recipient</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {order.shipping.recipientName}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Mobile</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {order.shipping.recipientPhone}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-slate-500">Address</dt>
                  <dd className="mt-1 leading-6 text-slate-900">
                    {order.shipping.address}, {order.shipping.area}, {order.shipping.district},{' '}
                    {order.shipping.division}
                  </dd>
                </div>
                {order.shipping.deliveryInstructions && (
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">Delivery instructions</dt>
                    <dd className="mt-1 text-slate-900">{order.shipping.deliveryInstructions}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-slate-950">Order items</h2>
            <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-4 py-3 text-sm">
                  <span className="text-slate-700">
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="shrink-0 font-semibold text-slate-950">
                    {item.lineTotal.toFixed(2)} {order.currency}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/"
            className="mt-7 inline-flex rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white"
          >
            Continue shopping
          </Link>
        </section>
      </div>
    );
  }

  if (tenantItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-slate-950">Your cart is empty</h1>
        <p className="mt-3 text-slate-600">Add a product from this store before checkout.</p>
        <Link
          href="/cart"
          className="mt-6 inline-flex rounded-full bg-slate-950 px-5 py-3 font-semibold text-white"
        >
          Return to cart
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-amber-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to cart
      </Link>
      <div className="mt-7">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
          Guest checkout
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Delivery details</h1>
        <p className="mt-2 text-slate-600">
          No customer account is required. Delivery details are sent securely with this guest order
          for the currently resolved store.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              Payment is Cash on Delivery. The backend returns the saved order only after it
              validates and persists the order, calculates totals, and applies stock updates.
            </p>
          </div>

          <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
          >
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-amber-700" />
              <h2 className="text-lg font-semibold text-slate-950">Shipping information</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Customer full name <span className="text-red-600">*</span>
                <input
                  name="fullName"
                  autoComplete="name"
                  maxLength={255}
                  required
                  value={form.fullName}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.fullName)}
                  className={fieldClassName}
                />
                {errors.fullName && (
                  <span className="mt-1 block text-xs text-red-700">{errors.fullName}</span>
                )}
              </label>
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Mobile phone number <span className="text-red-600">*</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={30}
                  required
                  value={form.phone}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby="phone-help phone-error"
                  className={fieldClassName}
                />
                <span id="phone-help" className="mt-1 block text-xs text-slate-500">
                  Bangladesh mobile number. It will be normalized to +880 format.
                </span>
                {errors.phone && (
                  <span id="phone-error" className="mt-1 block text-xs text-red-700" role="alert">
                    {errors.phone}
                  </span>
                )}
              </label>
              {(
                [
                  ['division', 'Division'],
                  ['district', 'District'],
                  ['area', 'Area / Upazila'],
                ] as const
              ).map(([name, label]) => (
                <label key={name} className="text-sm font-medium text-slate-700">
                  {label} <span className="text-red-600">*</span>
                  <input
                    name={name}
                    autoComplete="address-level1"
                    maxLength={120}
                    required
                    value={form[name]}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors[name])}
                    className={fieldClassName}
                  />
                  {errors[name] && (
                    <span className="mt-1 block text-xs text-red-700">{errors[name]}</span>
                  )}
                </label>
              ))}
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Full delivery address <span className="text-red-600">*</span>
                <textarea
                  name="address"
                  autoComplete="street-address"
                  rows={3}
                  maxLength={500}
                  required
                  value={form.address}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.address)}
                  className={fieldClassName}
                />
                {errors.address && (
                  <span className="mt-1 block text-xs text-red-700">{errors.address}</span>
                )}
              </label>
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Delivery instructions <span className="font-normal text-slate-500">(optional)</span>
                <textarea
                  name="deliveryInstructions"
                  rows={2}
                  maxLength={500}
                  value={form.deliveryInstructions}
                  onChange={handleChange}
                  className={fieldClassName}
                />
                {errors.deliveryInstructions && (
                  <span className="mt-1 block text-xs text-red-700">
                    {errors.deliveryInstructions}
                  </span>
                )}
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || isRevalidating || Boolean(revalidationError)}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {submitting ? 'Placing order…' : 'Place COD order'}
            </button>
            {submitError && (
              <p
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                role="alert"
              >
                {submitError}
              </p>
            )}
          </form>
        </div>

        <aside className="h-fit space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:sticky lg:top-28">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Order summary</h2>
            <p className="mt-1 text-sm text-slate-600">{tenant?.name || 'Current store'}</p>
          </div>
          <ul className="space-y-4">
            {tenantItems.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
                  {product.imageUrl && (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="64px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium text-slate-900">{product.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {quantity} × {product.price.toFixed(2)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  {(quantity * product.price).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          {revalidationComplete && revalidationError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
              {revalidationError}
            </p>
          )}
          {isRevalidating && (
            <p className="text-sm text-slate-500" role="status">
              Checking product availability…
            </p>
          )}
          <div className="space-y-3 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-700">
              <span>Subtotal</span>
              <span className="font-semibold">{subtotalDisplay}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery charge</span>
              <span>{isRevalidating ? 'Checking…' : 'Calculated by server'}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 font-semibold text-slate-950">
              <span>Grand total</span>
              <span>Calculated by server</span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm font-semibold text-slate-900">Payment method</p>
            <p className="mt-1 text-sm text-slate-700">Cash on delivery (COD)</p>
            <p className="mt-2 text-xs leading-5 text-amber-800">
              Initial payment status is returned by the backend. COD is not marked paid at
              placement.
            </p>
          </div>
          <p className="text-xs leading-5 text-slate-500">
            {revalidationError
              ? 'Return to your cart to remove unavailable products or retry catalog verification.'
              : 'The order is submitted only by the Place COD order button.'}
          </p>
        </aside>
      </div>
    </div>
  );
}
