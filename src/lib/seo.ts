import { COMPANY_INFO, OFFICIAL_ASSETS } from '../data/brand';
import { EXTENDED_FAQS, HOMEPAGE_FAQS } from '../data/faq';
import { VISA_SERVICES, type VisaService } from '../data/services';

export interface RouteSeoMetadata {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  robots?: string;
  jsonLd: Record<string, unknown>[];
}

export function buildOrganizationSchema(origin: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: COMPANY_INFO.legalName,
    alternateName: COMPANY_INFO.name,
    url: origin,
    logo: `${origin}${OFFICIAL_ASSETS.logo.src}`,
    telephone: COMPANY_INFO.phoneDisplay,
    email: COMPANY_INFO.emailPrimary,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${COMPANY_INFO.addressLine1}, ${COMPANY_INFO.addressLine2}`,
      addressLocality: 'Cebu City',
      addressRegion: 'Cebu',
      postalCode: '6000',
      addressCountry: 'PH',
    },
    areaServed: {
      '@type': 'Country',
      name: 'Philippines',
    },
    description: COMPANY_INFO.accreditationDetail,
  };
}

export function buildBreadcrumbSchema(
  origin: string,
  items: { name: string; path: string }[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function buildFaqSchema(
  items: { question: string; answer: string }[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildServiceSchema(
  origin: string,
  service: VisaService
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.categoryLabel,
    description: service.seoDescription,
    url: `${origin}${service.path}`,
    provider: {
      '@type': 'ProfessionalService',
      name: COMPANY_INFO.legalName,
      url: origin,
    },
    areaServed: {
      '@type': 'Country',
      name: 'Philippines',
    },
  };
}

export const PUBLIC_SITEMAP_PATHS: string[] = [
  '/',
  '/visa-finder',
  '/about',
  '/services',
  ...VISA_SERVICES.map((s) => s.path),
  '/faq',
  '/contact',
  '/privacy-policy',
  '/terms',
];

export function getRouteSeoMetadata(
  pathname: string,
  origin: string = COMPANY_INFO.domain
): RouteSeoMetadata {
  const cleanPath =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname || '/';

  if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
    return {
      title: 'Expath Management Portal',
      description: 'Restricted internal management portal for authorized Expath Philippines personnel.',
      canonicalPath: cleanPath,
      ogType: 'website',
      robots: 'noindex, nofollow, noarchive',
      jsonLd: [],
    };
  }

  const orgSchema = buildOrganizationSchema(origin);

  if (cleanPath === '/') {
    return {
      title: 'Expath Philippines — Philippine Visa & Immigration Consultancy',
      description:
        'Professional guidance for your Philippine visa, residency, and immigration journey. Official PRA Accredited Marketer in Cebu assisting with SRRV, 13A, 9G, 9A, ECC, and BI matters.',
      canonicalPath: '/',
      ogType: 'website',
      jsonLd: [orgSchema, buildFaqSchema(HOMEPAGE_FAQS)],
    };
  }

  if (cleanPath === '/visa-finder') {
    return {
      title: 'Philippine Visa Finder – Find Your Visa Options | Expath Philippines',
      description:
        'Explore Philippine visa and immigration options based on your circumstances. Discover potentially relevant retirement, marriage, employment, tourist visa and immigration assistance services.',
      canonicalPath: '/visa-finder',
      ogType: 'website',
      jsonLd: [
        orgSchema,
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Philippine Visa Finder',
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'Any',
          url: `${origin}/visa-finder`,
          description:
            'Interactive preliminary Philippine visa and immigration guidance tool by Expath Philippines.',
          provider: {
            '@type': 'ProfessionalService',
            name: COMPANY_INFO.legalName,
            url: origin,
          },
        },
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'Visa Finder', path: '/visa-finder' },
        ]),
      ],
    };
  }

  if (cleanPath === '/about') {
    return {
      title: 'About Expath Philippines — PRA Accredited Visa Consultancy in Cebu',
      description:
        'Learn about Expath Philippine Visa Consultancy in Cebu City — an official PRA Accredited Marketer assisting foreign nationals with Philippine visas and Bureau of Immigration filings.',
      canonicalPath: '/about',
      ogType: 'website',
      jsonLd: [
        orgSchema,
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]),
      ],
    };
  }

  if (cleanPath === '/services') {
    return {
      title: 'Philippine Visa & Immigration Services | Expath Philippines',
      description:
        'Explore Philippine visa and immigration services offered by Expath Philippines: SRRV retirement visa, 13A marriage visa, 9G working visa, 9A tourist extensions, MR, visa downgrade, and ECC.',
      canonicalPath: '/services',
      ogType: 'website',
      jsonLd: [
        orgSchema,
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ]),
      ],
    };
  }

  if (cleanPath === '/faq') {
    return {
      title: 'Philippine Visa & Immigration FAQs | Expath Philippines',
      description:
        'Clear answers to common questions about Philippine SRRV retirement visas, 13A marriage residency, 9G employment permits, 9A tourist extensions, overstays, and ECC exit clearance.',
      canonicalPath: '/faq',
      ogType: 'website',
      jsonLd: [
        orgSchema,
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'FAQs', path: '/faq' },
        ]),
        buildFaqSchema(EXTENDED_FAQS),
      ],
    };
  }

  if (cleanPath === '/contact') {
    return {
      title: 'Contact Expath Philippines — Book a Visa Consultation in Cebu',
      description:
        'Book a consultation with Expath Philippine Visa Consultancy in Cebu City or online. Reach us at inquiry@expathph.com or 0946 341 2863.',
      canonicalPath: '/contact',
      ogType: 'website',
      jsonLd: [
        orgSchema,
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ]),
      ],
    };
  }

  if (cleanPath === '/privacy-policy') {
    return {
      title: 'Privacy Policy | Expath Philippines',
      description:
        'Privacy Policy explaining how Expath Philippine Visa Consultancy handles consultation inquiries and personal information in compliance with Philippine data privacy principles.',
      canonicalPath: '/privacy-policy',
      ogType: 'website',
      jsonLd: [
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy-policy' },
        ]),
      ],
    };
  }

  if (cleanPath === '/terms') {
    return {
      title: 'Terms and Conditions | Expath Philippines',
      description:
        'Terms and Conditions governing use of the Expath Philippines website, informational immigration guides, and consultancy inquiry services.',
      canonicalPath: '/terms',
      ogType: 'website',
      jsonLd: [
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'Terms and Conditions', path: '/terms' },
        ]),
      ],
    };
  }

  const service = VISA_SERVICES.find((s) => s.path === cleanPath);
  if (service) {
    return {
      title: service.seoTitle,
      description: service.seoDescription,
      canonicalPath: service.path,
      ogType: 'article',
      jsonLd: [
        orgSchema,
        buildServiceSchema(origin, service),
        buildBreadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
          { name: service.shortTitle, path: service.path },
        ]),
        buildFaqSchema(service.faqs),
      ],
    };
  }

  return {
    title: 'Page Not Found | Expath Philippines',
    description:
      'The requested page could not be found. Browse Philippine visa and immigration services at Expath Philippines.',
    canonicalPath: cleanPath,
    ogType: 'website',
    jsonLd: [orgSchema],
  };
}
