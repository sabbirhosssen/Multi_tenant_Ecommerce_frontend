'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/store';

export default function AuthHydration() {
  const router = useRouter();

  useEffect(() => {
    void useAuth.persist.rehydrate();

    const handleUnauthorized = () => {
      useAuth.getState().clearAuth();
      const currentPath = `${window.location.pathname}${window.location.search}`;
      const nextPath = currentPath.startsWith('/login') ? '/dashboard' : currentPath;
      const next = encodeURIComponent(nextPath);
      router.replace(`/login?next=${next}`);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [router]);

  return null;
}
