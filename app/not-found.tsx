import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import AdBanner, { AdSlot } from '@/components/AdBanner';
import { CALCULATORS } from '@/lib/content';
import CalcCard from '@/components/CalcCard';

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
        <section style={{ padding: '44px 0 0', textAlign: 'left' }}>
          <div className="section-head"><span className="kicker">Keep going</span><h2>Popular calculators</h2></div>
          <div className="related-grid">
            {CALCULATORS.slice(0, 3).map((c) => (
              <CalcCard key={c.slug} calc={c} />
            ))}
          </div>
          <div style={{ marginTop: 36 }}>
            <AdSlot kind="box" />
          </div>
        </section>
      </div>
    </section>
  );
}
