'use client';

import { normalizeTenantSubdomain, onboardingAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useAuth } from '@/lib/store';
import axios from 'axios';
import { CheckCircle2, Loader2, Store } from 'lucide-react';
import Link from 'next/link';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface StoreForm {
  storeName: string;
  subdomain: string;
  ownerFullName: string;
  ownerEmail: string;
  ownerPhone: string;
  password: string;
  confirmPassword: string;
}

const initialForm: StoreForm = {
  storeName: '',
  subdomain: '',
  ownerFullName: '',
  ownerEmail: '',
  ownerPhone: '',
  password: '',
  confirmPassword: '',
};

const fieldClassName =
  'mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-600 focus:ring-4 focus:ring-amber-600/10';

function tenantStoreUrl(subdomain: string): string {
  const hostname = window.location.hostname.toLowerCase();
  const port = window.location.port ? `:${window.location.port}` : '';
  if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
    return `${window.location.protocol}//localhost${port}/dashboard/settings`;
  }
  // return `${window.location.protocol}//${subdomain}.hairstylerbd.shop/dashboard/settings`;
  return `${window.location.protocol}//hairstylerbd.shop/dashboard/settings`;
}

export default function CreateStorePage() {
  const setAuth = useAuth((state) => state.setAuth);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof StoreForm, string>>>({});
  const [subdomainStatus, setSubdomainStatus] = useState<
    'idle' | 'checking' | 'available' | 'unavailable'
  >('idle');
  const [subdomainMessage, setSubdomainMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    const subdomain = normalizeTenantSubdomain(form.subdomain);
    if (!subdomain || subdomain.length < 3) return;
    let active = true;
    const timeout = window.setTimeout(() => {
      onboardingAPI
        .checkSubdomain(subdomain)
        .then((result) => {
          if (!active) return;
          if (result.available) {
            setSubdomainStatus('available');
            setSubdomainMessage('This subdomain is available.');
          } else {
            setSubdomainStatus('unavailable');
            setSubdomainMessage('This subdomain is already registered.');
          }
        })
        .catch((error: unknown) => {
          if (!active) return;
          setSubdomainStatus('unavailable');
          setSubdomainMessage(
            getApiErrorMessage(error, 'Subdomain availability could not be checked.'),
          );
        });
    }, 500);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [form.subdomain]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    const nextValue = name === 'subdomain' ? value.toLowerCase().replace(/[^a-z0-9-]/g, '') : value;
    setForm((current) => ({ ...current, [name]: nextValue }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    if (name === 'subdomain') {
      const candidate = normalizeTenantSubdomain(nextValue);
      if (!candidate) {
        setSubdomainStatus('idle');
        setSubdomainMessage('');
      } else if (candidate.length < 3) {
        setSubdomainStatus('idle');
        setSubdomainMessage('Use at least 3 characters.');
      } else {
        setSubdomainStatus('checking');
        setSubdomainMessage('Checking availability…');
      }
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const nextErrors: Partial<Record<keyof StoreForm, string>> = {};
    if (!form.storeName.trim()) nextErrors.storeName = 'Store name is required.';
    if (!form.subdomain.trim()) {
      nextErrors.subdomain = 'Desired subdomain is required.';
    } else if (!/^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/.test(form.subdomain)) {
      nextErrors.subdomain = 'Use 3-63 lowercase letters, digits, or internal hyphens.';
    } else if (['www', 'api', 'admin', 'dashboard', 'localhost'].includes(form.subdomain)) {
      nextErrors.subdomain = 'This subdomain is reserved.';
    } else if (subdomainStatus !== 'available') {
      nextErrors.subdomain = 'Choose an available subdomain.';
    }
    if (!form.ownerFullName.trim()) nextErrors.ownerFullName = 'Owner full name is required.';
    if (!form.ownerEmail.trim()) {
      nextErrors.ownerEmail = 'Owner email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.ownerEmail)) {
      nextErrors.ownerEmail = 'Enter a valid email address.';
    }
    if (!form.ownerPhone.trim()) nextErrors.ownerPhone = 'Owner phone is required.';
    if (form.password.length < 12) {
      nextErrors.password = 'Password must be at least 12 characters.';
    } else if (new TextEncoder().encode(form.password).length > 72) {
      nextErrors.password = 'Password must not exceed 72 UTF-8 bytes.';
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.';
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const response = await onboardingAPI.registerStore({
        storeName: form.storeName.trim(),
        subdomain: form.subdomain,
        ownerFullName: form.ownerFullName.trim(),
        ownerEmail: form.ownerEmail.trim(),
        ownerPhone: form.ownerPhone.trim(),
        password: form.password,
      });

      const auth = response.authentication;
      if (!auth?.token || !auth.user || !response.subdomain) {
        throw new Error('The server did not return confirmed store and owner authentication.');
      }
      if (auth.user.role !== 'ADMIN') {
        throw new Error('The server did not assign the initial owner the ADMIN role.');
      }

      setAuth(auth.token, auth.user, response.subdomain);
      toast.success(`${response.storeName} created. Opening your dashboard…`);
      window.location.href = tenantStoreUrl(response.subdomain);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const statusCode = error.response.status;
        if (statusCode === 409) {
          setSubdomainStatus('unavailable');
          setSubdomainMessage('This subdomain or owner email is no longer available.');
          toast.error(getApiErrorMessage(error, 'The store could not be created.'));
        } else if (statusCode === 400) {
          toast.error(getApiErrorMessage(error, 'Check the store details and try again.'));
        } else if (statusCode >= 500) {
          toast.error('The store service is unavailable. Please try again.');
        } else {
          toast.error(getApiErrorMessage(error, 'Store setup could not be completed.'));
        }
      } else {
        toast.error(error instanceof Error ? error.message : 'Store setup could not be completed.');
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <Store className="h-7 w-7" />
        </span>
        <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
          Store setup
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Create your store
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Provision a real tenant and create its initial owner account.
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mx-auto mt-8 max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Store name <span className="text-red-600">*</span>
            <input
              name="storeName"
              value={form.storeName}
              onChange={handleChange}
              maxLength={255}
              required
              className={fieldClassName}
            />
            {errors.storeName && (
              <span className="mt-1 block text-xs text-red-700">{errors.storeName}</span>
            )}
          </label>

          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Desired subdomain <span className="text-red-600">*</span>
            <div className="mt-2 flex rounded-xl border border-slate-300 bg-white focus-within:border-amber-600 focus-within:ring-4 focus-within:ring-amber-600/10">
              <input
                name="subdomain"
                value={form.subdomain}
                onChange={handleChange}
                maxLength={63}
                required
                autoCapitalize="none"
                spellCheck={false}
                className="min-w-0 flex-1 rounded-l-xl px-3.5 py-3 text-sm outline-none"
              />
              <span className="hidden items-center border-l border-slate-200 px-3 text-sm text-slate-500 sm:flex">
                .hairstylerbd.shop
              </span>
            </div>
            {form.subdomain && (
              <span className="mt-2 block text-xs text-slate-500">
                Store URL preview:{' '}
                <span className="font-medium text-slate-700">
                  {form.subdomain}.hairstylerbd.shop
                </span>
              </span>
            )}
            {subdomainMessage && (
              <span
                className={`mt-2 flex items-center gap-1.5 text-xs ${
                  subdomainStatus === 'available'
                    ? 'text-emerald-700'
                    : subdomainStatus === 'checking'
                      ? 'text-slate-500'
                      : subdomainStatus === 'unavailable'
                        ? 'text-red-700'
                        : 'text-slate-500'
                }`}
              >
                {subdomainStatus === 'checking' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {subdomainStatus === 'available' && <CheckCircle2 className="h-3.5 w-3.5" />}
                {subdomainMessage}
              </span>
            )}
            {errors.subdomain && (
              <span className="mt-1 block text-xs text-red-700">{errors.subdomain}</span>
            )}
          </label>

          <label className="text-sm font-medium text-slate-700">
            Owner full name <span className="text-red-600">*</span>
            <input
              name="ownerFullName"
              autoComplete="name"
              value={form.ownerFullName}
              onChange={handleChange}
              maxLength={255}
              required
              className={fieldClassName}
            />
            {errors.ownerFullName && (
              <span className="mt-1 block text-xs text-red-700">{errors.ownerFullName}</span>
            )}
          </label>
          <label className="text-sm font-medium text-slate-700">
            Owner email <span className="text-red-600">*</span>
            <input
              type="email"
              name="ownerEmail"
              autoComplete="email"
              value={form.ownerEmail}
              onChange={handleChange}
              maxLength={255}
              required
              className={fieldClassName}
            />
            {errors.ownerEmail && (
              <span className="mt-1 block text-xs text-red-700">{errors.ownerEmail}</span>
            )}
          </label>
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Owner phone <span className="text-red-600">*</span>
            <input
              type="tel"
              name="ownerPhone"
              autoComplete="tel"
              value={form.ownerPhone}
              onChange={handleChange}
              maxLength={20}
              required
              className={fieldClassName}
            />
            {errors.ownerPhone && (
              <span className="mt-1 block text-xs text-red-700">{errors.ownerPhone}</span>
            )}
          </label>
          <label className="text-sm font-medium text-slate-700">
            Password <span className="text-red-600">*</span>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              minLength={12}
              maxLength={72}
              required
              className={fieldClassName}
            />
            {errors.password && (
              <span className="mt-1 block text-xs text-red-700">{errors.password}</span>
            )}
          </label>
          <label className="text-sm font-medium text-slate-700">
            Confirm password <span className="text-red-600">*</span>
            <input
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleChange}
              minLength={12}
              maxLength={72}
              required
              className={fieldClassName}
            />
            {errors.confirmPassword && (
              <span className="mt-1 block text-xs text-red-700">{errors.confirmPassword}</span>
            )}
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting || subdomainStatus === 'checking'}
          className="mt-7 inline-flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Creating store…' : 'Create store'}
        </button>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have a store?{' '}
          <Link href="/login" className="font-semibold text-amber-700 hover:text-amber-800">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
