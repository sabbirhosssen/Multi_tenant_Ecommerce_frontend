'use client';

import Link from 'next/link';
import { useStorefront } from '@/components/storefront/StorefrontProvider';

export default function Footer() {
  const { status, tenant, business } = useStorefront();
  const storeName = business?.name || tenant?.name || 'Shopshoily';

  return (
    <footer className="mt-16 border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <h2 className="text-lg font-bold text-white">{storeName}</h2>
          {status === 'platform' ? (
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
              A platform for independent multi-tenant stores.
            </p>
          ) : business?.description ? (
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">{business.description}</p>
          ) : null}
        </div>
        {status === 'ready' && (
          <>
            <div>
              <h2 className="font-semibold text-white">Browse</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/" className="transition hover:text-white">
                    Products
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="transition hover:text-white">
                    Shopping cart
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="font-semibold text-white">Store contact</h2>
              <div className="mt-3 space-y-2 text-sm text-slate-400">
                {business?.email && (
                  <p>
                    <a className="hover:text-white" href={`mailto:${business.email}`}>
                      {business.email}
                    </a>
                  </p>
                )}
                {business?.phone && <p>{business.phone}</p>}
                {!business?.email && !business?.phone && (
                  <p>Contact details are not configured for this store.</p>
                )}
              </div>
            </div>
          </>
        )}
        {status === 'platform' && (
          <div>
            <h2 className="font-semibold text-white">Storefronts</h2>
            <p className="mt-3 text-sm text-slate-400">
              Visit a store using the tenant subdomain shared by its owner.
            </p>
          </div>
        )}
      </div>
      <div className="border-t border-slate-800 px-4 py-5 text-center text-xs text-slate-500">
        {status === 'platform'
          ? 'Shopshoily'
          : `Store information and products are provided by ${storeName}.`}
      </div>
    </footer>
  );
}
