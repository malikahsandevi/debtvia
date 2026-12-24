import type { MetadataRoute } from 'next';
import { CALCULATORS } from '@/lib/content';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-24');
  const paths = [
    '/',
    ...CALCULATORS.map((c) => `/calculators/${c.slug}/`),
    '/about/',
    '/contact/',
    '/methodology/',
    '/privacy-policy/',
    '/terms/',
    '/disclaimer/',
    '/saved/',
  ];
  return paths.map((path) => ({ url: SITE_URL + path, lastModified }));
}
