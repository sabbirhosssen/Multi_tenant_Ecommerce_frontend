'use client';

import axios from 'axios';
import { FormEvent, useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  businessAPI,
  Business,
  BusinessRequest,
  getMediaIdFromUrl,
  mediaAPI,
  UploadProgressHandler,
} from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import EmptyState from '@/components/dashboard/EmptyState';
import CourierIntegrationsPlaceholder from '@/components/dashboard/CourierIntegrationsPlaceholder';
import StoreBanner from '@/components/images/StoreBanner';
import StoreLogo from '@/components/images/StoreLogo';

const fieldClassName =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10';

interface BusinessForm {
  name: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  logoUrl: string;
}

const emptyForm: BusinessForm = {
  name: '',
  description: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
  logoUrl: '',
};

function toForm(business: Business): BusinessForm {
  return {
    name: business.name,
    description: business.description ?? '',
    email: business.email ?? '',
    phone: business.phone ?? '',
    address: business.address ?? '',
    city: business.city ?? '',
    country: business.country ?? '',
    logoUrl: business.logoUrl ?? '',
  };
}

function toRequest(form: BusinessForm): BusinessRequest {
  return {
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    email: form.email.trim() || undefined,
    phone: form.phone.trim() || undefined,
    address: form.address.trim() || undefined,
    city: form.city.trim() || undefined,
    country: form.country.trim() || undefined,
    logoUrl: form.logoUrl.trim() || undefined,
  };
}

export default function StoreSettingsPage() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasBusinessProfile, setHasBusinessProfile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    businessAPI
      .get()
      .then((business) => {
        if (active) {
          setForm(toForm(business));
          setBannerUrl(business.bannerUrl);
          setHasBusinessProfile(true);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setForm(emptyForm);
          setHasBusinessProfile(false);
        } else {
          const message = getApiErrorMessage(error, 'Could not load business settings.');
          setLoadError(message);
          toast.error(message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error('Business name is required.');
      return;
    }

    setSaving(true);
    try {
      const request = toRequest(form);
      const saved = hasBusinessProfile
        ? await businessAPI.update(request)
        : await businessAPI.create(request);
      setForm(toForm(saved));
      setBannerUrl(saved.bannerUrl);
      setHasBusinessProfile(true);
      toast.success('Business profile saved.');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not save business settings.'));
    } finally {
      setSaving(false);
    }
  };

  const uploadBusinessImage = async (
    kind: 'logo' | 'banner',
    file: File,
    onProgress: UploadProgressHandler,
  ) => {
    const saved = await businessAPI.uploadImage(kind, file, onProgress);
    if (kind === 'logo') {
      setForm((current) => ({ ...current, logoUrl: saved.url }));
    } else {
      setBannerUrl(saved.url);
    }
    return saved.url;
  };

  const removeBusinessImage = async (kind: 'logo' | 'banner') => {
    const imageUrl = kind === 'logo' ? form.logoUrl : bannerUrl;
    const mediaId = getMediaIdFromUrl(imageUrl);

    if (mediaId) {
      await mediaAPI.delete(mediaId);
      if (kind === 'logo') {
        setForm((current) => ({ ...current, logoUrl: '' }));
      } else {
        setBannerUrl(null);
      }
      return;
    } else if (kind === 'logo') {
      const saved = await businessAPI.update({ ...toRequest(form), logoUrl: '' });
      setForm(toForm(saved));
      setBannerUrl(saved.bannerUrl);
    } else {
      throw new Error('This banner is not a backend-managed media image.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div>
        <p className="text-sm font-medium text-emerald-700">Business workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Store Settings
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Manage business contact details supported by the current API.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
        </div>
      ) : loadError ? (
        <EmptyState title="Settings unavailable" description={loadError} />
      ) : (
        <>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            These fields update the business profile for the already-resolved tenant. Store
            provisioning, subdomain changes, themes, currency, shipping, and publishing are not
            supported by the backend APIs. Store logo and banner images are saved separately using
            the tenant-scoped media endpoints.
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-slate-950">Create account for this store</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Open the tenant account registration page. Account roles are assigned by the
                backend; this does not create or publish a new tenant.
              </p>
            </div>
            <Link
              href="/register"
              className="shrink-0 inline-flex items-center justify-center rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Create account
            </Link>
          </div>
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-7"
          >
            <div className="grid gap-5 md:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">
                Business name <span className="text-rose-500">*</span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={255}
                  required
                  className={fieldClassName}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Business email
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className={fieldClassName}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Phone
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className={fieldClassName}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Logo URL
                <input
                  type="url"
                  name="logoUrl"
                  value={form.logoUrl}
                  onChange={handleChange}
                  className={fieldClassName}
                />
              </label>
              <label className="text-sm font-medium text-slate-700 md:col-span-2">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  className={fieldClassName}
                />
              </label>
              <label className="text-sm font-medium text-slate-700 md:col-span-2">
                Address
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  className={fieldClassName}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                City
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className={fieldClassName}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Country
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  className={fieldClassName}
                />
              </label>
            </div>
            <div className="border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={16} />
                {saving
                  ? 'Saving…'
                  : hasBusinessProfile
                    ? 'Save business profile'
                    : 'Create business profile'}
              </button>
            </div>
          </form>
          {hasBusinessProfile ? (
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Store branding</h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Uploads support JPEG, PNG, or WebP images up to the backend&apos;s default 5 MiB
                  limit. The backend verifies content and ownership before updating the storefront.
                </p>
              </div>
              <StoreLogo
                imageUrl={form.logoUrl}
                disabled={saving}
                onUpload={(file, onProgress) => uploadBusinessImage('logo', file, onProgress)}
                onRemove={() => removeBusinessImage('logo')}
              />
              <StoreBanner
                imageUrl={bannerUrl}
                disabled={saving}
                onUpload={(file, onProgress) => uploadBusinessImage('banner', file, onProgress)}
                onRemove={() => removeBusinessImage('banner')}
              />
            </section>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm leading-6 text-slate-600">
              Create the business profile before managing its logo and banner.
            </div>
          )}
          <CourierIntegrationsPlaceholder />
        </>
      )}
    </div>
  );
}
