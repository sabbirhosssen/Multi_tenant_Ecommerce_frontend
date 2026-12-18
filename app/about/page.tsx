'use client';

import { useStorefront } from '@/components/storefront/StorefrontProvider';
import ImagePreview from '@/components/images/ImagePreview';

export default function AboutPage() {
  const { status, tenant, business, businessError, retry } = useStorefront();

  if (status !== 'ready' || !tenant) return null;

  const storeName = business?.name || tenant.name;
  const imageLogo = business?.logoUrl || tenant.logo;
  const banner = business?.bannerUrl;
  const address = business
    ? [business.address, business.city, business.country].filter(Boolean).join(', ')
    : '';

  return (
    <div className="bg-white">
      <section className="relative isolate overflow-hidden bg-slate-950 px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
        {banner && (
          <>
            <ImagePreview
              src={banner}
              alt={`${storeName} store banner`}
              variant="banner"
              fill
              className="z-0 rounded-none"
            />
            <div className="absolute inset-0 z-[1] bg-slate-950/75" />
          </>
        )}
        <div className="relative z-10 mx-auto max-w-5xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">
            About this store
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{storeName}</h1>
          {business?.description && (
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
              {business.description}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-16">
        <div className="flex min-h-56 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 p-8">
          {imageLogo ? (
            <ImagePreview
              src={imageLogo}
              alt={`${storeName} logo`}
              variant="square"
              className="h-48 w-48 rounded-2xl"
            />
          ) : (
            <div className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-2xl font-bold text-white">
                {storeName.trim().charAt(0).toUpperCase()}
              </span>
              <p className="mt-4 text-sm text-slate-500">No store logo has been provided.</p>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-slate-950">Business information</h2>
          {business ? (
            <>
              {business.description && (
                <p className="mt-4 leading-7 text-slate-600">{business.description}</p>
              )}
              <dl className="mt-6 grid gap-5">
                {business.email && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Email
                    </dt>
                    <dd className="mt-1 wrap-break-words">
                      <a
                        href={`mailto:${business.email}`}
                        className="font-medium text-amber-800 underline-offset-4 hover:underline"
                      >
                        {business.email}
                      </a>
                    </dd>
                  </div>
                )}
                {business.phone && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Phone
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`tel:${business.phone}`}
                        className="font-medium text-amber-800 underline-offset-4 hover:underline"
                      >
                        {business.phone}
                      </a>
                    </dd>
                  </div>
                )}
                {address && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Address
                    </dt>
                    <dd className="mt-1 leading-6 text-slate-700">{address}</dd>
                  </div>
                )}
                {!business.email && !business.phone && !address && (
                  <p className="text-sm leading-6 text-slate-500">
                    No contact details or address have been added to this business profile.
                  </p>
                )}
              </dl>
            </>
          ) : businessError ? (
            <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <p className="text-sm leading-6 text-amber-950">
                Business profile details could not be loaded. Please try again.
              </p>
              <button
                type="button"
                onClick={retry}
                className="mt-4 rounded-full bg-amber-800 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-900"
              >
                Retry
              </button>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl bg-slate-50 p-5 text-sm leading-6 text-slate-600">
              This store has not configured a business profile yet. Store name and logo above come
              from the resolved tenant information.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
