'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import {
  Building2,
  MessageSquare,
  UserCircle,
  Calculator,
  FileText,
  PlusCircle,
  LogOut,
  ShieldCheck,
  Clock,
  AlertCircle,
} from 'lucide-react';

export function AgentSidebar() {
  const pathname = usePathname();
  const { user, agentProfile, logout } = useAuth();
  const [newLeadsCount, setNewLeadsCount] = useState(0);

  useEffect(() => {
    if (!user || (user.role !== 'agent' && user.role !== 'admin')) return;
    let active = true;
    api
      .get('/api/v1/agent/inquiries?status=new&limit=1')
      .then((res) => {
        if (active) {
          setNewLeadsCount(res.data?.meta?.total || 0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, pathname]);

  const canAccessJantri = user?.role === 'admin' || Boolean(agentProfile?.jantriEnabled);

  const navItems = [
    {
      label: 'Properties',
      href: '/agent/properties',
      icon: Building2,
      active: pathname.startsWith('/agent/properties'),
      badge: null as number | null,
    },
    {
      label: 'Leads & Inquiries',
      href: '/agent/inquiries',
      icon: MessageSquare,
      active: pathname.startsWith('/agent/inquiries'),
      badge: newLeadsCount > 0 ? newLeadsCount : null,
    },
    ...(canAccessJantri
      ? [
          {
            label: 'Jantri Finder',
            href: '/agent/jantri',
            icon: Calculator,
            active: pathname.startsWith('/agent/jantri'),
            badge: null as number | null,
          },
          {
            label: 'Bill Generator',
            href: '/agent/bill',
            icon: FileText,
            active: pathname.startsWith('/agent/bill'),
            badge: null as number | null,
          },
        ]
      : []),
    {
      label: 'Account Details',
      href: '/agent/account',
      icon: UserCircle,
      active: pathname.startsWith('/agent/account'),
      badge: null as number | null,
    },
  ];

  const status = agentProfile?.verificationStatus;

  return (
    <>
      {/* Mobile Horizontal Nav */}
      <div className="mb-4 flex items-center gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm lg:hidden dark:border-slate-800 dark:bg-slate-900">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                item.active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
              {item.badge !== null && (
                <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {/* Agent Summary */}
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-zinc-950">
                {user?.name?.slice(0, 2).toUpperCase() || 'AG'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {user?.name || 'Agent'}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {agentProfile?.agencyName || user?.email}
                </p>
              </div>
            </div>

            {status && (
              <div className="mt-3">
                {status === 'approved' ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified Agent
                  </span>
                ) : status === 'pending' ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                    <Clock className="h-3.5 w-3.5" />
                    Approval Pending
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-400">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {status === 'rejected' ? 'Verification Rejected' : 'Suspended'}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    item.active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge !== null && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.active
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Quick Actions */}
          <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <Link
              href="/agent/properties/new"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-black dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Add New Property</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
