'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { PropertyFormWizard } from '@/components/property/PropertyFormWizard';
import { Building2, LogIn, UserPlus, ShieldCheck, Loader2 } from 'lucide-react';

export default function NewPropertyPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span>Checking your account...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
            Sign in or Register to Post
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Please sign in to your agent account or register first to post a property.
          </p>

          <div className="mt-7 space-y-3">
            <Link
              href="/login?redirect=/agent/properties/new"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-black dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>

            <Link
              href="/register-agent"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
            >
              <UserPlus className="h-4 w-4" />
              <span>Register as Agent</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (user.role === 'user') {
    return (
      <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            Agent Account Required
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            You are currently signed in as a buyer. Register as an agent to post properties.
          </p>
          <div className="mt-6">
            <Link
              href="/register-agent"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <UserPlus className="h-4 w-4" />
              <span>Register as Agent</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <PropertyFormWizard mode="create" />;
}
