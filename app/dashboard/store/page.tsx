'use client';

import EmptyState from '@/components/dashboard/EmptyState';
import { Business, businessAPI, profileAPI, Tenant, tenantAPI, UserProfile } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { Building2, ExternalLink, Loader2, Store } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

function getTenantStoreUrl(subdomain: string): string | null {
  if (typeof window === 'undefined' || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(subdomain)) {
    return null;
  }

  const hostname = window.location.hostname.toLowerCase();
  const isLocalhost = hostname === 'localhost' || hostname.endsWith('.localhost');
  const isShopshoilyDomain =
    hostname === 'hairstylerbd.shop' || hostname.endsWith('.hairstylerbd.shop');

  if (!isLocalhost && !isShopshoilyDomain) return null;

  const rootDomain = isLocalhost ? 'localhost' : 'hairstylerbd.shop';
  const port = isLocalhost && window.location.port ? `:${window.location.port}` : '';
  const protocol = isLocalhost ? window.location.protocol : 'https:';

  return `${protocol}//${subdomain.toLowerCase()}.${rootDomain}${port}`;
}

export default function MyStorePage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [owner, setOwner] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tenantError, setTenantError] = useState('');
  const [businessError, setBusinessError] = useState('');
  const [ownerError, setOwnerError] = useState('');
  const storeUrl = tenant ? getTenantStoreUrl(tenant.subdomain) : null;

  useEffect(() => {
    let active = true;
    const loadStoreInformation = async () => {
      const [tenantResult, businessResult, ownerResult] = await Promise.allSettled([
        tenantAPI.getCurrent(),
        businessAPI.get(),
        profileAPI.get(),
      ]);
      if (!active) return;

      if (tenantResult.status === 'fulfilled') {
        setTenant(tenantResult.value);
      } else {
        const message = getApiErrorMessage(
          tenantResult.reason,
          'Tenant information is unavailable.',
        );
        setTenantError(message);
        toast.error(message);
      }

      if (businessResult.status === 'fulfilled') {
        setBusiness(businessResult.value);
      } else {
        setBusinessError(
          getApiErrorMessage(businessResult.reason, 'Business profile information is unavailable.'),
        );
      }

      if (ownerResult.status === 'fulfilled') {
        setOwner(ownerResult.value);
      } else {
        const message = getApiErrorMessage(
          ownerResult.reason,
          'Business owner information is unavailable.',
        );
        setOwnerError(message);
        toast.error(message);
      }

      setLoading(false);
    };

    loadStoreInformation();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-emerald-700">Business workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">My Store</h1>
        <p className="mt-2 text-sm text-slate-500">
          Tenant and business profile information returned by the existing backend.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-7">
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                <Store size={20} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-900">Tenant</h2>
                <p className="mt-0.5 text-xs text-slate-500">Current tenant lookup response</p>
              </div>
            </div>
            {tenant ? (
              <dl className="mt-6 space-y-4">
                {[
                  ['Name', tenant.name],
                  ['Tenant ID', String(tenant.id)],
                  ['Tenant status', tenant.isActive ? 'Active' : 'Inactive'],
                  ['Logo', tenant.logo],
                  ['Primary color', tenant.primaryColor],
                  ['Secondary color', tenant.secondaryColor],
                ].map(
                  ([label, value]) =>
                    value && (
                      <div
                        key={label}
                        className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:justify-between sm:gap-4"
                      >
                        <dt className="text-sm text-slate-500">{label}</dt>
                        <dd className="break-all text-sm font-medium text-slate-900 sm:text-right">
                          {value}
                        </dd>
                      </div>
                    ),
                )}
                <div className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-sm text-slate-500">Store subdomain</dt>
                  <dd className="break-all text-sm font-medium sm:text-right">
                    {storeUrl ? (
                      <>
                        <a
                          href={storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${tenant.subdomain} store in a new tab`}
                          className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 hover:underline"
                        >
                          {tenant.subdomain}
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                        <p className="mt-1 text-xs font-normal text-slate-500">
                          {storeUrl.replace(/^https?:\/\//, '')}
                        </p>
                      </>
                    ) : (
                      <>
                        <span className="text-slate-900">{tenant.subdomain}</span>
                        <p className="mt-1 text-xs font-normal text-slate-500">
                          Store links are available on localhost or shopshoily.com.
                        </p>
                      </>
                    )}
                  </dd>
                </div>
                <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                  The API returns tenant activity, not a store publication status. Tenant creation,
                  subdomain availability, and publish APIs are not available. This link uses the
                  existing tenant subdomain; it does not provision or publish a storefront.
                </p>
              </dl>
            ) : (
              <div className="mt-5">
                <EmptyState
                  title="Tenant information unavailable"
                  description={tenantError || 'The tenant lookup API did not return data.'}
                  icon={Store}
                />
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-7">
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Building2 size={20} />
              </span>
              <div>
                <h2 className="font-semibold text-slate-900">Business profile</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Owner account and business contact details
                </p>
              </div>
            </div>
            {business ? (
              <dl className="mt-6 space-y-4">
                {[
                  ['Business owner', owner?.fullName || (ownerError ? 'Unavailable' : null)],
                  ['Owner email', owner?.email || (ownerError ? 'Unavailable' : null)],
                  ['Business name', business.name],
                  ['Description', business.description],
                  ['Email', business.email],
                  ['Phone', business.phone],
                  ['Address', business.address],
                  ['City', business.city],
                  ['Country', business.country],
                  ['Logo URL', business.logoUrl],
                ]
                  .filter((entry): entry is [string, string] => Boolean(entry[1]))
                  .map(([label, value]) => (
                    <div
                      key={label}
                      className="flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:justify-between sm:gap-4"
                    >
                      <dt className="text-sm text-slate-500">{label}</dt>
                      <dd className="break-all text-sm font-medium text-slate-900 sm:text-right">
                        {value}
                      </dd>
                    </div>
                  ))}
              </dl>
            ) : (
              <div className="mt-5">
                <EmptyState
                  title="Business profile unavailable"
                  description={
                    businessError ||
                    'No business profile was returned. Business contact details can be configured in Store Settings.'
                  }
                  icon={Building2}
                />
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
