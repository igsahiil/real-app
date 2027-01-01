import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/seo';
import { GUJARAT_SEO_CITIES } from '@/constants/seo-cities';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

interface SitemapProperty {
  slug?: string;
  updatedAt?: string;
  createdAt?: string;
}

async function fetchPublicProperties(): Promise<SitemapProperty[]> {
  const results: SitemapProperty[] = [];
  const limit = 50;
  const maxPages = 10;

  try {
    for (let page = 1; page <= maxPages; page++) {
      const res = await fetch(`${API_BASE_URL}/api/v1/properties?limit=${limit}&page=${page}`, {
        next: { revalidate: 3600 },
      });
      if (!res.ok) break;
      const body = await res.json();
      const batch: SitemapProperty[] = Array.isArray(body?.data) ? body.data : [];
      results.push(...batch);
      if (batch.length < limit) break;
    }
  } catch {
    // Graceful fallback when API is unreachable during build
  }

  return results;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_CONFIG.url}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_CONFIG.url}/properties`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_CONFIG.url}/legal-help`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_CONFIG.url}/calculators`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_CONFIG.url}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_CONFIG.url}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_CONFIG.url}/cookies`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_CONFIG.url}/rights`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const cityRoutes: MetadataRoute.Sitemap = GUJARAT_SEO_CITIES.map((city) => ({
    url: `${SITE_CONFIG.url}/properties/in/${city.slug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const properties = await fetchPublicProperties();
  const propertyRoutes: MetadataRoute.Sitemap = properties
    .filter((p): p is SitemapProperty & { slug: string } => Boolean(p.slug))
    .map((p) => ({
      url: `${SITE_CONFIG.url}/properties/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : p.createdAt ? new Date(p.createdAt) : now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  return [...staticRoutes, ...cityRoutes, ...propertyRoutes];
}
