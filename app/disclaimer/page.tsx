import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import StaticPage from '@/components/StaticPage';
import { AdSlot } from '@/components/AdBanner';

export const metadata: Metadata = pageMetadata({
  title: `Disclaimer | ${BRAND}`,
  meta: 'Debtvia disclaimer: calculators are educational estimates, not financial advice. Verify figures with your lender.',
  path: '/disclaimer/',
});

export default function DisclaimerPage() {
  return (
    <StaticPage crumb="Disclaimer">
      <h1>Disclaimer</h1>
      <p className="lead">
        Debtvia is a calculator publisher, not a financial advisor, lender or broker.
      </p>
      <p>
        <strong>Important:</strong> These calculators provide educational estimates using
        standard amortization formulas. They are not financial advice, and actual lender
        figures may differ due to fees, taxes, variable rates and payment timing.
      </p>
      <p>
        All results are estimates based on the numbers you enter and the standard formulas
        documented in our <Link href="/methodology/">methodology</Link>. They do not account for
        every fee, tax, rate change or lender policy that may apply to your situation.
      </p>
      <p>
        Nothing on this site is a recommendation to take, refinance or pay off any specific loan.
        Before making financial decisions, consider speaking with a qualified financial
        professional, and always confirm payoff amounts, rates and fees directly with your lender.
      </p>
      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <p>
        If advertising or affiliate links appear on the site, they do not influence calculator
        results.
      </p>
    </StaticPage>
  );
}
