'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Product, ProductInput, productAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';

interface ProductFormProps {
  mode: 'create' | 'edit';
  product?: Product;
}

const fieldClassName =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:bg-slate-50 disabled:text-slate-500';

export default function ProductForm({ mode, product }: ProductFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product ? String(product.price) : '',
    sku: product?.sku ?? '',
    stockQuantity: product ? String(product.stockQuantity) : '0',
    category: product?.category ?? '',
    imageUrl: product?.imageUrl ?? '',
    isActive: product?.isActive ?? true,
  });

  if (mode === 'edit' && !product) {
    return (
      <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
        Product details are unavailable.
      </p>
    );
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, type, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? (event.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(form.price);
    const stockQuantity = Number(form.stockQuantity);

    if (!form.name.trim()) {
      toast.error('Enter a product name.');
      return;
    }
    if (mode === 'create' && !form.sku.trim()) {
      toast.error('Enter a SKU.');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      toast.error('Enter a valid product price.');
      return;
    }
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      toast.error('Stock must be a non-negative whole number.');
      return;
    }

    const payload: ProductInput = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price,
      sku: product?.sku ?? form.sku.trim(),
      stockQuantity,
      category: form.category.trim() || null,
      imageUrl: product ? product.imageUrl : form.imageUrl.trim() || null,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (mode === 'create') {
        await productAPI.create(payload);
        toast.success('Product created.');
      } else if (product) {
        await productAPI.update(product.id, payload);
        toast.success('Product updated.');
      }

      router.push('/dashboard/products');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not save this product.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Product name <span className="text-rose-500">*</span>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            maxLength={255}
            required
            className={fieldClassName}
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          SKU <span className="text-rose-500">*</span>
          <input
            name="sku"
            value={form.sku}
            onChange={handleChange}
            maxLength={100}
            required
            disabled={mode === 'edit'}
            className={fieldClassName}
          />
          {mode === 'edit' && (
            <span className="mt-1.5 block text-xs font-normal text-slate-500">
              SKU editing is not supported by the current update API.
            </span>
          )}
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          className={fieldClassName}
        />
      </label>

      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Price <span className="text-rose-500">*</span>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
            className={fieldClassName}
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Stock quantity <span className="text-rose-500">*</span>
          <input
            type="number"
            name="stockQuantity"
            value={form.stockQuantity}
            onChange={handleChange}
            min="0"
            step="1"
            required
            className={fieldClassName}
          />
        </label>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Category
          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            maxLength={100}
            className={fieldClassName}
          />
          <span className="mt-1.5 block text-xs font-normal text-slate-500">
            Categories are stored as product text; a category management API is not available.
          </span>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Product image URL
          <input
            type="url"
            name="imageUrl"
            value={form.imageUrl}
            onChange={handleChange}
            disabled={mode === 'edit'}
            className={fieldClassName}
          />
          <span className="mt-1.5 block text-xs font-normal text-slate-500">
            {mode === 'edit'
              ? 'Image URL editing is not supported by the current update API.'
              : 'Image upload is unavailable; provide a URL if the image is hosted elsewhere.'}
          </span>
        </label>
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
        <input
          type="checkbox"
          name="isActive"
          checked={form.isActive}
          onChange={handleChange}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
        />
        <span>
          <span className="block text-sm font-medium text-slate-800">Active product</span>
          <span className="mt-1 block text-xs leading-5 text-slate-500">
            The product listing endpoint returns active products only. Deactivated products will
            disappear from the list; keep their product ID to reopen them.
          </span>
        </span>
      </label>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard/products"
          className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving…' : mode === 'create' ? 'Create product' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
