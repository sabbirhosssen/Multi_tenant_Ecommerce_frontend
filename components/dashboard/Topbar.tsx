'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, ChevronDown, ChevronRight, Menu, UserRound } from 'lucide-react';
import { UserProfile } from '@/lib/api';

const labels: Record<string, string> = {
  dashboard: 'Overview',
  store: 'My Store',
  products: 'Products',
  categories: 'Categories',
  orders: 'Orders',
  customers: 'Customers',
  inventory: 'Inventory',
  analytics: 'Analytics',
  settings: 'Store Settings',
  profile: 'My Profile',
  new: 'New Product',
  edit: 'Edit Product',
};

interface TopbarProps {
  user: UserProfile | null;
  onMenuClick: () => void;
  onLogout: () => void;
}

export default function Topbar({ user, onMenuClick, onLogout }: TopbarProps) {
  const pathname = usePathname();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const crumbs = pathname
    .split('/')
    .filter(Boolean)
    .map((segment, index, allSegments) => {
      const href = `/${allSegments.slice(0, index + 1).join('/')}`;
      const label =
        labels[segment] ||
        (segment.match(/^\d+$/) ? 'Product details' : segment.replaceAll('-', ' '));

      return { href, label, current: index === allSegments.length - 1 };
    });

  const initials =
    user?.fullName
      ?.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((name) => name[0]?.toUpperCase())
      .join('') || 'BO';

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu size={19} />
        </button>
        <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-sm sm:flex">
          {crumbs.map((crumb, index) => (
            <span key={crumb.href} className="flex items-center gap-2">
              {index > 0 && <ChevronRight size={14} className="text-slate-300" />}
              {crumb.current ? (
                <span className="truncate font-semibold capitalize text-slate-900">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="truncate capitalize text-slate-500 transition-colors hover:text-slate-900"
                >
                  {crumb.label}
                </Link>
              )}
            </span>
          ))}
        </nav>
        <span className="truncate text-sm font-semibold text-slate-900 sm:hidden">
          {crumbs.at(-1)?.label || 'Dashboard'}
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => {
              setNotificationsOpen((open) => !open);
              setProfileOpen(false);
            }}
            className="relative rounded-xl p-2.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <Bell size={19} />
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
              <p className="font-semibold text-slate-900">Notifications</p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Notifications are not available from the current backend.
              </p>
            </div>
          )}
        </div>

        <div className="relative border-l border-slate-200 pl-3 sm:pl-4">
          <button
            type="button"
            aria-expanded={profileOpen}
            onClick={() => {
              setProfileOpen((open) => !open);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl p-1.5 text-left hover:bg-slate-50"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
              {initials}
            </span>
            <span className="hidden max-w-36 sm:block">
              <span className="block truncate text-sm font-semibold text-slate-900">
                {user?.fullName || 'Business owner'}
              </span>
              <span className="mt-0.5 block truncate text-xs text-slate-500">
                {user?.email || 'Account'}
              </span>
            </span>
            <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-slate-900">{user?.fullName}</p>
                <p className="mt-1 truncate text-xs text-slate-500">{user?.email}</p>
              </div>
              <Link
                href="/dashboard/profile"
                onClick={() => setProfileOpen(false)}
                className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
              >
                <UserRound size={16} />
                My profile
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
              >
                <span className="text-base leading-none">↪</span>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
