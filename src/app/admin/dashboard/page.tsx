'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { AdminPageHeader } from '@/components/admin/ui/AdminPageHeader';
import { AdminStatCard } from '@/components/admin/ui/AdminStatCard';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import {
  LayoutDashboard,
  Users,
  Building2,
  ShieldCheck,
  MessageSquare,
  RefreshCw,
  ArrowRight,
  CheckCircle,
  SlidersHorizontal,
} from 'lucide-react';

interface DashboardStats {
  metrics: {
    totalUsers: number;
    totalAgents: number;
    pendingAgents: number;
    totalProperties: number;
    approvedProperties: number;
    pendingProperties: number;
    totalInquiries: number;
  };
  recentProperties: Array<{
    _id: string;
    title: string;
    price: number;
    status: string;
    category?: string;
    listingType?: string;
    location: { city: string; locality: string };
    createdAt: string;
  }>;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/v1/admin/stats');
      setStats(res.data.data);
    } catch (err: unknown) {
      setStats(null);
      const errorObj = err as { status?: number; code?: string };
      if (
        errorObj?.status === 403 ||
        errorObj?.code === 'FORBIDDEN' ||
        errorObj?.status === 401 ||
        errorObj?.code === 'UNAUTHORIZED'
      ) {
        router.replace('/admin/login?error=forbidden');
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const pendingProperties = stats?.metrics.pendingProperties ?? 0;
  const pendingAgents = stats?.metrics.pendingAgents ?? 0;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <AdminPageHeader
        title="Admin Dashboard"
        subtitle="See pending approvals, active properties, and user activity at a glance."
        icon={LayoutDashboard}
        actions={
          <button
            onClick={fetchStats}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard
          title="Users"
          value={stats?.metrics.totalUsers ?? '...'}
          subtitle="Registered buyers and sellers"
          icon={Users}
          tone="indigo"
          badge={{ text: 'All Accounts', tone: 'indigo' }}
        />
        <AdminStatCard
          title="Agents"
          value={stats?.metrics.totalAgents ?? '...'}
          subtitle={`${pendingAgents} waiting for approval`}
          icon={ShieldCheck}
          tone={pendingAgents > 0 ? 'amber' : 'emerald'}
          badge={
            pendingAgents > 0
              ? { text: `${pendingAgents} Needs Approval`, tone: 'amber' }
              : { text: 'All Approved', tone: 'emerald' }
          }
        />
        <AdminStatCard
          title="Properties"
          value={stats?.metrics.totalProperties ?? '...'}
          subtitle={`${stats?.metrics.approvedProperties ?? 0} live on website`}
          icon={Building2}
          tone={pendingProperties > 0 ? 'amber' : 'emerald'}
          badge={
            pendingProperties > 0
              ? { text: `${pendingProperties} Needs Review`, tone: 'amber' }
              : { text: 'All Reviewed', tone: 'emerald' }
          }
        />
        <AdminStatCard
          title="Inquiries"
          value={stats?.metrics.totalInquiries ?? '...'}
          subtitle="Messages from buyers"
          icon={MessageSquare}
          tone="emerald"
          badge={{ text: 'Active', tone: 'emerald' }}
        />
      </div>

      {/* 2-Column Layout: Recent Properties + To-Do Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left: Recent Properties */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700/60 dark:bg-[#1C2536]">
          <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-700/60">
            <div>
              <h3 className="text-[15px] font-semibold text-slate-800 dark:text-white">
                Recent Properties
              </h3>
              <p className="text-[12.5px] text-slate-400 dark:text-slate-500">
                Latest listings submitted by agents
              </p>
            </div>
            <Link
              href="/admin/properties"
              className="flex items-center gap-1 text-xs font-semibold text-amber-600 transition hover:text-amber-700 dark:text-amber-400"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <span className="text-xs text-slate-400">Loading properties...</span>
            </div>
          ) : !stats || stats.recentProperties.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center p-6 text-center">
              <CheckCircle className="h-8 w-8 text-emerald-500" />
              <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                No properties yet
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                New listings submitted by agents will show up here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 bg-slate-50/60 uppercase tracking-wider text-slate-500 dark:border-slate-700/60 dark:bg-[#0E1626]/40 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Property</th>
                    <th className="px-5 py-3 font-semibold">Location</th>
                    <th className="px-5 py-3 font-semibold">Price</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/40">
                  {stats.recentProperties.slice(0, 6).map((prop) => (
                    <tr key={prop._id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {prop.title}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                        {[prop.location?.locality, prop.location?.city].filter(Boolean).join(', ')}
                      </td>
                      <td className="px-5 py-3.5 font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatPrice(prop.price)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={prop.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href="/admin/properties"
                          className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-400"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: To-Do Checklist */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/60 dark:bg-[#1C2536]">
            <h3 className="text-[15px] font-semibold text-slate-800 dark:text-white">
              What Needs Your Attention
            </h3>
            <p className="mt-0.5 text-[12.5px] text-slate-400 dark:text-slate-500">
              Quick links to your daily admin tasks
            </p>

            <div className="mt-4 space-y-3">
              <Link
                href="/admin/properties?status=pending"
                className="group flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition hover:border-amber-300 hover:bg-amber-50/40 dark:border-slate-700/60 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Review Pending Properties
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {pendingProperties > 0
                        ? `${pendingProperties} waiting for approval`
                        : 'No properties waiting'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-amber-600" />
              </Link>

              <Link
                href="/admin/agents"
                className="group flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition hover:border-amber-300 hover:bg-amber-50/40 dark:border-slate-700/60 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Approve New Agents
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {pendingAgents > 0
                        ? `${pendingAgents} agent(s) waiting for ID check`
                        : 'All agents approved'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
              </Link>

              <Link
                href="/admin/inquiries"
                className="group flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-slate-700/60 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      View All Agent Leads
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {stats?.metrics.totalInquiries ?? 0} total inquiries across all agents
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
              </Link>

              <Link
                href="/admin/users"
                className="group flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700/60 dark:hover:bg-slate-800/40"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Manage Users
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      View accounts, block or unblock users
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/admin/master-data"
                className="group flex items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700/60 dark:hover:bg-slate-800/40"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      Cities &amp; Options
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Edit cities, areas, types, and amenities
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
