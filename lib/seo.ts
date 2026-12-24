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
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: BRAND,
      title,
      description: meta,
      url,
      images: [{ url: `${SITE_URL}/assets/og.png` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: meta,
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
