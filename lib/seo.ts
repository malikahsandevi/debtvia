import type { Metadata } from 'next';
import { AUTHOR_GITHUB, AUTHOR_LINKEDIN, AUTHOR_NAME, AUTHOR_NOTE, AUTHOR_ROLE, BRAND, SITE_URL } from './site';

/** Per-page metadata matching the original static site exactly. */
export function pageMetadata({
  title,
  meta,
  path,
}: {
  title: string;
  meta: string;
  path: string;
}): Metadata {
  const url = SITE_URL + path;
  return {
    title,
    description: meta,
    authors: [{ name: AUTHOR_NAME, url: `${SITE_URL}/about/` }],
    creator: AUTHOR_NAME,
    alternates: { canonical: url, languages: { en: url, 'x-default': url } },
    openGraph: {
      type: 'website',
      siteName: BRAND,
      title,
      description: meta,
      url,
      locale: 'en_US',
      images: [{ url: `${SITE_URL}/assets/og.png`, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: meta,
      images: [`${SITE_URL}/assets/og.png`],
    },
  };
}


/** Person structured data for the named author — honest role, no finance credentials claimed. */
export const AUTHOR_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${SITE_URL}/about/#author`,
  name: AUTHOR_NAME,
  jobTitle: AUTHOR_ROLE,
  description: `${AUTHOR_NAME} is a ${AUTHOR_NOTE.charAt(0).toLowerCase()}${AUTHOR_NOTE.slice(1)}. He builds and maintains Debtvia's calculators; formulas are standard amortization mathematics, published and test-verified.`,
  knowsAbout: ['Software development', 'Web applications', 'Amortization calculations'],
  url: `${SITE_URL}/about/`,
  sameAs: [AUTHOR_LINKEDIN, AUTHOR_GITHUB],
  worksFor: { '@type': 'Organization', name: BRAND, url: `${SITE_URL}/` },
};
