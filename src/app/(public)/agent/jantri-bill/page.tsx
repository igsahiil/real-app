'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Loader2, Lock } from 'lucide-react';
import { JantriBillWorkspace } from '@/components/agent/jantri/JantriBillWorkspace';

export default function AgentJantriBillPage() {
  const { user, agentProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!user || (user.role !== 'agent' && user.role !== 'admin')) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          Vendor Access Required
        </h1>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Please sign in with an approved agent or vendor account to access the Gujarat Jantri Lookup &amp; Advocate Bill tool.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const canAccessJantri = user.role === 'admin' || Boolean(agentProfile?.jantriEnabled);

  if (!canAccessJantri) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          Jantri Access Not Enabled
        </h1>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          The Gujarat Jantri &amp; Advocate Bill suite is not enabled for your agent account yet. Please contact the administrator to enable access.
        </p>
        <Link
          href="/agent/properties"
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-900"
        >
          Back to Properties
        </Link>
      </div>
    );
  }

  return <JantriBillWorkspace />;
}
