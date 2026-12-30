import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { Property } from '@/types';
import { PropertyListingCard } from '@/components/property/PropertyListingCard';
import { GUJARAT_SEO_CITIES, getGujaratCityBySlug } from '@/constants/seo-cities';
import {
  SITE_CONFIG,
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildItemListJsonLd,
} from '@/lib/seo';

interface PageProps {
  params: Promise<{ city: string }>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

export function generateStaticParams() {
  return GUJARAT_SEO_CITIES.map((c) => ({ city: c.slug }));
}

async function fetchCityProperties(cityName: string): Promise<Property[]> {
  try {
    const url = new URL(`${API_BASE_URL}/api/v1/properties`);
    url.searchParams.set('city', cityName);
    url.searchParams.set('limit', '12');
    const res = await fetch(url.toString(), { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const body = await res.json();
    return Array.isArray(body?.data) ? body.data : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { city } = await params;
  const info = getGujaratCityBySlug(city);
  if (!info) return { title: 'City Not Found' };

  const pageUrl = absoluteUrl(`/properties/in/${info.slug}`);
  return {
    title: info.headline,
    description: info.description,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: 'website',
      locale: SITE_CONFIG.locale,
      url: pageUrl,
      siteName: SITE_CONFIG.legalName,
      title: `${info.headline} | ${SITE_CONFIG.name}`,
      description: info.description,
      images: [{ url: SITE_CONFIG.ogImage, alt: `${info.name} Real Estate — ${SITE_CONFIG.legalName}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${info.headline} | ${SITE_CONFIG.name}`,
      description: info.description,
      images: [SITE_CONFIG.ogImage],
    },
  };
}

export default async function CityPropertiesPage({ params }: PageProps) {
  const { city } = await params;
  const info = getGujaratCityBySlug(city);
  if (!info) notFound();

  const properties = await fetchCityProperties(info.name);
  const pageUrl = absoluteUrl(`/properties/in/${info.slug}`);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', url: absoluteUrl('/') },
    { name: 'Properties', url: absoluteUrl('/properties') },
    { name: info.name, url: pageUrl },
  ]);
  const faqJsonLd = buildFaqJsonLd(info.faqs);
  const itemListJsonLd =
    properties.length > 0
      ? buildItemListJsonLd(
          `Properties in ${info.name}, Gujarat`,
          properties.map((p) => ({
            name: p.title,
            url: absoluteUrl(`/properties/${p.slug || p._id}`),
          }))
        )
      : null;

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:text-emerald-700 dark:hover:text-emerald-400">
          Home
        </Link>
        <span>/</span>
        <Link href="/properties" className="hover:text-emerald-700 dark:hover:text-emerald-400">
          Properties
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-900 dark:text-white">{info.name}</span>
      </nav>

      {/* Hero Section */}
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          <MapPin className="h-3.5 w-3.5" />
          <span>{info.district} District, Gujarat</span>
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {info.headline}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {info.intro}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {info.highlights.map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/properties?city=${encodeURIComponent(info.name)}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B192C] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-800 sm:text-sm"
          >
            <span>Browse All {info.name} Listings</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/calculators"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            EMI &amp; Vigha Area Calculator
          </Link>
        </div>
      </header>

      {/* Active Listings */}
      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
            Active Properties in {info.name}
          </h2>
          <Link
            href={`/properties?city=${encodeURIComponent(info.name)}`}
            className="text-xs font-semibold text-emerald-700 hover:underline sm:text-sm dark:text-emerald-400"
          >
            View all →
          </Link>
        </div>

        {properties.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyListingCard key={property._id} property={property} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center dark:border-slate-700 dark:bg-slate-900/50">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No active listings in {info.name} right now.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Explore all verified Gujarat properties or request a consultation for off-market options in {info.name}.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href="/properties"
                className="rounded-xl bg-[#0B192C] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                Explore All Properties
              </Link>
              <Link
                href="/legal-help"
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Request Consultation
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Local FAQs */}
      <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/70">
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
          Frequently Asked Questions — {info.name} Real Estate
        </h2>
        <div className="mt-5 space-y-4">
          {info.faqs.map((faq) => (
            <div
              key={faq.question}
              className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{faq.question}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal Links to Other Gujarat Cities */}
      <section className="mt-10">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Explore Other Gujarat Cities
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {GUJARAT_SEO_CITIES.filter((c) => c.slug !== info.slug).map((c) => (
            <Link
              key={c.slug}
              href={`/properties/in/${c.slug}`}
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
