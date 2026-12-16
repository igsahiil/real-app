import Link from 'next/link';
import { HeroMapSection } from '@/components/home/HeroMapSection';
import { HomePropertiesSection } from '@/components/home/HomePropertiesSection';
import { SmartCalculatorsSection } from '@/components/home/SmartCalculatorsSection';
import {
  Home,
  CheckCircle2,
  Smile,
  MapPin,
  FileText,
  ShieldCheck,
  Building2,
  Lock,
  ClipboardCheck,
  ArrowRight,
} from 'lucide-react';

export default function HomePage() {
  const categories = [
    {
      title: 'Flats & Apartments',
      desc: '2, 3 & 4 BHK modern living',
      count: '4,820+ Listings',
      href: '/properties?category=residential&propertyType=Apartment',
      img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Villas & Bungalows',
      desc: 'Gated luxury & private lawns',
      count: '1,340+ Listings',
      href: '/properties?category=residential&propertyType=Villa',
      img: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Commercial Offices',
      desc: 'IT parks, showrooms & retail',
      count: '2,890+ Listings',
      href: '/properties?category=commercial',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Plots, Farms & NA Land',
      desc: 'Clear 7/12, NA plots & Agri land',
      count: '3,390+ Listings',
      href: '/properties?category=plot_land',
      img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
    },
  ];

  const featuredCities = [
    {
      name: 'Ahmedabad',
      avgRate: '₹ 6,450 / sq.ft',
      count: '5,420 Properties',
      image:
        'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Gandhinagar',
      avgRate: '₹ 5,800 / sq.ft',
      count: '2,310 Properties',
      image:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Vadodara',
      avgRate: '₹ 4,650 / sq.ft',
      count: '2,180 Properties',
      image:
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Surat',
      avgRate: '₹ 5,300 / sq.ft',
      count: '2,540 Properties',
      image:
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const featuredDevelopers = [
    {
      code: 'SH',
      name: 'Shivalik Group',
      cities: 'Ahmedabad • Gandhinagar',
      completed: '75 Completed',
      ongoing: '14 Ongoing Projects',
      badgeBg: 'bg-[#0B192C]',
    },
    {
      code: 'GO',
      name: 'Goyal & Co',
      cities: 'Ahmedabad • Surat',
      completed: '210 Completed',
      ongoing: '18 Ongoing Projects',
      badgeBg: 'bg-[#1A7A3A]',
    },
    {
      code: 'AD',
      name: 'Adani Realty',
      cities: 'Ahmedabad • Gandhinagar',
      completed: '42 Completed',
      ongoing: '11 Ongoing Projects',
      badgeBg: 'bg-blue-900',
    },
    {
      code: 'PA',
      name: 'Pacifica Companies',
      cities: 'Ahmedabad • Vadodara',
      completed: '90 Completed',
      ongoing: '9 Ongoing Projects',
      badgeBg: 'bg-amber-800',
    },
  ];

  const safetyPoints = [
    {
      icon: FileText,
      title: '1. 7/12 Extract & 8A Verification',
      tag: 'AnyRoR',
      desc: 'Confirm current ownership names, survey/block numbers, land tenure (Old vs. New Tenure), and crop/cultivation records directly from Gujarat revenue records.',
    },
    {
      icon: ShieldCheck,
      title: '2. 30-Year Title Clearance',
      tag: 'Legal',
      desc: 'Verify the complete chain of sale deeds, inheritance entries (Varasai), and mutation entries (Hak Patrak - Form 6) to ensure a clean, marketable title.',
    },
    {
      icon: Building2,
      title: '3. NA / NOC & Zoning Status',
      tag: 'Collector',
      desc: 'For residential or commercial plots, verify valid Non-Agricultural (NA) orders, Town Planning (TP) scheme deductions, and zoning permissions.',
    },
    {
      icon: Lock,
      title: '4. Encumbrance & Loan Check',
      tag: 'Sub-Registrar',
      desc: 'Check the Encumbrance Certificate (EC) and 7/12 "Other Rights" (Bija Hak) column to confirm zero active bank mortgages, court stays, or liens.',
    },
    {
      icon: ClipboardCheck,
      title: '5. GujRERA & Plan Approval',
      tag: 'RERA',
      desc: 'Verify GujRERA registration numbers, Raja Chitti (commencement certificate), and BU (Building Use) permission for flats, villas, and plotted schemes.',
    },
    {
      icon: MapPin,
      title: '6. Physical Boundary & DILR Map',
      tag: 'Survey',
      desc: 'Cross-check physical plot boundaries, approach road access, and measurements against the official DILR Tippan / village map before token payment.',
    },
  ];

  return (
    <div className="bg-[#F8FAFC] dark:bg-slate-950">
      {/* Interactive Hero Map Section with Real-Time Filtering (Unchanged) */}
      <HeroMapSection />

      {/* STATISTICS COUNTERS BAR */}
      <div className="container relative z-10 mx-auto -mt-7 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#1A7A3A] dark:bg-emerald-500/15 dark:text-emerald-400">
              <Home className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white">12,450+</div>
              <div className="text-xs font-medium text-slate-500">Properties Listed</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white">8,920+</div>
              <div className="text-xs font-medium text-slate-500">RERA &amp; 7/12 Verified</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Smile className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white">5,400+</div>
              <div className="text-xs font-medium text-slate-500">Happy Families &amp; Investors</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white">145+</div>
              <div className="text-xs font-medium text-slate-500">Prime Areas Covered</div>
            </div>
          </div>
        </div>
      </div>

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
                  {cat.count}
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

      {/* FEATURED PROJECTS & NEWLY ADDED PROPERTIES */}
      <HomePropertiesSection />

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
          {featuredCities.map((city) => (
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
                {city.count}
              </div>
              <div className="absolute right-4 bottom-4 left-4 text-white">
                <h3 className="text-xl font-extrabold">{city.name}</h3>
                <p className="mt-0.5 text-xs font-semibold text-emerald-300">Avg. {city.avgRate}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* TOP BUILDERS & DEVELOPERS STRIP */}
      <section id="builders" className="border-b border-slate-800 bg-[#0B192C] py-14 text-white">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Trusted Partners
              </span>
              <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">
                Leading Builders &amp; Developers
              </h2>
            </div>
            <Link
              href="/properties"
              className="text-sm font-semibold text-[#D4AF37] hover:text-amber-300"
            >
              Explore All Developers &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredDevelopers.map((dev) => (
              <Link
                key={dev.name}
                href={`/properties?q=${encodeURIComponent(dev.name)}`}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 transition hover:border-[#D4AF37]/50 hover:bg-slate-800"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/30 text-sm font-extrabold text-white ${dev.badgeBg}`}
                  >
                    {dev.code}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{dev.name}</h3>
                    <p className="text-xs text-[#D4AF37]">{dev.cities}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-300">
                  <span>{dev.completed}</span>
                  <span>{dev.ongoing}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SMART CALCULATORS BANNER */}
      <div className="py-14">
        <SmartCalculatorsSection />
      </div>

      {/* 6-POINT BUYER SAFETY & LEGAL CHECKLIST (2x3) */}
      <section
        id="buyer-safety-trust"
        className="border-t border-slate-800 bg-[#0B192C] px-4 py-16 text-slate-100 sm:px-6 lg:px-8"
      >
        <div className="container mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <span className="mb-3 inline-block rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              Legal Assurance
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              6-Point Buyer Safety &amp; Document Checklist
            </h2>
            <p className="mt-3 text-base text-slate-400 sm:text-lg">
              Before finalizing any plot, farm, or home in Gujarat, verify these six critical legal pillars to guarantee a 100% dispute-free investment.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {safetyPoints.map((pt) => {
              const Icon = pt.icon;
              return (
                <div
                  key={pt.title}
                  className="group rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg transition-all duration-300 hover:border-[#D4AF37]/60"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37] transition-colors group-hover:bg-[#D4AF37] group-hover:text-[#0B192C]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-white">{pt.title}</h3>
                    <span className="font-mono text-xs text-[#D4AF37]">{pt.tag}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-400">{pt.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#D4AF37]/40 bg-slate-900 p-6 sm:p-8 md:flex-row">
            <div>
              <h4 className="text-xl font-bold text-white">
                Need Legal Document Verification Before Buying?
              </h4>
              <p className="mt-1 text-sm text-slate-400">
                Our empanelled Gujarat revenue &amp; property lawyers verify 7/12, Title Search, and NA papers within 48 hours.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/legal-help"
                className="rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                Read Full Buyer&apos;s Guide
              </Link>
              <Link
                href="/legal-help#book-legal-check"
                className="rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#0B192C] shadow-md transition hover:bg-[#c5a028]"
              >
                Book Document Check
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
