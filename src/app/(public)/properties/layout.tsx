import type { Metadata } from 'next';
import { SITE_CONFIG, absoluteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Properties in Gujarat — Plots, Farms, Homes & Commercial',
  description:
    'Browse verified NA plots, agricultural land, residential apartments, villas, and commercial properties across Ahmedabad, Gandhinagar, Mehsana, Kadi, Surat, Vadodara, and Rajkot.',
  alternates: { canonical: '/properties' },
  openGraph: {
    title: `Properties in Gujarat | ${SITE_CONFIG.name}`,
    description:
      'Browse verified NA plots, agricultural land, homes, and commercial spaces across Gujarat.',
    url: absoluteUrl('/properties'),
    siteName: SITE_CONFIG.legalName,
    images: [{ url: SITE_CONFIG.ogImage, alt: SITE_CONFIG.legalName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Properties in Gujarat | ${SITE_CONFIG.name}`,
    description:
      'Browse verified NA plots, agricultural land, homes, and commercial spaces across Gujarat.',
    images: [SITE_CONFIG.ogImage],
  },
};

export default function PropertiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
