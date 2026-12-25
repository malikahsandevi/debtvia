import type { Metadata } from 'next';
import { AdSlot } from '@/components/AdBanner';
import { BRAND, UPDATED } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import StaticPage from '@/components/StaticPage';

export const metadata: Metadata = pageMetadata({
  title: `Terms of Use | ${BRAND}`,
  meta: 'Terms of use for Debtvia calculators: educational estimates, acceptable use, and liability limitations.',
  path: '/terms/',
});

export default function TermsPage() {
  return (
    <StaticPage crumb="Terms of Use">
      <h1>Terms of Use</h1>
      <p className="updated">Last updated {UPDATED}</p>
      <h2>Educational estimates only</h2>
      <p>
        Debtvia calculators and content are provided for general educational purposes. They are
        not financial, tax, legal or investment advice, and using them does not create an
        advisor–client relationship. Confirm all figures with your lender or a qualified
        professional before acting.
      </p>
      <h2>Accuracy</h2>
      <p>
        We work to keep formulas correct and test them automatically, but we do not guarantee
        that results match any lender&apos;s figures. Rates, fees, taxes and terms vary. The site
        is provided “as is” without warranties of any kind.
      </p>
      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <h2>Acceptable use</h2>
      <p>
        You may use the calculators freely for personal and educational purposes, including
        printing your schedules. You may not scrape the site at a volume that
        degrades service, misrepresent results as lender quotes, or use the Debtvia name or logo
        to imply endorsement.
      </p>
      <h2>Liability</h2>
      <p>
        To the maximum extent permitted by law, Debtvia is not liable for losses arising from
        decisions made using these calculators.
      </p>
      <div style={{ margin: '28px 0' }}><AdSlot kind="leaderboard" /></div>
      <h2>Changes</h2>
      <p>We may update these terms; the date above shows the latest revision.</p>
    </StaticPage>
  );
}
