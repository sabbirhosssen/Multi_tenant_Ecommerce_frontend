'use client';

import { Loader2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import StorefrontProvider, { useStorefront } from '@/components/storefront/StorefrontProvider';

function SiteChromeContent({
  children,
  isDashboardRoute,
  pathname,
}: {
  children: React.ReactNode;
  isDashboardRoute: boolean;
  pathname: string;
}) {
  const { status, subdomain, error, retry } = useStorefront();

  if (isDashboardRoute) {
    return <main className="min-h-screen">{children}</main>;
  }

  if (status === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="flex items-center gap-3 text-slate-600" role="status">
          <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
          <span>Loading store…</span>
        </div>
      </main>
    );
  }

  const isPlatformHome = status === 'platform' && pathname === '/';
  const isPlatformLogin = status === 'platform' && pathname === '/login';
  const isPlatformCreateStore = status === 'platform' && pathname === '/create-store';
  if (status === 'platform' && !isPlatformHome && !isPlatformLogin && !isPlatformCreateStore) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-16">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
            Tenant address required
          </p>
          <h1 className="mt-4 text-3xl font-bold text-slate-950">
            Open this page from a store subdomain
          </h1>
          <p className="mt-4 leading-7 text-slate-600">
            Account, product, and cart pages need a tenant hostname. Visit the store URL shared by
            its owner; this platform host does not select a default tenant.
          </p>
        </section>
      </main>
    );
  }

  if (status === 'unavailable' || status === 'error') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-16">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
            Store unavailable
          </p>
          <h1 className="mt-4 text-3xl font-bold text-slate-950">
            {subdomain
              ? `We couldn’t resolve “${subdomain}”`
              : 'No store is configured for this host'}
          </h1>
          <p className="mt-4 leading-7 text-slate-600">
            {error || 'Check the store URL and try again. No other tenant’s catalog is shown here.'}
          </p>
          {status === 'error' && (
            <button
              type="button"
              onClick={retry}
              className="mt-7 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Retry
            </button>
          )}
        </section>
      </main>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </>
  );
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const isDashboardRoute = pathname.startsWith('/dashboard');

  return (
    <StorefrontProvider enabled={!isDashboardRoute}>
      <SiteChromeContent isDashboardRoute={isDashboardRoute} pathname={pathname}>
        {children}
      </SiteChromeContent>
    </StorefrontProvider>
  );
}
