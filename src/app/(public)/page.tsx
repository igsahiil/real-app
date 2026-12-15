import Link from 'next/link';
import { HeroMapSection } from '@/components/home/HeroMapSection';
import { HomePropertiesSection } from '@/components/home/HomePropertiesSection';
import { SmartCalculatorsSection } from '@/components/home/SmartCalculatorsSection';
import { Building, Home, LandPlot, ShieldCheck, ArrowRight, PlusCircle } from 'lucide-react';

export default function HomePage() {
  const categories = [
    { title: 'Residential Flats', icon: Building, count: '1,420+ Listings', href: '/properties?category=residential&propertyType=Apartment' },
    { title: 'Villas & Bungalows', icon: Home, count: '380+ Listings', href: '/properties?category=residential&propertyType=Villa' },
    { title: 'Commercial Offices', icon: Building, count: '560+ Listings', href: '/properties?category=commercial' },
    { title: 'Plots & Land', icon: LandPlot, count: '290+ Listings', href: '/properties?category=plot_land' },
  ];

  const featuredCities = [
    { name: 'Ahmedabad', count: '1,240 properties', image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&auto=format&fit=crop&q=80' },
    { name: 'Gandhinagar', count: '410 properties', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80' },
    { name: 'Vadodara', count: '320 properties', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&auto=format&fit=crop&q=80' },
    { name: 'Surat', count: '580 properties', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&auto=format&fit=crop&q=80' },
  ];

  const featuredDevelopers = [
    {
      code: 'SH',
      name: 'Shivalik Group',
      cities: 'Ahmedabad • Gandhinagar',
      completed: '75 Completed',
      ongoing: '14 Ongoing Projects',
      badgeBg: 'bg-slate-800 text-slate-200',
    },
    {
      code: 'GO',
      name: 'Goyal & Co',
      cities: 'Ahmedabad • Surat',
      completed: '210 Completed',
      ongoing: '18 Ongoing Projects',
      badgeBg: 'bg-emerald-600 text-white',
    },
    {
      code: 'AD',
      name: 'Adani Realty',
      cities: 'Ahmedabad • Gandhinagar',
      completed: '42 Completed',
      ongoing: '11 Ongoing Projects',
      badgeBg: 'bg-indigo-600 text-white',
    },
    {
      code: 'PA',
      name: 'Pacifica Companies',
      cities: 'Ahmedabad • Vadodara',
      completed: '90 Completed',
      ongoing: '9 Ongoing Projects',
      badgeBg: 'bg-amber-600 text-white',
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Interactive Hero Map Section with Real-Time Filtering */}
      <HeroMapSection />

      {/* All Properties Listing Section */}
      <HomePropertiesSection />

      {/* Post Your Property CTA Section */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-600 via-indigo-700 to-slate-900 px-6 py-10 text-white shadow-lg sm:px-12 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-100">
              <PlusCircle className="h-3.5 w-3.5" />
              Open to Everyone
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Have a Property to Sell, Rent, or Lease?
            </h2>
            <p className="mt-2 text-sm text-indigo-100/90">
              Anyone can submit a property in minutes — no agent account required. Our Admin team verifies your listing and handles buyer inquiries directly.
            </p>
          </div>
          <div className="mt-6 flex shrink-0 items-center gap-4 lg:mt-0">
            <Link
              href="/agent/properties/new"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-indigo-700 shadow-md transition hover:bg-indigo-50"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Post Your Property</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Category Grid */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Explore by Category
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Browse residential apartments, luxury villas, offices, and plots
            </p>
          </div>
          <Link
            href="/properties"
            className="flex items-center gap-1 text-sm font-semibold text-zinc-900 transition hover:underline dark:text-white"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-zinc-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-zinc-600"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900 transition group-hover:bg-zinc-900 group-hover:text-white dark:bg-zinc-800 dark:text-zinc-100 dark:group-hover:bg-white dark:group-hover:text-zinc-950">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                  {cat.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{cat.count}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Cities */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Popular Growth Hubs
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Find verified listings across top investment and living destinations
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCities.map((city) => (
            <Link
              key={city.name}
              href={`/properties?city=${encodeURIComponent(city.name)}`}
              className="group relative h-64 overflow-hidden rounded-2xl shadow-sm transition hover:shadow-lg"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={city.image}
                alt={city.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <h4 className="text-xl font-bold">{city.name}</h4>
                <p className="text-xs text-slate-300">{city.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trusted Developers Section */}
      <section className="bg-[#08101c] py-12 text-white">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Trusted Developers Across Gujarat
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Explore projects by leading real estate developers
              </p>
            </div>
            <Link
              href="/properties"
              className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-400 transition hover:underline"
            >
              Explore All Projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredDevelopers.map((dev) => (
              <Link
                key={dev.name}
                href={`/properties?q=${encodeURIComponent(dev.name)}`}
                className="rounded-2xl border border-slate-800 bg-[#0d1726] p-5 transition hover:border-emerald-500/50 hover:bg-[#111e31]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${dev.badgeBg}`}
                  >
                    {dev.code}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-white">{dev.name}</h3>
                    <p className="truncate text-xs text-slate-400">{dev.cities}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs font-semibold text-slate-300">
                  <span>{dev.completed}</span>
                  <span className="text-emerald-400">{dev.ongoing}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Smart Buyer Tools Banner + Calculators */}
      <SmartCalculatorsSection />

      {/* Trust & Moderation Banner */}
      <section className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-zinc-800 bg-gradient-to-r from-slate-950 via-zinc-950 to-black px-6 py-12 text-white shadow-xl sm:px-12 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-zinc-300">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wider">Verified Agents</span>
            </div>
            <h3 className="mt-3 text-3xl font-black tracking-tight">
              Are you a real estate agent or broker?
            </h3>
            <p className="mt-2 text-sm text-zinc-300">
              Join RV Group Ltd to list your properties and connect with genuine buyers and renters.
            </p>
          </div>
          <div className="mt-6 flex items-center gap-4 lg:mt-0">
            <Link
              href="/register-agent"
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-zinc-950 shadow-md transition hover:bg-zinc-200"
            >
              Apply as Verified Agent
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
