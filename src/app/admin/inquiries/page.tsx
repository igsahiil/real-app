'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { AdminPageHeader } from '@/components/admin/ui/AdminPageHeader';
import { AdminDataTable } from '@/components/admin/ui/AdminDataTable';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import {
  MessageSquare,
  Phone,
  Mail,
  Clock,
  RefreshCw,
  Building2,
  User as UserIcon,
} from 'lucide-react';

interface AdminInquiryRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  preferredTime?: string;
  status: 'new' | 'contacted' | 'closed';
  notes?: string;
  propertyId?: {
    _id: string;
    title: string;
    slug: string;
    location?: { city?: string; locality?: string };
  };
  agentId?: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
  };
  createdAt: string;
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<AdminInquiryRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const url =
        statusFilter === 'all'
          ? '/api/v1/admin/inquiries'
          : `/api/v1/admin/inquiries?status=${statusFilter}`;
      const res = await api.get(url);
      setInquiries(res.data.data || []);
    } catch {
      setInquiries([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleStatusChange = async (id: string, nextStatus: 'new' | 'contacted' | 'closed') => {
    setUpdatingId(id);
    try {
      await api.patch(`/api/v1/admin/inquiries/${id}/status`, { status: nextStatus });
      setInquiries((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status: nextStatus } : item))
      );
    } catch {
      alert('Failed to update lead status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = inquiries.filter((inq) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      inq.name?.toLowerCase().includes(q) ||
      inq.phone?.toLowerCase().includes(q) ||
      inq.email?.toLowerCase().includes(q) ||
      inq.propertyId?.title?.toLowerCase().includes(q) ||
      inq.agentId?.name?.toLowerCase().includes(q) ||
      inq.message?.toLowerCase().includes(q)
    );
  });

  const newCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Leads & Inquiries"
        subtitle="See every buyer inquiry across all agents and properties."
        icon={MessageSquare}
        actions={
          <button
            onClick={fetchInquiries}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        }
      />

      <AdminDataTable
        search={{
          value: search,
          onChange: setSearch,
          placeholder: 'Search by buyer, phone, property, or agent...',
        }}
        tabs={{
          items: [
            { id: 'all', label: 'All Leads' },
            { id: 'new', label: 'New', count: newCount },
            { id: 'contacted', label: 'Contacted' },
            { id: 'closed', label: 'Closed' },
          ],
          activeId: statusFilter,
          onChange: setStatusFilter,
        }}
        loading={loading}
        empty={
          filtered.length === 0
            ? {
                icon: MessageSquare,
                title: 'No leads found',
                description: 'Buyer inquiries submitted on any property will appear here.',
              }
            : undefined
        }
      >
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200/80 bg-slate-50/50 uppercase tracking-wider text-slate-500 dark:border-slate-700/60 dark:bg-[#0E1626]/40 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Buyer / Client</th>
              <th className="px-5 py-3.5 font-semibold">Property</th>
              <th className="px-5 py-3.5 font-semibold">Agent</th>
              <th className="px-5 py-3.5 font-semibold">Message</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/40">
            {filtered.map((inq) => (
              <tr key={inq._id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="px-5 py-4 align-top">
                  <p className="font-bold text-slate-900 dark:text-white">{inq.name}</p>
                  <div className="mt-1 space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <p className="flex items-center gap-1">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {inq.phone}
                    </p>
                    <p className="flex items-center gap-1">
                      <Mail className="h-3 w-3 text-slate-400" />
                      {inq.email}
                    </p>
                    {inq.preferredTime && (
                      <p className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {inq.preferredTime}
                      </p>
                    )}
                  </div>
                </td>

                <td className="px-5 py-4 align-top">
                  <div className="flex items-start gap-1.5">
                    <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {inq.propertyId?.title || 'Deleted Property'}
                      </p>
                      {inq.propertyId?.location && (
                        <p className="text-[11px] text-slate-400">
                          {[inq.propertyId.location.locality, inq.propertyId.location.city]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 align-top">
                  <div className="flex items-start gap-1.5">
                    <UserIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {inq.agentId?.name || 'Agent'}
                      </p>
                      {inq.agentId?.phone && (
                        <p className="text-[11px] text-slate-400">{inq.agentId.phone}</p>
                      )}
                      {inq.agentId?.email && (
                        <p className="text-[11px] text-slate-400">{inq.agentId.email}</p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="max-w-[260px] px-5 py-4 align-top">
                  <p className="line-clamp-3 text-slate-600 dark:text-slate-300">{inq.message}</p>
                </td>

                <td className="px-5 py-4 align-top">
                  <div className="flex flex-col gap-1.5">
                    <StatusBadge
                      status={inq.status}
                      tone={
                        inq.status === 'new'
                          ? 'amber'
                          : inq.status === 'contacted'
                          ? 'indigo'
                          : 'emerald'
                      }
                    />
                    <select
                      disabled={updatingId === inq._id}
                      value={inq.status}
                      onChange={(e) =>
                        handleStatusChange(
                          inq._id,
                          e.target.value as 'new' | 'contacted' | 'closed'
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-top text-slate-500 dark:text-slate-400">
                  {new Date(inq.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminDataTable>
    </div>
  );
}
