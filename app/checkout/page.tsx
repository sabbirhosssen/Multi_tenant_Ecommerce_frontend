'use client';

import { useStorefront } from '@/components/storefront/StorefrontProvider';
import { normalizeBangladeshiPhone } from '@/lib/checkout';
import { Product, productAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useCart } from '@/lib/store';
import axios from 'axios';
import { ArrowLeft, MapPin, ShieldAlert } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { FormEvent, useEffect, useMemo, useState } from 'react';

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
  const { items, hasHydrated, updateProduct } = useCart();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof ShippingForm, string>>>({});
  const [validated, setValidated] = useState(false);
  const [normalizedPhone, setNormalizedPhone] = useState<string | null>(null);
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
    setValidated(false);
  };

  const handleValidate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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

    const phone = normalizeBangladeshiPhone(form.phone);
    if (form.phone.trim() && !phone) {
      nextErrors.phone = 'Enter a valid Bangladeshi mobile number, such as 01XXXXXXXXX.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !phone) {
      setValidated(false);
      setNormalizedPhone(null);
      return;
    }

    setForm((current) => ({ ...current, phone }));
    setNormalizedPhone(phone);
    setValidated(true);
  };

  if (!hasHydrated || status === 'loading') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-600" role="status">
        Preparing guest checkout…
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
          No customer account is required. Your details remain in this page and are not submitted
          while order APIs are unavailable.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              The backend has no verified guest-order, payment, or delivery-pricing API. This form
              can validate your shipping details locally, but it cannot place an order.
            </p>
          </div>

          <form
            noValidate
            onSubmit={handleValidate}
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
                  maxLength={1000}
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
                  maxLength={1000}
                  value={form.deliveryInstructions}
                  onChange={handleChange}
                  className={fieldClassName}
                />
              </label>
            </div>

            {validated && normalizedPhone && (
              <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                <p className="font-medium text-slate-800">
                  Phone format valid: <span className="font-mono">{normalizedPhone}</span>
                </p>
                <p className="text-slate-600">
                  Phone verification: <strong>Not checked</strong> — no verification provider is
                  connected.
                </p>
                <p className="text-slate-600">
                  Fraud check: <strong>Not checked</strong> — no fraud-check provider is connected.
                </p>
                <p className="text-slate-500">
                  Valid format does not mean the phone is verified or safe.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Validate shipping details
            </button>
            {validated && (
              <p className="text-sm text-emerald-800" role="status">
                Shipping details passed local format checks. They have not been sent to the server.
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
              <span>Unavailable</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 font-semibold text-slate-950">
              <span>Grand total</span>
              <span>Unavailable</span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm font-semibold text-slate-900">Planned payment method</p>
            <p className="mt-1 text-sm text-slate-700">Cash on delivery (COD)</p>
            <p className="mt-2 text-xs leading-5 text-amber-800">
              Not enabled: the backend does not confirm COD or provide order/payment APIs.
            </p>
          </div>
          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-xl bg-slate-300 px-5 py-3 text-sm font-semibold text-slate-600"
          >
            Order submission unavailable
          </button>
          <p className="text-xs leading-5 text-slate-500">
            {revalidationError
              ? 'Return to your cart to remove unavailable products or retry catalog verification.'
              : 'No order has been submitted. No order reference or confirmation can be displayed.'}
          </p>
        </aside>
      </div>
    </div>
  );
}
