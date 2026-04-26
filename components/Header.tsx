'use client';

import Link from 'next/link';
import { useCart } from '@/lib/store';
import { ShoppingCart } from 'lucide-react';

export default function Header() {
  const { getTotalItems } = useCart();
  const totalItems = getTotalItems();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">
            S
          </div>
          <span className="font-bold text-xl text-gray-900">Store</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-8">
          <Link href="/" className="text-gray-700 hover:text-amber-600 transition-colors font-medium">
            Shop
          </Link>
          <Link href="/dashboard" className="text-gray-700 hover:text-amber-600 transition-colors font-medium">
            Admin
          </Link>
        </nav>

        {/* Cart Icon */}
        <Link href="/cart" className="relative hover:opacity-80 transition-opacity">
          <ShoppingCart className="w-6 h-6 text-gray-700" />
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
