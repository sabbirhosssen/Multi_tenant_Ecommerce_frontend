'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/store';
import DashboardShell from '@/components/dashboard/DashboardShell';
import { getTenantFromHost, normalizeTenantSubdomain, profileAPI } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { token, user, tenantSubdomain, hasHydrated, setAuth, clearAuth } = useAuth();
  const hasTenantContext = Boolean(
    getTenantFromHost() || (token && normalizeTenantSubdomain(tenantSubdomain ?? undefined)),
  );
  const [profileError, setProfileError] = useState('');
  const [profileRetry, setProfileRetry] = useState(0);
  const loginRedirect = `/login?next=${encodeURIComponent(pathname || '/dashboard')}`;

  useEffect(() => {
    if (hasHydrated && !token) {
      router.replace(loginRedirect);
    }
  }, [hasHydrated, loginRedirect, router, token]);

  useEffect(() => {
    if (!hasHydrated || !token || user || !hasTenantContext) return;
    let active = true;

    profileAPI
      .get()
      .then((profile) => {
        if (active) setAuth(token, profile);
      })
      .catch((error: unknown) => {
        if (active) {
          setProfileError(getApiErrorMessage(error, 'Could not load your account profile.'));
        }
      });

    return () => {
      active = false;
    };
  }, [hasHydrated, hasTenantContext, profileRetry, setAuth, token, user]);

  if (!hasHydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (token && !hasTenantContext) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Tenant address required</h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
          Sign in with the store subdomain associated with your account, or open the dashboard from
          that tenant&apos;s subdomain. The platform host has no default tenant.
        </p>
        <Link
          href={loginRedirect}
          className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Sign in with store subdomain
        </Link>
      </div>
    );
  }

  if (token && !user && !profileError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (token && !user && profileError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Account profile unavailable</h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">{profileError}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setProfileError('');
              setProfileRetry((current) => current + 1);
            }}
            className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={() => {
              clearAuth();
              router.replace(loginRedirect);
            }}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
          >
            Sign in again
          </button>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="mb-3 text-3xl font-bold text-gray-900">Sign in required</h1>
        <p className="mb-6 text-gray-600">Sign in with an administrator account to continue.</p>
        <Link
          href={loginRedirect}
          className="rounded-lg bg-amber-500 px-6 py-3 font-bold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="mb-3 text-3xl font-bold text-gray-900">Admin access required</h1>
        <p className="mb-2 text-gray-600">
          This account has the <strong>{user?.role ?? 'unknown'}</strong> role; the business
          dashboard requires <strong>ADMIN</strong>.
        </p>
        <p className="mb-6 max-w-lg text-sm text-gray-500">
          Dashboard access is controlled by the backend. Sign in with an administrator account or
          ask your tenant administrator to verify this account&apos;s role.
        </p>
        <Link href="/" className="rounded-lg bg-amber-500 px-6 py-3 font-bold text-white">
          Return to shop
        </Link>
      </div>
    );
  }

  return <DashboardShell>{children}</DashboardShell>;
}
