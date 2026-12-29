'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { api, API_BASE_URL } from '@/lib/api';
import { Property } from '@/types';
import { formatPrice, formatRatePerUnit } from '@/lib/utils';
import { WhatsAppShareButton } from '@/components/property/WhatsAppShareButton';
import {
  PlusCircle,
  Building,
  MapPin,
  Eye,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  Lock,
  Globe,
  Share2,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  X,
  Pencil,
  ImagePlus,
  Search,
} from 'lucide-react';

function resolveMediaUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
  return url;
}

export default function AgentPropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Share Token Modal State
  const [shareModalProperty, setShareModalProperty] = useState<Property | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expiresInDays, setExpiresInDays] = useState(30);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const url =
        statusFilter === 'all'
          ? '/api/v1/agent/properties'
          : `/api/v1/agent/properties?status=${statusFilter}`;
      const res = await api.get(url);
      setProperties(res.data.data || []);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this listing?')) return;
    setDeleteLoading(id);
    setActionError(null);
    try {
      await api.delete(`/api/v1/agent/properties/${id}`);
      fetchProperties();
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Delete failed';
      setActionError(msg);
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleToggleVisibility = async (property: Property) => {
    const nextVisibility = property.visibility === 'private' ? 'public' : 'private';
    setActionError(null);
    try {
      await api.patch(`/api/v1/agent/properties/${property._id}/visibility`, {
        visibility: nextVisibility,
      });
      fetchProperties();
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to update visibility';
      setActionError(msg);
    }
  };

  const handleGenerateShareToken = async (propertyId: string) => {
    setShareLoading(true);
    setActionError(null);
    try {
      const res = await api.post(`/api/v1/agent/properties/${propertyId}/share-token`, {
        expiresInDays,
      });
      const updated = res.data.data;
      if (shareModalProperty) {
        setShareModalProperty({
          ...shareModalProperty,
          shareToken: updated.shareToken,
          shareTokenExpiresAt: updated.expiresAt,
          isShareTokenActive: true,
        });
      }
      fetchProperties();
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to generate share link';
      setActionError(msg);
    } finally {
      setShareLoading(false);
    }
  };

  const handleRevokeShareToken = async (propertyId: string) => {
    if (!confirm('Revoke this private link?')) {
      return;
    }
    setShareLoading(true);
    setActionError(null);
    try {
      await api.delete(`/api/v1/agent/properties/${propertyId}/share-token`);
      if (shareModalProperty) {
        setShareModalProperty({
          ...shareModalProperty,
          shareToken: undefined,
          shareTokenExpiresAt: undefined,
          isShareTokenActive: false,
        });
      }
      fetchProperties();
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to revoke share link';
      setActionError(msg);
    } finally {
      setShareLoading(false);
    }
  };

  const getFullShareUrl = (token: string) => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/properties/private/${token}`;
    }
    return `/properties/private/${token}`;
  };

  const handleCopyLink = (token: string) => {
    const url = getFullShareUrl(token);
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      {/* Header */}
      {actionError && (
        <div className="mb-4 flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError(null)} className="ml-3 font-bold">
            ×
          </button>
        </div>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Property Listings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your active portfolio, generate private share links, and monitor reviews.
          </p>
        </div>

        <Link
          href="/agent/properties/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Property
        </Link>
      </div>

      {/* Filter Tabs & Search */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(['all', 'approved', 'pending', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or location..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Properties Table */}
      <div className="mt-6">
        {loading ? (
          <div className="flex h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <span className="text-sm text-slate-500">Loading your listings...</span>
          </div>
        ) : properties.length === 0 ? (
          <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-center dark:border-slate-800 dark:bg-slate-900">
            <Building className="h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              No listings found
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Get started by listing your first residential or commercial property.
            </p>
            <Link
              href="/agent/properties/new"
              className="mt-4 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              Create Listing
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3.5">Property</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Visibility</th>
                    <th className="px-4 py-3.5">Views</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {properties
                    .filter((p) => {
                      if (!search.trim()) return true;
                      const q = search.toLowerCase();
                      return (
                        p.title.toLowerCase().includes(q) ||
                        p.location?.city?.toLowerCase().includes(q) ||
                        p.location?.locality?.toLowerCase().includes(q)
                      );
                    })
                    .map((property) => {
                      const coverUrl = resolveMediaUrl(
                        property.images?.find((i) => i.isCover)?.url || property.images?.[0]?.url
                      );
                      const showImage = Boolean(coverUrl && !brokenImages[property._id]);
                      const viewHref =
                        property.visibility === 'private' && property.shareToken
                          ? `/properties/private/${property.shareToken}`
                          : `/properties/${property.slug}`;

                      return (
                        <tr
                          key={property._id}
                          className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                        >
                          {/* Thumbnail + Title + Location */}
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3.5">
                              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                                {showImage ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={coverUrl}
                                    alt={property.title}
                                    onError={() =>
                                      setBrokenImages((prev) => ({ ...prev, [property._id]: true }))
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                                    <Building className="h-5 w-5" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 max-w-[260px]">
                                <div className="flex items-center gap-2">
                                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                    {property.title}
                                  </p>
                                  <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    {property.listingType}
                                  </span>
                                </div>
                                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                  <MapPin className="h-3 w-3 shrink-0 text-indigo-500" />
                                  <span className="truncate">
                                    {[property.location?.locality, property.location?.city]
                                      .filter(Boolean)
                                      .join(', ')}
                                  </span>
                                </p>
                                {property.rejectionReason && (
                                  <p className="mt-1 truncate text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                    Feedback: {property.rejectionReason}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Price */}
                          <td className="whitespace-nowrap px-4 py-3.5 font-bold tabular-nums text-slate-900 dark:text-white">
                            <div>
                              {formatPrice(property.price)}
                              {property.listingType === 'rent' && (
                                <span className="text-[11px] font-normal text-slate-400"> / mo</span>
                              )}
                            </div>
                            {formatRatePerUnit(property.details) && (
                              <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                                {formatRatePerUnit(property.details)}
                              </div>
                            )}
                          </td>

                          {/* Status */}
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                                property.status === 'approved'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                                  : property.status === 'rejected'
                                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                                  : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                              }`}
                            >
                              {property.status === 'approved' && <CheckCircle className="h-3 w-3" />}
                              {property.status === 'rejected' && <XCircle className="h-3 w-3" />}
                              {property.status === 'pending' && <Clock className="h-3 w-3" />}
                              {property.status}
                            </span>
                          </td>

                          {/* Visibility + Share Link */}
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleVisibility(property)}
                                title="Click to toggle Public / Private"
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                  property.visibility === 'private'
                                    ? 'bg-purple-50 text-purple-700 hover:bg-purple-100 dark:bg-purple-500/15 dark:text-purple-300'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                              >
                                {property.visibility === 'private' ? (
                                  <>
                                    <Lock className="h-3 w-3" /> Private
                                  </>
                                ) : (
                                  <>
                                    <Globe className="h-3 w-3" /> Public
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => setShareModalProperty(property)}
                                title="Generate and copy share link"
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2 py-1 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                              >
                                <Share2 className="h-3 w-3" />
                                Share
                              </button>
                              <WhatsAppShareButton
                                property={property}
                                variant="compact"
                                brandName="RV Group Ltd"
                              />
                            </div>
                          </td>

                          {/* Views */}
                          <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Eye className="h-3.5 w-3.5" />
                              {property.views}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                href={`/agent/properties/${property._id}/edit`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                              >
                                <Pencil className="h-3 w-3" />
                                Edit
                              </Link>
                              <Link
                                href={`/agent/properties/${property._id}/edit?step=3`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                              >
                                <ImagePlus className="h-3 w-3" />
                                Photos
                              </Link>
                              <Link
                                href={viewHref}
                                target="_blank"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-indigo-600 transition hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-400"
                                title="Open listing"
                              >
                                <ExternalLink className="h-3 w-3" />
                                View
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDelete(property._id)}
                                disabled={deleteLoading === property._id}
                                className="inline-flex items-center justify-center rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-500/10"
                                title="Delete property"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Share Link Modal */}
      {shareModalProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <Share2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Client Shareable Link
                  </h3>
                  <p className="text-xs text-slate-500">
                    Generate an unlisted token link for direct client viewing
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShareModalProperty(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
                <div className="text-xs font-medium text-slate-500">Property</div>
                <div className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                  {shareModalProperty.title}
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {formatPrice(shareModalProperty.price)}
                  </span>
                  <span className="text-slate-400">&bull;</span>
                  <span className="text-slate-500">
                    {shareModalProperty.visibility === 'private' ? '🔒 Off-Market Listing' : '🌐 Public Listing'}
                  </span>
                </div>
              </div>

              {shareModalProperty.shareToken && shareModalProperty.isShareTokenActive ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Active Share URL
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={getFullShareUrl(shareModalProperty.shareToken)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs text-slate-700 select-all outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                      <button
                        onClick={() => handleCopyLink(shareModalProperty.shareToken!)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Status: <strong className="text-emerald-600 dark:text-emerald-400">Active</strong>
                    </span>
                    {shareModalProperty.shareTokenExpiresAt && (
                      <span>
                        Expires: {new Date(shareModalProperty.shareTokenExpiresAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                      href={`/properties/private/${shareModalProperty.shareToken}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Preview Client View
                    </Link>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleGenerateShareToken(shareModalProperty._id)}
                        disabled={shareLoading}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${shareLoading ? 'animate-spin' : ''}`} />
                        Regenerate
                      </button>

                      <button
                        onClick={() => handleRevokeShareToken(shareModalProperty._id)}
                        disabled={shareLoading}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Revoke
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-center">
                  <div className="rounded-2xl border border-dashed border-slate-200 p-6 dark:border-slate-800">
                    <Lock className="mx-auto h-8 w-8 text-slate-400" />
                    <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                      No active share token
                    </h4>
                    <p className="mt-1 text-xs text-slate-500">
                      Generate an exclusive unlisted URL to allow clients or investors to inspect this property without creating an account.
                    </p>

                    <div className="mt-4 flex items-center justify-center gap-2 text-xs">
                      <span className="text-slate-500">Validity:</span>
                      <select
                        value={expiresInDays}
                        onChange={(e) => setExpiresInDays(Number(e.target.value))}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value={7}>7 Days</option>
                        <option value={14}>14 Days</option>
                        <option value={30}>30 Days</option>
                        <option value={90}>90 Days</option>
                        <option value={365}>1 Year</option>
                      </select>
                    </div>

                    <button
                      onClick={() => handleGenerateShareToken(shareModalProperty._id)}
                      disabled={shareLoading}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {shareLoading ? 'Generating...' : 'Generate Secure Share Link'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
