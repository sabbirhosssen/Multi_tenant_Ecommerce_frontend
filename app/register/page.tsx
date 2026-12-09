'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { authAPI, normalizeTenantSubdomain } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useStorefront } from '@/components/storefront/StorefrontProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { status, subdomain } = useStorefront();
  const [loading, setLoading] = useState(false);
  const [tenantInput, setTenantInput] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const redirectTimeout = useRef<number | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
  });
  const requiresTenantInput = status === 'platform';

  useEffect(() => {
    return () => {
      if (redirectTimeout.current !== null) {
        window.clearTimeout(redirectTimeout.current);
      }
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tenantSubdomain = subdomain || normalizeTenantSubdomain(tenantInput.trim().toLowerCase());
    if (!tenantSubdomain) {
      toast.error('Enter the store subdomain from its URL.');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.register(form, tenantSubdomain);
      setSuccessMessage(
        `Registration complete. The backend assigned the ${response.user.role} role. Redirecting to sign in…`,
      );
      redirectTimeout.current = window.setTimeout(() => router.replace('/login'), 1800);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to create account.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl border border-gray-200 p-8"
      >
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Create account</h1>
        {successMessage && (
          <p
            role="status"
            className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-900"
          >
            {successMessage}
          </p>
        )}
        <p className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950">
          Account roles are assigned by the backend. The first account registered for a tenant may
          receive ADMIN access; this form does not guarantee a customer-only account.
        </p>
        <fieldset disabled={loading || Boolean(successMessage)} className="space-y-5">
          {requiresTenantInput && (
            <label className="block">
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
                This creates an account in an existing store. It does not create a tenant or reserve
                a subdomain.
              </span>
            </label>
          )}
          {[
            ['Full name', 'fullName', 'text'],
            ['Email', 'email', 'email'],
            ['Phone', 'phone', 'tel'],
            ['Password', 'password', 'password'],
          ].map(([label, name, type]) => (
            <label className="block" key={name}>
              <span className="mb-2 block text-sm font-medium text-gray-700">{label}</span>
              <input
                type={type}
                required={name !== 'phone'}
                minLength={name === 'password' ? 8 : undefined}
                value={form[name as keyof typeof form]}
                onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </label>
          ))}
        </fieldset>
        <button
          type="submit"
          disabled={loading || Boolean(successMessage)}
          className="mt-6 flex w-full items-center justify-center rounded-lg bg-amber-500 py-3 font-bold text-white disabled:bg-gray-400"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create account
        </button>
        <p className="mt-5 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-amber-600">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
