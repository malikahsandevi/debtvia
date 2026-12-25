import type { Metadata } from 'next';
import Link from 'next/link';
import { Calculator as CalculatorIcon, Eye, ShieldCheck } from 'lucide-react';
import { CALCULATORS } from '@/lib/content';
import { BRAND, SITE_URL, TAGLINE } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import HomeExplorer from '@/components/HomeExplorer';
import AdBanner, { AdSlot } from '@/components/AdBanner';
import Faq from '@/components/Faq';

export const metadata: Metadata = pageMetadata({
  title: `${BRAND} — Loan & Debt Payoff Calculators`,
  meta: 'Free loan and debt payoff calculators: credit card payoff, debt snowball & avalanche, mortgage extra payment, refinance break-even, amortization and more. Instant, private, no sign-up.',
  path: '/',
});

const HOME_FAQS: [string, string][] = [
  ['Are Debtvia calculators really free?', 'Yes. Every calculator is free, needs no account, and runs entirely in your browser — your numbers are never sent to a server. The site is supported by advertising.'],
  ['How accurate are the results?', 'The calculators use standard amortization math — the same formulas lenders use — and are covered by automated tests. Results are estimates: variable rates, fees, taxes and payment timing can move real-world figures slightly. See our Methodology page for the exact formulas.'],
  ['Which payoff method is best: snowball or avalanche?', 'Avalanche (highest rate first) always costs the least interest. Snowball (smallest balance first) gives quicker wins, which helps many people stay motivated. Both calculators show the other method’s cost so you can compare on your own debts.'],
  ['Do you give financial advice?', 'No. Debtvia provides educational calculators and explanations, not personal financial advice. For decisions about your specific situation, consider a qualified financial professional.'],
];

export default function HomePage() {
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, url: `${SITE_URL}/`, description: TAGLINE },
    { '@context': 'https://schema.org', '@type': 'Organization', name: BRAND, url: `${SITE_URL}/`, logo: `${SITE_URL}/assets/og.png`, description: TAGLINE },
  ];

  return (
    <>
      {jsonLd.map((j, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }}
        />
      ))}

      <HomeExplorer calculators={CALCULATORS} />

      <section style={{ paddingTop: 0, paddingBottom: 56 }}>
        <div className="wrap">
          <AdBanner />
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="trust-band">
            <span className="kicker" style={{ color: '#7df0c2' }}>Why Debtvia</span>
            <h2>Built to be checked, not just believed</h2>
            <p style={{ color: '#a9bcd4', maxWidth: '44em' }}>
              Finance tools should show their work. Ours do — every formula, assumption and
              limitation is published, and the math is verified by automated tests.
            </p>
            <div className="trust-grid">
              <div className="trust-item">
                <span className="icon"><Eye size={21} strokeWidth={1.9} aria-hidden="true" /></span>
                <h3>Open methodology</h3>
                <p>
                  Exact formulas and assumptions on every calculator and on our{' '}
                  <Link href="/methodology/" style={{ color: '#2fe0a0' }}>Methodology page</Link>.
                  No black boxes.
                </p>
              </div>
              <div className="trust-item">
                <span className="icon"><ShieldCheck size={21} strokeWidth={1.9} aria-hidden="true" /></span>
                <h3>Private by design</h3>
                <p>
                  Calculations happen in your browser. Balances and rates you enter are never
                  uploaded or stored.
                </p>
              </div>
              <div className="trust-item">
                <span className="icon"><CalculatorIcon size={21} strokeWidth={1.9} aria-hidden="true" /></span>
                <h3>Tested math</h3>
                <p>
                  Payment, payoff, snowball/avalanche and refinance calculations are covered by an
                  automated test suite against known values.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0, paddingBottom: 56 }}>
        <div className="wrap">
          <AdSlot kind="box" />
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head"><span className="kicker">FAQ</span><h2>Common questions</h2></div>
          <div className="content">
            <Faq faqs={HOME_FAQS} />
          </div>
          <div style={{ marginTop: 36 }}>
            <AdBanner />
          </div>
        </div>
      </section>
    </>
  );
}
