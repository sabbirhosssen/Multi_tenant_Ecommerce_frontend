'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { authAPI, normalizeTenantSubdomain } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useAuth } from '@/lib/store';
import { useStorefront } from '@/components/storefront/StorefrontProvider';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuth((state) => state.setAuth);
  const { status, subdomain } = useStorefront();
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [tenantInput, setTenantInput] = useState('');
  const requiresTenantInput = status === 'platform';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    const tenantSubdomain = subdomain || normalizeTenantSubdomain(tenantInput.trim().toLowerCase());
    if (!tenantSubdomain) {
      toast.error('Enter the store subdomain from your store URL.');
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      const response = await authAPI.login(form, tenantSubdomain);
      setAuth(response.token, response.user, tenantSubdomain);
      const requestedPath = new URLSearchParams(window.location.search).get('next');
      const requestedUrl = requestedPath?.startsWith('/')
        ? new URL(requestedPath, window.location.origin)
        : null;

      const safeRequestedPath =
        requestedUrl?.origin === window.location.origin
          ? `${requestedUrl.pathname}${requestedUrl.search}${requestedUrl.hash}`
          : null;
      const requestedDashboard =
        safeRequestedPath === '/dashboard' || safeRequestedPath?.startsWith('/dashboard/');
      if (response.user.role !== 'ADMIN' && requestedDashboard) {
        toast.error('This account does not have permission to access the business dashboard.');
        router.replace('/');
        return;
      }
      if (response.user.role !== 'ADMIN') {
        toast.success('Signed in successfully');
        router.replace('/');
        return;
      }
      toast.success('Signed in successfully');
      router.replace(safeRequestedPath || '/dashboard');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Email or password is incorrect.'));
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl border border-gray-200 p-8"
      >
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Sign in</h1>
        {requiresTenantInput && (
          <label className="mb-5 block">
            <span className="mb-2 block text-sm font-medium text-gray-700">Store subdomain</span>
            <input
              type="text"
              required
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              maxLength={63}
              value={tenantInput}
              onChange={(event) => setTenantInput(event.target.value)}
              placeholder="Your store subdomain"
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
            />
            <span className="mt-2 block text-xs leading-5 text-gray-500">
              Enter the subdomain in your store URL. Sign-in is scoped by subdomain, not numeric
              tenant ID.
            </span>
          </label>
        )}
        <div className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700">Email</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700">Password</span>
            <input
              type="password"
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-4 py-3"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center rounded-lg bg-amber-500 py-3 font-bold text-white disabled:bg-gray-400"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Sign in
        </button>
      </form>
    </div>
  );
}
