'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { formatPrice, formatRatePerUnit } from '@/lib/utils';
import { Property } from '@/types';
import {
  Building,
  MapPin,
  Bed,
  Maximize,
  Sparkles,
  ArrowRight,
  Loader2,
} from 'lucide-react';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Properties' },
  { id: 'residential', label: 'Residential' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'plot_land', label: 'Plots & Land' },
] as const;

const LISTING_TABS = [
  { id: 'all', label: 'All' },
  { id: 'sale', label: 'Buy' },
  { id: 'rent', label: 'Rent' },
  { id: 'lease', label: 'Lease' },
] as const;

export function HomePropertiesSection() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [listingType, setListingType] = useState<string>('all');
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
        if (listingType !== 'all') params.set('listingType', listingType);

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
    [category, listingType]
  );

  useEffect(() => {
    fetchProperties(1, false);
  }, [fetchProperties]);

  return (
    <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            All Properties
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore {total > 0 ? `${total} ` : ''}verified listings across residential, commercial, and land
          </p>
        </div>

        <Link
          href="/properties"
          className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-900 transition hover:underline dark:text-white"
        >
          Open Full Catalog <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {LISTING_TABS.map((tab) => {
            const active = listingType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setListingType(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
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
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {properties.map((prop) => {
              const rateStr = formatRatePerUnit(prop.details);
              const totalArea =
                (prop.details?.totalArea as number | undefined) ||
                prop.features?.carpetArea ||
                prop.features?.superBuiltUpArea ||
                prop.features?.plotArea;
              const areaUnit =
                (prop.details?.areaUnit as string | undefined) ||
                prop.features?.areaUnit ||
                'sq ft';
              const bedrooms =
                (prop.details?.bedrooms as number | undefined) ||
                prop.features?.bedrooms;

              return (
                <Link
                  key={prop._id}
                  href={`/properties/${prop.slug}`}
                  className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800">
                    {prop.images?.[0]?.url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={prop.images[0].url}
                        alt={prop.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <Building className="h-8 w-8" />
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="rounded-full bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                        For {prop.listingType}
                      </span>
                      {prop.isFeatured && (
                        <span className="flex items-center gap-1 rounded-full bg-zinc-900/90 px-2.5 py-1 text-[10px] font-bold uppercase text-white backdrop-blur dark:bg-white/90 dark:text-zinc-950">
                          <Sparkles className="h-3 w-3" /> Featured
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {formatPrice(prop.price)}
                      </span>
                      {rateStr && (
                        <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                          {rateStr}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1 line-clamp-1 text-sm font-bold text-slate-800 dark:text-slate-100">
                      {prop.title}
                    </h3>

                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">
                        {prop.location?.locality}, {prop.location?.city}
                      </span>
                    </p>

                    <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500 dark:border-slate-800">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {prop.propertyType}
                      </span>
                      {bedrooms ? (
                        <span className="flex items-center gap-1">
                          <Bed className="h-3 w-3" /> {bedrooms} BHK
                        </span>
                      ) : null}
                      {totalArea ? (
                        <span className="flex items-center gap-1 truncate">
                          <Maximize className="h-3 w-3 shrink-0" /> {totalArea.toLocaleString()} {areaUnit}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              );
            })}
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
    </section>
  );
}
