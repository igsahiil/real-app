import type { Metadata } from 'next';
import { SITE_CONFIG, absoluteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Property Consultation & Due Diligence in Gujarat',
  description:
    'Get expert property consultation, title verification, NA & RERA document review, and buying guidance across Gujarat.',
  alternates: { canonical: '/legal-help' },
  openGraph: {
    title: `Property Consultation | ${SITE_CONFIG.name}`,
    description:
      'Expert property consultation, title verification, and buying guidance across Gujarat.',
    url: absoluteUrl('/legal-help'),
    siteName: SITE_CONFIG.legalName,
    images: [{ url: SITE_CONFIG.ogImage, alt: SITE_CONFIG.legalName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Property Consultation | ${SITE_CONFIG.name}`,
    description:
      'Expert property consultation, title verification, and buying guidance across Gujarat.',
    images: [SITE_CONFIG.ogImage],
  },
};

export default function LegalHelpLayout({ children }: { children: React.ReactNode }) {
  return children;
}
