'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Property } from '@/types';
import { PropertyListingCard } from '@/components/property/PropertyListingCard';
import { Building, ArrowRight, Loader2 } from 'lucide-react';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Properties' },
  { id: 'residential', label: 'Residential' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'plot_land', label: 'Plots & Land' },
] as const;

const FEATURE_TABS = [
  { id: 'all', label: 'All' },
  { id: 'featured', label: 'Featured Projects' },
  { id: 'newest', label: 'Newly Added' },
] as const;

export function HomePropertiesSection() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [featureTab, setFeatureTab] = useState<'all' | 'featured' | 'newest'>('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchProperties = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const params = new URLSearchParams();
        params.set('page', String(targetPage));
        params.set('limit', '12');
        params.set('sort', 'newest');
        if (category !== 'all') params.set('category', category);
        if (featureTab === 'featured') params.set('isFeatured', 'true');

        const res = await api.get<{
          data: Property[];
          meta: { total: number; page: number; totalPages: number };
        }>(`/api/v1/properties?${params.toString()}`);

        const incoming = res.data?.data || [];
        setProperties((prev) => (append ? [...prev, ...incoming] : incoming));
        setTotal(res.data?.meta?.total || 0);
        setTotalPages(res.data?.meta?.totalPages || 1);
        setPage(targetPage);
      } catch {
        if (!append) setProperties([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [category, featureTab]
  );

  useEffect(() => {
    fetchProperties(1, false);
  }, [fetchProperties]);

  return (
    <section className="border-y border-slate-200/80 bg-slate-100/80 py-14 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Header matching Image 3 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1A7A3A] dark:text-emerald-400">
            Handpicked &amp; Verified
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white md:text-3xl">
            Featured Projects &amp; Newly Added
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore {total > 0 ? `${total} ` : ''}verified listings across residential, commercial, and land
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {FEATURE_TABS.map((tab) => {
              const active = featureTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeatureTab(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#0B192C] text-white shadow-sm dark:bg-white dark:text-zinc-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Link
            href="/properties"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1A7A3A] transition hover:underline dark:text-emerald-400"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#1A7A3A] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="mt-6 flex h-56 items-center justify-center rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            <span>Loading properties...</span>
          </div>
        </div>
      ) : properties.length === 0 ? (
        <div className="mt-6 flex h-56 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white text-center dark:border-slate-800 dark:bg-slate-900">
          <Building className="h-9 w-9 text-slate-400" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            No properties found in this filter
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Try another category or be the first to post a property here.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((prop) => (
              <PropertyListingCard key={prop._id} property={prop} />
            ))}
          </div>

          {page < totalPages && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => fetchProperties(page + 1, true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading more...</span>
                  </>
                ) : (
                  <span>Load More Properties</span>
                )}
              </button>
            </div>
          )}
        </>
      )}
      </div>
    </section>
  );
}
