'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/store';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, clearAuth } = useAuth();
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);

  const logout = () => {
    clearAuth();
    router.replace('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 [font-family:var(--font-inter)]">
      <Sidebar
        open={mobileNavigationOpen}
        onClose={() => setMobileNavigationOpen(false)}
        onLogout={logout}
      />
      <div className="min-h-screen lg:pl-72">
        <Topbar user={user} onMenuClick={() => setMobileNavigationOpen(true)} onLogout={logout} />
        <div className="mx-auto w-full max-w-[1600px] px-4 py-6 md:px-8 md:py-8">{children}</div>
      </div>
    </div>
  );
}
