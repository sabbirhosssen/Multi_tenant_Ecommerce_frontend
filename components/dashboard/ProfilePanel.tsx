'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { profileAPI, UserProfile } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/api-errors';
import { useAuth } from '@/lib/store';

const fieldClassName =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10';

export default function ProfilePanel() {
  const { token, user: authUser, hasHydrated, setAuth } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    let cancelled = false;
    if (!hasHydrated || !token) return;

    const loadProfile = async () => {
      try {
        const account = await profileAPI.get();
        if (!cancelled) {
          setProfile(account);
          setForm({ fullName: account.fullName, phone: account.phone || '' });
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(getApiErrorMessage(error, 'Unable to load your profile.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [hasHydrated, token]);

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const updatedProfile = await profileAPI.update(form);
      setProfile(updatedProfile);
      if (token) setAuth(token, updatedProfile);
      toast.success('Profile updated.');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to update your profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setChangingPassword(true);
    try {
      await profileAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed.');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to change your password.'));
    } finally {
      setChangingPassword(false);
    }
  };

  if (!hasHydrated || (token && loading)) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Sign in required</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in to view and edit your profile.</p>
        <Link
          href="/login?next=/dashboard/profile"
          className="mt-5 inline-flex rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const account = profile || authUser;

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-emerald-700">Account</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">My Profile</h1>
        <p className="mt-2 text-sm text-slate-500">Manage the profile linked to your account.</p>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-lg font-semibold text-slate-900">Business owner information</h2>
        {account && (
          <dl className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Account ID
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-900">{account.id}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</dt>
              <dd className="mt-1.5 break-all text-sm font-medium text-slate-900">
                {account.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Role</dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-900">{account.role}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Email verification
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-900">
                {account.emailVerified ? 'Verified' : 'Not verified'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Member since
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-900">
                {new Date(account.createdAt).toLocaleDateString()}
              </dd>
            </div>
          </dl>
        )}

        <form onSubmit={handleProfileSubmit} className="mt-6 space-y-5">
          <label className="block text-sm font-medium text-slate-700">
            Full name
            <input
              required
              maxLength={255}
              value={form.fullName}
              onChange={(event) => setForm({ ...form, fullName: event.target.value })}
              className={fieldClassName}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Phone
            <input
              maxLength={20}
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              className={fieldClassName}
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
        <p className="mt-1 text-sm text-slate-500">Use your current password to set a new one.</p>
        <form onSubmit={handlePasswordSubmit} className="mt-5 grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700 md:col-span-2">
            Current password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={passwordForm.currentPassword}
              onChange={(event) =>
                setPasswordForm({ ...passwordForm, currentPassword: event.target.value })
              }
              className={fieldClassName}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            New password
            <input
              required
              type="password"
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              value={passwordForm.newPassword}
              onChange={(event) =>
                setPasswordForm({ ...passwordForm, newPassword: event.target.value })
              }
              className={fieldClassName}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Confirm new password
            <input
              required
              type="password"
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              value={passwordForm.confirmPassword}
              onChange={(event) =>
                setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })
              }
              className={fieldClassName}
            />
          </label>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={changingPassword}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {changingPassword ? 'Changing password…' : 'Change password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
