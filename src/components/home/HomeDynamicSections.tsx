'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { ArrowRight, ShieldCheck, Building2 } from 'lucide-react';

interface PublicStats {
  totalProperties: number;
  verifiedPartners: number;
  citiesCovered: number;
  localitiesCovered: number;
  categories: {
    residential: number;
    flats: number;
    villas: number;
    commercial: number;
    plot_land: number;
  };
  cityCounts: Record<string, number>;
  partners: Array<{
    id: string;
    agencyName: string;
    agentName: string;
    licenseNo: string;
  }>;
}

export function HomeDynamicSections() {
  const [stats, setStats] = useState<PublicStats | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<{ data: PublicStats }>('/api/v1/properties/stats')
      .then((res) => {
        if (active && res.data?.data) {
          setStats(res.data.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categories = [
    {
      title: 'Flats & Apartments',
      desc: '2, 3 & 4 BHK modern living',
      count: stats ? stats.categories.flats : null,
      href: '/properties?category=residential&propertyType=Apartment',
      img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Villas & Bungalows',
      desc: 'Gated luxury & private lawns',
      count: stats ? stats.categories.villas : null,
      href: '/properties?category=residential&propertyType=Villa',
      img: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Commercial Offices',
      desc: 'IT parks, showrooms & retail',
      count: stats ? stats.categories.commercial : null,
      href: '/properties?category=commercial',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Plots, Farms & NA Land',
      desc: 'Clear 7/12, NA plots & Agri land',
      count: stats ? stats.categories.plot_land : null,
      href: '/properties?category=plot_land',
      img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
    },
  ];

  const featuredCities = [
    {
      name: 'Ahmedabad',
      image:
        'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Gandhinagar',
      image:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Vadodara',
      image:
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Surat',
      image:
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const partners = stats?.partners || [];

  return (
    <>
      {/* BROWSE BY CATEGORY CARDS */}
      <section className="container mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1A7A3A] dark:text-emerald-400">
              Explore Property Segments
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white md:text-3xl">
              Browse by Category
            </h2>
          </div>
          <Link
            href="/properties"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1A7A3A] hover:text-emerald-800 dark:text-emerald-400"
          >
            View All Properties <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="relative h-44 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.img}
                  alt={cat.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 rounded-lg bg-[#1A7A3A] px-2.5 py-1 text-xs font-bold text-white shadow">
                  {cat.count !== null && cat.count > 0
                    ? `${cat.count.toLocaleString()} Listings`
                    : 'Explore Listings'}
                </span>
              </div>
              <div className="flex items-center justify-between p-5">
                <div>
                  <h3 className="font-extrabold text-slate-900 transition group-hover:text-[#1A7A3A] dark:text-white">
                    {cat.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{cat.desc}</p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600 transition group-hover:bg-[#1A7A3A] group-hover:text-white dark:bg-slate-800 dark:text-slate-300">
                  &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* EXPLORE PROPERTIES BY CITY */}
      <section className="container mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1A7A3A] dark:text-emerald-400">
            Gujarat Real Estate Hubs
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white md:text-3xl">
            Explore Properties by City
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCities.map((city) => {
            const liveCount = stats?.cityCounts?.[city.name.toLowerCase()] || 0;
            return (
              <Link
                key={city.name}
                href={`/properties?city=${encodeURIComponent(city.name)}`}
                className="group relative h-64 overflow-hidden rounded-2xl shadow-md transition hover:shadow-xl"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={city.image}
                  alt={city.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                <div className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-900">
                  {liveCount > 0 ? `${liveCount.toLocaleString()} Live` : 'Explore'}
                </div>
                <div className="absolute right-4 bottom-4 left-4 text-white">
                  <h3 className="text-xl font-extrabold">{city.name}</h3>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-300">
                    {liveCount > 0
                      ? `${liveCount.toLocaleString()} Verified Listings`
                      : `Browse ${city.name} Properties`}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* VERIFIED PARTNERS & ADVISORS (Live DB Partners or Partner CTA) */}
      <section id="builders" className="border-b border-slate-800 bg-[#0B192C] py-14 text-white">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Trusted Network
              </span>
              <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">
                Verified Partners &amp; Property Advisors
              </h2>
            </div>
            <Link
              href="/register-agent"
              className="text-sm font-semibold text-[#D4AF37] hover:text-amber-300"
            >
              Join as Verified Partner &rarr;
            </Link>
          </div>

          {partners.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {partners.map((partner) => {
                const initials = partner.agencyName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((w) => w[0]?.toUpperCase() || '')
                  .join('');
                return (
                  <Link
                    key={partner.id}
                    href="/properties"
                    className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 transition hover:border-[#D4AF37]/50 hover:bg-slate-800"
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#1A7A3A] text-sm font-extrabold text-white">
                        {initials || <Building2 className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-white">
                          {partner.agencyName}
                        </h3>
                        <p className="truncate text-xs text-[#D4AF37]">
                          {partner.agentName || 'Verified Advisor'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" /> RERA Verified
                      </span>
                      <span className="truncate text-slate-400">{partner.licenseNo || 'Active'}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:flex-row sm:p-8">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Partner with RV Group Ltd
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Are you a RERA-registered agent or developer? Register to showcase your verified listings on our platform.
                </p>
              </div>
              <Link
                href="/register-agent"
                className="shrink-0 rounded-xl bg-[#D4AF37] px-5 py-3 text-xs font-bold text-[#0B192C] shadow transition hover:bg-[#c5a028]"
              >
                Apply as Verified Partner &rarr;
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
