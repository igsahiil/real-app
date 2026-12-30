import type { Metadata } from 'next';
import { SITE_CONFIG, absoluteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'EMI & Gujarat Land Area Converter (Vigha, Guntha, Acre)',
  description:
    'Free real estate calculators for Gujarat: home loan EMI calculator and instant Vigha, Guntha, Bigha, Sq.Yd (Var), Sq.Ft, Sq.m, and Acre area converter.',
  alternates: { canonical: '/calculators' },
  openGraph: {
    title: `EMI & Land Area Calculators | ${SITE_CONFIG.name}`,
    description:
      'Calculate home loan EMIs and convert Vigha, Guntha, Acre, Var, Sq.Ft, and Sq.m instantly.',
    url: absoluteUrl('/calculators'),
    siteName: SITE_CONFIG.legalName,
    images: [{ url: SITE_CONFIG.ogImage, alt: SITE_CONFIG.legalName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `EMI & Land Area Calculators | ${SITE_CONFIG.name}`,
    description:
      'Calculate home loan EMIs and convert Vigha, Guntha, Acre, Var, Sq.Ft, and Sq.m instantly.',
    images: [SITE_CONFIG.ogImage],
  },
};

export default function CalculatorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
