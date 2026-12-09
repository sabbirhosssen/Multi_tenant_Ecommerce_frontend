'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { useState } from 'react';
import { useStorefront } from '@/components/storefront/StorefrontProvider';
import { useCart } from '@/lib/store';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { status, tenant, business } = useStorefront();
  const cart = useCart();
  const storeName = business?.name || tenant?.name || 'Shopshoily';
  const logo = business?.logoUrl || tenant?.logo;
  const imageLogo = logo && /^(https?:\/\/|\/)/i.test(logo) ? logo : null;
  const primaryColor = tenant?.primaryColor || '#172554';
  const cartCount = cart.hasHydrated ? cart.getTotalItems() : 0;

  const navigation =
    status === 'ready' ? (
      <>
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="font-medium text-slate-700 transition hover:text-amber-700"
        >
          Shop
        </Link>
        <Link
          href="/about"
          onClick={() => setMenuOpen(false)}
          className="font-medium text-slate-700 transition hover:text-amber-700"
        >
          About
        </Link>
        <Link
          href="/cart"
          onClick={() => setMenuOpen(false)}
          aria-label={`Cart with ${cartCount} items`}
          className="inline-flex items-center gap-2 font-medium text-slate-700 transition hover:text-amber-700"
        >
          <ShoppingCart className="h-4 w-4" />
          Cart
          {cartCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-600 px-1 text-xs font-bold text-white">
              {cartCount}
            </span>
          )}
        </Link>
      </>
    ) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-20 items-center justify-between gap-4">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex min-w-0 items-center gap-3"
            aria-label={`${storeName} home`}
          >
            {imageLogo ? (
              <Image
                src={imageLogo}
                alt=""
                width={44}
                height={44}
                unoptimized
                className="h-11 w-11 rounded-xl object-cover"
              />
            ) : (
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white"
                style={{ backgroundColor: primaryColor }}
                aria-hidden="true"
              >
                {storeName.trim().charAt(0).toUpperCase()}
              </span>
            )}
            <span className="truncate text-lg font-bold text-slate-950 sm:text-xl">
              {storeName}
            </span>
          </Link>

          {navigation && (
            <nav className="hidden items-center gap-7 md:flex" aria-label="Store navigation">
              {navigation}
            </nav>
          )}

          {status === 'ready' && (
            <button
              type="button"
              className="rounded-full p-2 text-slate-700 hover:bg-slate-100 md:hidden"
              aria-label={menuOpen ? 'Close store navigation' : 'Open store navigation'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>

        {menuOpen && navigation && (
          <nav
            className="flex flex-col gap-4 border-t border-slate-100 py-5 md:hidden"
            aria-label="Mobile store navigation"
          >
            {navigation}
          </nav>
        )}
      </div>
    </header>
  );
}
