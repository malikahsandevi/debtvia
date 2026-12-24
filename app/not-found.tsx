import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import AdBanner from '@/components/AdBanner';

export const metadata: Metadata = pageMetadata({
  title: `Page not found | ${BRAND}`,
  meta: 'The page you are looking for does not exist. Browse Debtvia loan and debt payoff calculators.',
  path: '/404.html',
});

export default function NotFound() {
  return (
    <section>
      <div className="wrap notfound">
        <div className="code" aria-hidden="true">404</div>
        <h1>That page took a wrong turn</h1>
        <p className="lead">
          The page does not exist — but your fastest way out of debt is right here.
        </p>
        <Link className="btn" href="/#calculators">Browse calculators</Link>
        <div style={{ marginTop: 40, textAlign: 'left' }}>
          <AdBanner />
        </div>
      </div>
    </section>
  );
}
