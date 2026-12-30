import type { Property } from '@/types';

export const SITE_CONFIG = {
  name: 'RV Group Ltd',
  legalName: 'RV Group Ltd',
  tagline: 'Your Partner in Property & Justice',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://rvgroupltd.in').replace(/\/$/, ''),
  description:
    'Discover verified residential apartments, luxury villas, commercial offices, NA plots, and agricultural land across Ahmedabad, Gandhinagar, Mehsana, Kadi, Surat, Vadodara, and Rajkot with RV Group Ltd.',
  ogImage: '/logo-light.png',
  email: 'rvgroupltd01@gmail.com',
  phone: '+917211111553',
  locale: 'en_IN',
  keywords: [
    'Gujarat real estate',
    'RV Group Ltd',
    'NA plots Gujarat',
    'agricultural land Gujarat',
    'plots in Ahmedabad',
    'plots in Gandhinagar',
    'land in Mehsana',
    'land in Kadi',
    'Surat property',
    'Vadodara property',
    'Rajkot property',
    'verified property Gujarat',
  ],
} as const;

export function absoluteUrl(path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_CONFIG.url}${normalized}`;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: SITE_CONFIG.legalName,
    url: SITE_CONFIG.url,
    logo: absoluteUrl(SITE_CONFIG.ogImage),
    image: absoluteUrl(SITE_CONFIG.ogImage),
    description: SITE_CONFIG.description,
    email: SITE_CONFIG.email,
    telephone: SITE_CONFIG.phone,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '19:00',
      },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE_CONFIG.phone,
      email: SITE_CONFIG.email,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['English', 'Gujarati', 'Hindi'],
    },
    areaServed: {
      '@type': 'State',
      name: 'Gujarat',
      containedInPlace: {
        '@type': 'Country',
        name: 'India',
      },
    },
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'Gujarat',
      addressCountry: 'IN',
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_CONFIG.url}/properties?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildPropertyJsonLd(property: Property, pageUrl: string) {
  const images = (property.images || []).map((img) => img.url).filter(Boolean);
  const locality = [property.location?.locality, property.location?.taluka]
    .filter(Boolean)
    .join(', ');

  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description?.slice(0, 500) || property.title,
    url: pageUrl,
    image: images.length > 0 ? images : [absoluteUrl(SITE_CONFIG.ogImage)],
    datePosted: property.createdAt,
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      businessFunction:
        property.listingType === 'rent' || property.listingType === 'lease'
          ? 'http://purl.org/goodrelations/v1#LeaseOut'
          : 'http://purl.org/goodrelations/v1#Sell',
      url: pageUrl,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.location?.address || locality || undefined,
      addressLocality: property.location?.city || property.location?.district || undefined,
      addressRegion: property.location?.state || 'Gujarat',
      postalCode: property.location?.pincode || undefined,
      addressCountry: 'IN',
    },
    ...(property.location?.geo?.coordinates?.length === 2
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            longitude: property.location.geo.coordinates[0],
            latitude: property.location.geo.coordinates[1],
          },
        }
      : {}),
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildItemListJsonLd(
  name: string,
  items: { name: string; url: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: item.url,
    })),
  };
}
