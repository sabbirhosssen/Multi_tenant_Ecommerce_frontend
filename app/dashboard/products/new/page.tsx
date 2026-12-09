import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ProductForm from '@/components/dashboard/ProductForm';

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/dashboard/products"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft size={16} /> Products
      </Link>
      <div>
        <p className="text-sm font-medium text-emerald-700">Catalog</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Add product</h1>
        <p className="mt-2 text-sm text-slate-500">
          Product details will be saved through the existing tenant-scoped API.
        </p>
      </div>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-7">
        <ProductForm mode="create" />
      </section>
    </div>
  );
}
