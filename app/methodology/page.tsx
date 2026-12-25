import type { Metadata } from 'next';
import { AdSlot } from '@/components/AdBanner';
import { AUTHOR_NAME, BRAND, REVIEWED } from '@/lib/site';
import { AUTHOR_JSON_LD, pageMetadata } from '@/lib/seo';
import StaticPage from '@/components/StaticPage';
import AuthorByline from '@/components/AuthorByline';

export const metadata: Metadata = pageMetadata({
  title: `Methodology — How Debtvia Calculators Work | ${BRAND}`,
  meta: 'The exact formulas, assumptions and limitations behind every Debtvia calculator: amortization, payoff simulation, snowball, avalanche and refinance break-even.',
  path: '/methodology/',
});

export default function MethodologyPage() {
  return (
    <StaticPage crumb="Methodology">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(AUTHOR_JSON_LD) }}
      />
      <h1>Methodology</h1>
      <AuthorByline verb="Written by" />
      <p className="lead">
        Every Debtvia calculator uses standard, published amortization mathematics. This page
        documents the formulas, assumptions and limitations so anyone can check our work.
      </p>
      <h2>Core formula</h2>
      <p>For a fixed-rate loan, the monthly payment is:</p>
      <div className="formula" style={{ whiteSpace: 'pre-line' }}>
        {'Payment = P × r ÷ (1 − (1 + r)^−n)\nP = principal, r = APR ÷ 1200, n = number of monthly payments'}
      </div>
      <p>
        Payoff simulations then step month by month: interest for the month is balance × r, the
        rest of the payment reduces principal, and the process repeats until the balance reaches
        zero. Extra payments and lump sums are applied entirely to principal.
      </p>
      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <h2>Debt snowball &amp; avalanche</h2>
      <p>
        Minimum payments are made on every debt. All extra money — plus the freed payments of
        cleared debts — attacks one target debt: the smallest balance (snowball) or the highest
        APR (avalanche). The monthly total stays constant until all debts are cleared.
      </p>
      <h2>Refinance break-even</h2>
      <div className="formula" style={{ whiteSpace: 'pre-line' }}>
        {'Break-even months = Closing costs ÷ Monthly payment saving\nLifetime saving = Old total interest − New total interest − Closing costs'}
      </div>
      <p>
        Both figures are always shown, because a lower payment from a longer term can hide higher
        lifetime cost.
      </p>
      <div style={{ margin: '28px 0' }}><AdSlot kind="leaderboard" /></div>
      <h2>Assumptions</h2>
      <ul>
        <li>Fixed interest rates for the life of the loan.</li>
        <li>Payments made on time, monthly (or every two weeks for the biweekly calculator).</li>
        <li>No lender fees, penalties, taxes or insurance unless a calculator has a specific field for them.</li>
        <li>Credit card interest approximated monthly (balance × APR ÷ 12); issuers use average daily balance, so statement figures may differ by a few dollars.</li>
        <li>Auto loan sales tax applied to price minus trade-in, matching most US states.</li>
      </ul>
      <h2>Verification</h2>
      <p>
        The calculation engine is covered by automated tests against known values (for example, a
        $300,000 loan at 6% over 30 years must produce a $1,798.65 payment and $347,515 of
        total interest; a $200,000 loan at 6% over 30 years must produce $1,199.10). Every
        calculator&rsquo;s worked example is also recomputed independently of the site code
        and compared with the engine — sample inputs, expected results and the match are
        recorded in the project&rsquo;s verification notes, and any mismatch blocks release.
        Tests also verify that avalanche never costs more interest than snowball on the same
        debts, and that payments below monthly interest are rejected with an explanation
        instead of a misleading result. Review is by {AUTHOR_NAME}, the site&rsquo;s author
        (a software developer, not a licensed financial advisor); there is no external
        finance reviewer, and none is claimed. Last reviewed {REVIEWED}.
      </p>
      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <h2>Limitations</h2>
      <p>
        Results are educational estimates, not lender quotes. Variable rates, payment timing,
        fees and taxes will move real figures. Always confirm payoff amounts with your lender
        before making final payments.
      </p>
    </StaticPage>
  );
}
