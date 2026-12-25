import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CALCULATORS, DEFAULT_DEBTS } from '@/lib/content';
import { AUTHOR_NAME, BRAND, REVIEWED, SITE_URL, UPDATED } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import Calculator from '@/components/Calculator';
import AdBanner, { AdSlot } from '@/components/AdBanner';
import CalcCard from '@/components/CalcCard';
import Faq from '@/components/Faq';
import AuthorByline from '@/components/AuthorByline';

export function generateStaticParams() {
  return CALCULATORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calc = CALCULATORS.find((c) => c.slug === slug);
  if (!calc) return {};
  return pageMetadata({
    title: `${calc.title} | ${BRAND}`,
    meta: calc.meta,
    path: `/calculators/${calc.slug}/`,
  });
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const calc = CALCULATORS.find((c) => c.slug === slug);
  if (!calc) notFound();

  const related = CALCULATORS.filter((x) => x.slug !== calc.slug)
    .sort((a, b) => Number(b.category === calc.category) - Number(a.category === calc.category))
    .slice(0, 4);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: calc.name,
      url: `${SITE_URL}/calculators/${calc.slug}/`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: calc.meta,
      inLanguage: 'en',
      isAccessibleForFree: true,
      browserRequirements: 'Requires JavaScript',
      author: { '@type': 'Person', '@id': `${SITE_URL}/about/#author`, name: AUTHOR_NAME, url: `${SITE_URL}/about/` },
      publisher: { '@type': 'Organization', name: BRAND, url: `${SITE_URL}/` },
      dateModified: '2026-12-25',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Calculators', item: `${SITE_URL}/#calculators` },
        { '@type': 'ListItem', position: 3, name: calc.name, item: `${SITE_URL}/calculators/${calc.slug}/` },
      ],
    },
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

      <div className="page-hero">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> <span>/</span>{' '}
            <Link href="/#calculators">Calculators</Link> <span>/</span>{' '}
            <span>{calc.name}</span>
          </nav>
          <h1>{calc.name}</h1>
          <p className="lead">{calc.lead}</p>
          <AuthorByline />
        </div>
      </div>

      <div className="wrap calc-shell">
        <Calculator calc={calc} defaultDebts={calc.debts ? DEFAULT_DEBTS : undefined} />

        <section style={{ padding: '52px 0 0' }}>
          <div className="content">
            <h2>How this calculator works</h2>
            {calc.how.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
            <div className="formula" style={{ whiteSpace: 'pre-line' }}>{calc.formula}</div>
            <div className="example">
              <h3>Worked example</h3>
              <p>{calc.example}</p>
            </div>
            <div style={{ margin: '28px 0' }}>
              <AdSlot kind="box" />
            </div>
            <h2>What the {calc.name} shows you</h2>
            <p>
              Enter your own figures above and the result updates instantly — no sign-up, and
              nothing you type leaves your browser. The headline figure is only the start: check
              the total interest and the payoff schedule as well, because two plans with the same
              monthly payment can cost very different amounts over the full term. If you are
              comparing options, change one input at a time so you can see exactly what drives
              the difference, then use the share link or the printable report to keep the
              scenario. Related tools below cover the neighbouring questions — extra payments,
              refinancing and full amortization schedules — using the same tested formulas
              described in our <Link href="/methodology/">methodology</Link>.
            </p>
            <div style={{ margin: '28px 0' }}>
              <AdSlot kind="leaderboard" />
            </div>
            <h2>Frequently asked questions</h2>
            <Faq faqs={calc.faqs} />
            <p className="updated">
              Last updated {UPDATED} · Written and reviewed by {AUTHOR_NAME} (software
              developer, not a licensed financial advisor) on {REVIEWED}. Formula and
              assumptions checked against standard amortization practice and the sample
              values in our <Link href="/methodology/">methodology</Link>.
            </p>
          </div>
        </section>

        <div style={{ marginTop: 28 }}>
          <AdBanner />
        </div>

        <section style={{ padding: '44px 0 0' }}>
          <div className="section-head"><span className="kicker">Keep going</span><h2>Related calculators</h2></div>
          <div className="related-grid">
            {related.map((c) => (
              <CalcCard key={c.slug} calc={c} />
            ))}
          </div>
          <div style={{ marginTop: 36 }}>
            <AdSlot kind="box" />
          </div>
        </section>
      </div>
    </>
  );
}
