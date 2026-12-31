'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Property } from '@/types';
import { CatalogMapView } from '@/components/map/CatalogMapView';
import { fetchDbDistricts } from '@/lib/geo';
import {
  Search,
  MapPin,
  ShieldCheck,
  Zap,
  Users,
  RotateCcw,
  Building2,
  CheckCircle2,
  BarChart3,
  Compass,
} from 'lucide-react';

export function HeroMapSection() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Active filter state
  const [listingType, setListingType] = useState<string>('sale');
  const [category, setCategory] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [dbCities, setDbCities] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [bedrooms, setBedrooms] = useState<string>('');
  const [priceRange, setPriceRange] = useState<string>('');
  const [propertyType, setPropertyType] = useState<string>('');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [liveStats, setLiveStats] = useState<{
    totalProperties: number;
    verifiedPartners: number;
    citiesCovered: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get('/api/v1/properties/stats')
      .then((res) => {
        if (active && res.data?.data) {
          setLiveStats(res.data.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchDbDistricts('Gujarat').then((list) => {
      if (active && list.length > 0) setDbCities(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const cityOptions = React.useMemo(() => {
    const base = ['Ahmedabad', 'Gandhinagar', 'Kadi', 'Kalol'];
    const merged = Array.from(new Set([...base, ...dbCities])).sort((a, b) =>
      a.localeCompare(b)
    );
    return [
      { name: '', label: 'All Locations' },
      ...merged.map((name) => ({ name, label: name })),
    ];
  }, [dbCities]);

  const getPriceBounds = useCallback((range: string) => {
    switch (range) {
      case 'under_50l':
        return { minPrice: undefined, maxPrice: '5000000' };
      case '50l_1cr':
        return { minPrice: '5000000', maxPrice: '10000000' };
      case '1cr_2cr':
        return { minPrice: '10000000', maxPrice: '20000000' };
      case 'above_2cr':
        return { minPrice: '20000000', maxPrice: undefined };
      default:
        return { minPrice: undefined, maxPrice: undefined };
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchProperties = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('limit', '80');
        params.set('view', 'map');
        if (listingType) params.set('listingType', listingType);
        if (category) params.set('category', category);
        if (propertyType) params.set('propertyType', propertyType);
        if (city) params.set('city', city);
        if (debouncedSearch) params.set('q', debouncedSearch);
        if (bedrooms) params.set('bedrooms', bedrooms);

        const { minPrice, maxPrice } = getPriceBounds(priceRange);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);

        const res = await api.get(`/api/v1/properties?${params.toString()}`, { signal });
        setProperties(res.data.data || []);
      } catch (err: unknown) {
        if (err && typeof err === 'object' && 'code' in err && (err as { code?: string }).code === 'ERR_CANCELED') {
          return;
        }
        setProperties([]);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [listingType, category, propertyType, city, debouncedSearch, priceRange, bedrooms, getPriceBounds]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProperties(controller.signal);
    return () => controller.abort();
  }, [fetchProperties]);

  const handleResetFilters = () => {
    setListingType('sale');
    setCategory('');
    setPropertyType('');
    setCity('');
    setSearchQuery('');
    setBedrooms('');
    setPriceRange('');
  };

  const getCatalogLink = () => {
    const params = new URLSearchParams();
    if (listingType) params.set('listingType', listingType);
    if (category) params.set('category', category);
    if (propertyType) params.set('propertyType', propertyType);
    if (city) params.set('city', city);
    if (searchQuery) params.set('q', searchQuery);
    if (bedrooms) params.set('bedrooms', bedrooms);
    const { minPrice, maxPrice } = getPriceBounds(priceRange);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);

    const qStr = params.toString();
    return qStr ? `/properties?${qStr}` : '/properties';
  };

  return (
    <section className="relative w-full min-h-[100dvh] flex flex-col overflow-hidden bg-[#080E23]">
      {/* Subtle Ambient Indigo/Violet Glow on Left & Bottom */}
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-indigo-600/25 blur-[120px] z-10" />
      <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-96 rounded-full bg-violet-600/20 blur-[120px] z-10" />

      {/* Main Responsive Layout Wrapper */}
      <div className="relative flex flex-1 flex-col lg:justify-between min-h-[100dvh]">
        {/* Interactive Map Layer: Full-bleed background on Desktop; dedicated visible section on Mobile */}
        <div className="order-2 relative flex-1 min-h-[380px] sm:min-h-[440px] w-full lg:order-none lg:absolute lg:inset-0 lg:h-full lg:min-h-0">
          <CatalogMapView
            properties={properties}
            className="h-full w-full"
            selectedProperty={selectedProperty}
            onSelectProperty={setSelectedProperty}
            controlsTopOffsetClass="top-4 lg:top-20"
            satelliteOnly
          />

          {/* Desktop Left-to-Right Smooth Dark Royal Navy Mask (Pointer-events-none so map stays interactive) */}
          <div
            className="pointer-events-none hidden lg:block absolute inset-0 z-[400]"
            style={{
              background:
                'linear-gradient(90deg, #080E23 0%, rgba(8,14,35,0.96) 32%, rgba(8,14,35,0.68) 50%, rgba(8,14,35,0.12) 72%, transparent 100%)',
            }}
          />
          {/* Subtle Bottom Vignette on Desktop */}
          <div
            className="pointer-events-none hidden lg:block absolute inset-x-0 bottom-0 h-36 z-[400]"
            style={{
              background: 'linear-gradient(to top, rgba(8,14,35,0.92) 0%, transparent 100%)',
            }}
          />
        </div>

        {/* Foreground Content Overlay (Desktop) / Top Hero Content (Mobile) */}
        <div className="order-1 relative z-[900] lg:pointer-events-none lg:flex-1 lg:flex lg:flex-col lg:justify-center">
          <div className="container mx-auto max-w-7xl px-4 pt-24 pb-6 sm:px-6 lg:px-8 lg:pt-24 lg:pb-6">
            {/* Left Hero Copy & 4 Feature Cards */}
            <div className="lg:pointer-events-auto max-w-xl">
              {/* Brand Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-950/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-indigo-200 backdrop-blur-md shadow-sm">
                <Compass className="h-3.5 w-3.5 text-indigo-400" />
                <span>RV GROUP LTD</span>
                {loading && (
                  <span className="ml-1 h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                )}
              </div>

              {/* Main Display Headline */}
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[50px] lg:leading-[1.12]">
                Find. Buy. Rent. Invest.
                <br />
                <span className="text-white">
                  {city ? `Property in ${city}` : 'Properties Across India'}
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                Discover verified residential, commercial and land properties{' '}
                {city ? `in ${city}` : 'across all locations'} with an easy, map-based experience.
              </p>

              {/* 4 Feature Icon Cards */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
                {[
                  { icon: ShieldCheck, label: 'Verified Listings' },
                  { icon: MapPin, label: 'Map Search' },
                  { icon: Zap, label: 'Instant Alerts' },
                  { icon: Users, label: 'Trusted Agents' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-3 text-center backdrop-blur-md transition hover:border-indigo-400/40 hover:bg-white/[0.1]"
                    >
                      <Icon className="h-5 w-5 text-indigo-300" strokeWidth={1.75} />
                      <span className="text-[11px] font-medium text-slate-200">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Floating White Search Card (Left-aligned with Hero Copy) */}
            <div className="lg:pointer-events-auto mt-7 w-full max-w-5xl lg:mt-9">
              <div className="rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                {/* Top Tabs */}
                <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 px-4 pt-2 sm:gap-4 sm:px-6">
                  {[
                    { id: 'buy', label: 'Buy', active: listingType === 'sale' && !category, onClick: () => { setListingType('sale'); setCategory(''); } },
                    { id: 'rent', label: 'Rent', active: listingType === 'rent' && !category, onClick: () => { setListingType('rent'); setCategory(''); } },
                    { id: 'lease', label: 'Lease', active: listingType === 'lease' && !category, onClick: () => { setListingType('lease'); setCategory(''); } },
                    { id: 'commercial', label: 'Commercial', active: category === 'commercial', onClick: () => { setCategory('commercial'); setListingType(''); } },
                    { id: 'plot_land', label: 'Plots & Land', active: category === 'plot_land', onClick: () => { setCategory('plot_land'); setListingType(''); } },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={tab.onClick}
                      className={`border-b-2 px-2 py-3 text-xs font-bold transition sm:px-3 sm:text-sm ${
                        tab.active
                          ? 'border-indigo-600 text-indigo-700'
                          : 'border-transparent text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Main Filter Row */}
                <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-3">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                    >
                      {cityOptions.map((c) => (
                        <option key={c.name || 'all'} value={c.name}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-3">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Property Type
                    </label>
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                    >
                      <option value="">All Property Types</option>
                      <option value="Apartment">Apartment</option>
                      <option value="Villa / Bungalow">Villa / Bungalow</option>
                      <option value="Independent House">Independent House</option>
                      <option value="Office Space">Office Space</option>
                      <option value="Retail Shop">Retail Shop</option>
                      <option value="Residential Plot">Residential Plot</option>
                      <option value="NA Land (Non-Agricultural)">NA Land</option>
                      <option value="Agricultural Land">Agricultural Land</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      BHK / Config
                    </label>
                    <select
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                    >
                      <option value="">Any BHK</option>
                      <option value="1">1 BHK</option>
                      <option value="2">2 BHK</option>
                      <option value="3">3 BHK</option>
                      <option value="4">4+ BHK</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Max Budget
                    </label>
                    <select
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value)}
                      className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                    >
                      <option value="">Any Budget</option>
                      <option value="under_50l">Under ₹50 Lac</option>
                      <option value="50l_1cr">₹50 Lac - ₹1 Cr</option>
                      <option value="1cr_2cr">₹1 Cr - ₹2 Cr</option>
                      <option value="above_2cr">Above ₹2 Cr</option>
                    </select>
                  </div>

                  <div className="lg:col-span-2">
                    <Link
                      href={getCatalogLink()}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-xs font-bold text-white shadow-md shadow-indigo-600/25 transition hover:opacity-95"
                    >
                      <Search className="h-4 w-4" />
                      <span>Search</span>
                    </Link>
                  </div>
                </div>

                {/* Trending Localities Row */}
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-4 py-3 sm:px-6">
                  <span className="text-[11px] font-semibold text-slate-400">
                    Trending Localities:
                  </span>
                  {[
                    { label: 'SG Highway, Ahmedabad', city: 'Ahmedabad', q: 'SG Highway' },
                    { label: 'GIFT City, Gandhinagar', city: 'Gandhinagar', q: 'GIFT City' },
                    { label: 'Alkapuri, Vadodara', city: 'Vadodara', q: 'Alkapuri' },
                    { label: 'Vesu, Surat', city: 'Surat', q: 'Vesu' },
                  ].map((loc) => (
                    <button
                      key={loc.label}
                      type="button"
                      onClick={() => {
                        setCity(loc.city);
                        setSearchQuery(loc.q);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      {loc.label}
                    </button>
                  ))}
                  {(city || propertyType || bedrooms || priceRange || searchQuery || category) && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats Bar (Aligned with Hero Copy & Filter Card) */}
        <div className="order-3 relative z-[900] lg:pointer-events-none container mx-auto max-w-7xl px-4 pb-6 pt-4 sm:px-6 lg:px-8 lg:pt-0">
          <div className="lg:pointer-events-auto relative max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-[#0D142B]/85 px-5 py-4 backdrop-blur-xl shadow-2xl">
            <div className="relative z-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/10">
              {[
                {
                  icon: Building2,
                  value: liveStats ? String(liveStats.totalProperties) : '—',
                  label: 'Properties Listed',
                },
                {
                  icon: CheckCircle2,
                  value: '100%',
                  label: 'Admin Screened',
                },
                {
                  icon: Users,
                  value: liveStats ? String(liveStats.verifiedPartners) : '—',
                  label: 'Verified Partners',
                },
                {
                  icon: BarChart3,
                  value: liveStats ? String(liveStats.citiesCovered) : '—',
                  label: 'Cities Covered',
                },
              ].map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className={`flex items-center gap-3 ${idx > 0 ? 'lg:pl-6' : ''} ${
                      idx < 3 ? 'lg:pr-6' : ''
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-indigo-300 border border-white/10">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-white tabular-nums sm:text-lg">
                        {stat.value}
                      </div>
                      <div className="text-[11px] font-medium text-slate-400">{stat.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Subtle City Skyline SVG Silhouette on Bottom Right */}
            <svg
              className="pointer-events-none hidden lg:block absolute right-3 bottom-0 h-14 w-48 text-indigo-400/20"
              viewBox="0 0 220 60"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M10 60V38H22V60M28 60V26H44V60M50 60V42H64V60M70 60V16H92V60M98 60V32H114V60M120 60V10H142V60M148 60V28H166V60M172 60V20H192V60M198 60V36H214V60"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
