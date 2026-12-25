import type { Metadata } from 'next';
import { AdSlot } from '@/components/AdBanner';
import Link from 'next/link';
import { AUTHOR_GITHUB, AUTHOR_LINKEDIN, AUTHOR_NAME, AUTHOR_ROLE, BRAND, REVIEWED } from '@/lib/site';
import { AUTHOR_JSON_LD, pageMetadata } from '@/lib/seo';
import StaticPage from '@/components/StaticPage';
import AuthorByline from '@/components/AuthorByline';

export const metadata: Metadata = pageMetadata({
  title: `About ${BRAND}`,
  meta: 'Debtvia is built by Ahsan Ali, a software developer. Free, transparent loan and debt payoff calculators — who builds them, how they work, and how the site is funded.',
  path: '/about/',
});

export default function AboutPage() {
  return (
    <StaticPage crumb="About">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(AUTHOR_JSON_LD) }}
      />
      <h1>About Debtvia</h1>
      <AuthorByline verb="Built and maintained by" />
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
      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <h2>Who builds Debtvia</h2>
      <p>
        Debtvia is built and maintained by <strong>{AUTHOR_NAME}</strong>, a {AUTHOR_ROLE.replace('Software','software')}.
        He designs and codes every calculator on this site. The formulas are not invented here —
        they are the standard amortization mathematics lenders use, published in full on our{' '}
        <Link href="/methodology/">Methodology page</Link> and checked by automated tests against
        known values. To be clear about limits: Ahsan is a software developer, not a licensed
        financial advisor, and Debtvia does not claim finance credentials it does not have. That is
        exactly why every tool shows its formula, assumptions and limitations — so you can verify
        the numbers instead of taking anyone&rsquo;s word for them. You can find him on{' '}
        <a href={AUTHOR_LINKEDIN} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>{' '}
        and{' '}
        <a href={AUTHOR_GITHUB} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        .
      </p>
      <h2>About the author</h2>
      <p>
        {AUTHOR_NAME} is a {AUTHOR_ROLE.replace('Software', 'software')} who builds web
        applications with JavaScript, React, Node.js, Express and MongoDB. Debtvia is his
        independent project: he writes the calculator code, the explanations and the worked
        examples, and he reviews every formula against standard amortization mathematics
        before it is published. He is <strong>not a licensed financial advisor</strong>, holds
        no finance certification, and does not give personal financial advice — Debtvia is a
        calculation tool with published formulas, not an advisory service. That limit is
        stated on purpose: the numbers here should be checked against the formula shown on
        each page and confirmed with your lender, not trusted because of a credential.
      </p>
      <p>
        There is no separate external reviewer. Review means: each calculator is checked
        against independently recomputed sample values and known loan-payment figures, the
        automated test suite must pass, and the review date above is updated when content
        changes. If you spot an error, the corrections route below reaches {AUTHOR_NAME}{' '}
        directly.
      </p>
      <div style={{ margin: '28px 0' }}><AdSlot kind="leaderboard" /></div>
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
      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <h2>Corrections</h2>
      <p>
        Found an error in a formula or an explanation? Tell {AUTHOR_NAME} via the{' '}
        <Link href="/contact/">contact page</Link>. Accuracy matters more than pride — mistakes
        are fixed and the review date on this page is updated. Content last reviewed {REVIEWED}.
      </p>
    </StaticPage>
  );
}
