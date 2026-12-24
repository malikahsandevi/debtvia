import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import StaticPage from '@/components/StaticPage';

export const metadata: Metadata = pageMetadata({
  title: `About ${BRAND} | ${BRAND}`,
  meta: 'Debtvia builds free, transparent loan and debt payoff calculators. Learn who we are, how the calculators work, and how the site is funded.',
  path: '/about/',
});

export default function AboutPage() {
  return (
    <StaticPage crumb="About">
      <h1>About Debtvia</h1>
      <p className="lead">
        Debtvia exists for one reason: people make better money decisions when they can see the
        real numbers — the payoff date, the total interest, and what one extra payment actually
        changes.
      </p>
      <h2>What we build</h2>
      <p>
        We build free calculators for the most common borrowing decisions: paying off loans and
        credit cards, choosing a debt payoff strategy, refinancing, and understanding
        amortization. Every tool shows its formula, a worked example, and its limitations in
        plain language.
      </p>
      <h2>How we work</h2>
      <ul>
        <li>
          <strong>Transparent math.</strong> Formulas and assumptions are published on our{' '}
          <Link href="/methodology/">Methodology page</Link> and beside every calculator.
        </li>
        <li>
          <strong>Tested calculations.</strong> The finance engine behind the site is covered by
          automated tests checked against known amortization values.
        </li>
        <li>
          <strong>Private by design.</strong> Calculations run in your browser. The balances and
          rates you enter never leave your device.
        </li>
        <li>
          <strong>No invented expertise.</strong> We are a tools publisher, not financial
          advisors, and we say so plainly. Nothing here is personal financial advice.
        </li>
      </ul>
      <h2>How the site is funded</h2>
      <p>
        Debtvia is free to use and supported by advertising. Ads never change calculator results,
        and we do not sell your data. If we ever add affiliate links, they will be clearly
        labeled.
      </p>
      <h2>Corrections</h2>
      <p>
        Found an error in a formula or an explanation? Tell us via the{' '}
        <Link href="/contact/">contact page</Link>. Accuracy matters more than pride — we fix
        mistakes and note the update date on the page.
      </p>
    </StaticPage>
  );
}
