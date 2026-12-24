import type { Metadata } from 'next';
import { BRAND, SITE_URL } from './site';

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
    alternates: { canonical: url, languages: { en: url, 'x-default': url } },
    openGraph: {
      type: 'website',
      siteName: BRAND,
      title,
      description: meta,
      url,
      locale: 'en_US',
      images: [{ url: `${SITE_URL}/assets/og.png`, width: 1200, height: 630, alt: `${BRAND} — ${title}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: meta,
      images: [`${SITE_URL}/assets/og.png`],
    },
  };
}

export const faqJsonLd = (faqs: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
