'use client';

import axios from 'axios';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Business,
  businessAPI,
  getTenantFromHost,
  isPlatformHost,
  Tenant,
  tenantAPI,
} from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useCart } from '@/lib/store';

type StorefrontStatus = 'loading' | 'platform' | 'ready' | 'unavailable' | 'error';

interface StorefrontState {
  status: StorefrontStatus;
  subdomain: string | null;
  tenant: Tenant | null;
  business: Business | null;
  error: string | null;
  businessError: string | null;
  retry: () => void;
}

const StorefrontContext = createContext<StorefrontState>({
  status: 'loading',
  subdomain: null,
  tenant: null,
  business: null,
  error: null,
  businessError: null,
  retry: () => undefined,
});

export function useStorefront() {
  return useContext(StorefrontContext);
}

export default function StorefrontProvider({
  children,
  enabled,
}: {
  children: React.ReactNode;
  enabled: boolean;
}) {
  const [status, setStatus] = useState<StorefrontStatus>('loading');
  const [subdomain, setSubdomain] = useState<string | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [businessError, setBusinessError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const retry = useCallback(() => setRetryCount((count) => count + 1), []);

  useEffect(() => {
    if (!enabled) return;

    const hostSubdomain = getTenantFromHost();
    let active = true;

    const loadStorefront = async () => {
      await Promise.resolve();
      if (!active) return;
      setSubdomain(hostSubdomain);
      setTenant(null);
      setBusiness(null);
      setError(null);
      setBusinessError(null);
      setStatus('loading');

      if (!hostSubdomain) {
        setStatus(isPlatformHost() ? 'platform' : 'unavailable');
        return;
      }

      try {
        const resolvedTenant = await tenantAPI.getCurrent();
        if (!active) return;
        if (resolvedTenant.subdomain.toLowerCase() !== hostSubdomain) {
          setStatus('unavailable');
          setError('The tenant returned by the API does not match this hostname.');
          return;
        }
        if (!resolvedTenant.isActive) {
          setStatus('unavailable');
          setError('This tenant is currently inactive.');
          return;
        }

        const [businessResult] = await Promise.all([
          businessAPI.get().then(
            (value) => ({ value, error: null }),
            (requestError: unknown) => {
              if (axios.isAxiosError(requestError) && requestError.response?.status === 404) {
                return { value: null, error: null };
              }
              return {
                value: null,
                error: getApiErrorMessage(requestError, 'Store profile details could not load.'),
              };
            },
          ),
          useCart.persist.rehydrate(),
        ]);

        if (!active) return;
        useCart.getState().setTenantId(resolvedTenant.id);
        setTenant(resolvedTenant);
        setBusiness(businessResult.value);
        setBusinessError(businessResult.error);
        setStatus('ready');
      } catch (requestError) {
        if (!active) return;
        const statusCode = axios.isAxiosError(requestError)
          ? requestError.response?.status
          : undefined;
        setStatus(statusCode === 400 || statusCode === 404 ? 'unavailable' : 'error');
        setError(
          getApiErrorMessage(requestError, 'The store could not be loaded. Please try again.'),
        );
      }
    };

    void loadStorefront();
    return () => {
      active = false;
    };
  }, [enabled, retryCount]);

  const value = useMemo(
    () => ({
      status,
      subdomain,
      tenant,
      business,
      error,
      businessError,
      retry,
    }),
    [status, subdomain, tenant, business, error, businessError, retry],
  );

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}
