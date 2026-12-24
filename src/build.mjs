// Debtvia static site generator. Run: node src/build.mjs  →  dist/
// SITE_URL is the single place to change when the real domain is purchased.
import { mkdirSync, writeFileSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CALCULATORS, CATEGORIES, DEFAULT_DEBTS } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
export const SITE_URL = 'https://www.debtvia.com'; // PLACEHOLDER — replace after domain purchase
const BRAND = 'Debtvia';
const TAGLINE = 'Loan & debt payoff calculators';
const UPDATED = 'December 24, 2026';

const ICONS = {
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
  'trending-down': '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
  'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20"/>',
  snowflake: '<path d="M12 2v20M4 6l16 12M20 6 4 18M12 2l-2.5 3M12 2l2.5 3M12 22l-2.5-3M12 22l2.5-3"/>',
  mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/>',
  car: '<path d="M5 16 6.6 9.5A2 2 0 0 1 8.5 8h7a2 2 0 0 1 1.9 1.5L19 16"/><path d="M3 16h18v4h-2.5M3 20h2.5"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/>',
  home: '<path d="m3 10.5 9-7.5 9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  shield: '<path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/><path d="m9 11.5 2 2 4-4"/>',
  zap: '<path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  calculator: '<rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
};
const icon = (name, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.calculator}</svg>`;

const logoMark = `<span class="logo-mark"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="5" r="2.4"/><path d="M7.2 17.5C11 14 13 10 16.8 6.5" stroke-dasharray="1 4.2"/></svg></span>`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function layout({ title, meta, path, body, jsonLd = [], bodyClass = '' }) {
  const url = SITE_URL + path;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(meta)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(meta)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(meta)}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/style.css">
${jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body class="${bodyClass}">
<header class="site-header">
  <div class="wrap header-in">
    <a class="logo" href="/">${logoMark}<span>${BRAND}<small>${TAGLINE}</small></span></a>
    <button class="menu-btn" aria-label="Open menu">${icon('menu', 20)}</button>
    <nav class="main-nav" aria-label="Main">
      <a href="/#calculators">Calculators</a>
      <a href="/calculators/debt-snowball-calculator/">Snowball</a>
      <a href="/calculators/mortgage-extra-payment-calculator/">Mortgage</a>
      <a href="/methodology/">Methodology</a>
      <a href="/about/">About</a>
      <a href="/saved/">Saved</a>
      <a class="nav-cta" href="/#calculators">Start calculating</a>
    </nav>
    <button class="auth-btn" id="auth-btn" type="button">Log in</button>
  </div>
</header>
<main>${body}</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="logo" href="/" style="margin-bottom:14px">${logoMark}<span>${BRAND}</span></a>
        <p>Free, accurate loan and debt payoff calculators. No sign-up, no sales pitch — just the math, shown openly.</p>
      </div>
      <div><h3>Popular</h3>
        ${CALCULATORS.filter((c) => c.popular).slice(0, 5).map((c) => `<a href="/calculators/${c.slug}/">${c.name}</a>`).join('')}
      </div>
      <div><h3>All calculators</h3>
        ${CALCULATORS.slice(5, 12).map((c) => `<a href="/calculators/${c.slug}/">${c.name}</a>`).join('')}
      </div>
      <div><h3>Company</h3>
        <a href="/about/">About</a><a href="/contact/">Contact</a><a href="/methodology/">Methodology</a>
        <a href="/privacy-policy/">Privacy Policy</a><a href="/terms/">Terms of Use</a><a href="/disclaimer/">Disclaimer</a>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 ${BRAND}. Calculators are educational estimates, not financial advice.</span>
      <span>Last updated ${UPDATED}</span>
    </div>
  </div>
</footer>
<script type="module" src="/assets/app.js"></script>
<script type="module" src="/assets/auth.js"></script>
</body>
</html>`;
}

const faqHtml = (faqs) => faqs.map(([q, a]) => `
  <div class="faq"><button aria-expanded="false">${esc(q)}${icon('chevron', 19)}</button>
  <div class="faq-a"><p>${esc(a)}</p></div></div>`).join('');

const faqLd = (faqs) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

const calcCard = (c) => `
  <a class="calc-card" href="/calculators/${c.slug}/" data-name="${esc(c.name)} ${esc(c.tagline)}" data-cat="${c.category}">
    <span class="tag${c.popular ? ' amber' : ''}">${c.popular ? 'Popular' : c.category}</span>
    <span class="icon">${icon(c.icon, 23)}</span>
    <h3>${c.name}</h3><p>${c.tagline}</p>
    <span class="go">Calculate ${icon('arrow', 16)}</span>
  </a>`;

/* ---------------- Home ---------------- */
function homePage() {
  const homeFaqs = [
    ['Are Debtvia calculators really free?', 'Yes. Every calculator is free, needs no account, and runs entirely in your browser — your numbers are never sent to a server. The site is supported by advertising.'],
    ['How accurate are the results?', 'The calculators use standard amortization math — the same formulas lenders use — and are covered by automated tests. Results are estimates: variable rates, fees, taxes and payment timing can move real-world figures slightly. See our Methodology page for the exact formulas.'],
    ['Which payoff method is best: snowball or avalanche?', 'Avalanche (highest rate first) always costs the least interest. Snowball (smallest balance first) gives quicker wins, which helps many people stay motivated. Both calculators show the other method\u2019s cost so you can compare on your own debts.'],
    ['Do you give financial advice?', 'No. Debtvia provides educational calculators and explanations, not personal financial advice. For decisions about your specific situation, consider a qualified financial professional.'],
  ];
  const body = `
  <div class="hero"><div class="wrap hero-grid">
    <div>
      <span class="eyebrow">${icon('zap', 14)} Free · No sign-up · Instant results</span>
      <h1>Find your fastest <span class="hl">way out of debt</span></h1>
      <p class="lead">Twelve precise calculators for loans, credit cards, mortgages and refinancing. See your debt-free date, the interest you will pay, and exactly how extra payments change both.</p>
      <div class="search-box">${icon('search', 20)}
        <input id="calc-search" type="search" placeholder="Search calculators — try “snowball” or “mortgage”" aria-label="Search calculators">
        <a class="btn btn-sm" href="#calculators">Browse</a>
      </div>
      <div class="hero-note">
        <span>${icon('check', 15)} Math shown openly</span>
        <span>${icon('check', 15)} Runs in your browser</span>
        <span>${icon('check', 15)} Downloadable schedules</span>
      </div>
    </div>
    <div class="hero-card">
      <h3>What extra principal can do</h3>
      <p class="small" style="color:#93a8c2">Example: $340,000 mortgage at 6.75%, 28 years left</p>
      <div class="hero-stat"><span>Extra payment</span><b>$300/mo</b></div>
      <div class="hero-stat"><span>Interest saved</span><b>≈ $129,000</b></div>
      <div class="hero-stat"><span>Mortgage-free</span><b>≈ 7 years early</b></div>
      <a class="btn" style="margin-top:18px" href="/calculators/mortgage-extra-payment-calculator/">Try it with your numbers ${icon('arrow', 17)}</a>
    </div>
  </div></div>

  <section id="calculators"><div class="wrap">
    <div class="section-head">
      <h2>All calculators</h2>
      <p>Pick a tool, move the sliders, and watch the payoff date move. Every calculator explains its formula and shows a worked example.</p>
    </div>
    <div class="chips" style="margin-bottom:26px">
      ${CATEGORIES.map((c, i) => `<button class="chip${i === 0 ? ' active' : ''}" data-cat="${c}">${c}</button>`).join('')}
    </div>
    <div class="calc-grid">${CALCULATORS.map(calcCard).join('')}</div>
    <div class="no-results" id="no-results"><h3>No calculator matches that search</h3><p>Try “payoff”, “mortgage”, “refinance” or clear the category filter.</p></div>
  </div></section>

  <section style="padding-top:0"><div class="wrap">
    <div class="trust-band">
      <h2>Built to be checked, not just believed</h2>
      <p style="color:#a9bcd4;max-width:44em">Finance tools should show their work. Ours do — every formula, assumption and limitation is published, and the math is verified by automated tests.</p>
      <div class="trust-grid">
        <div class="trust-item"><span class="icon">${icon('eye', 21)}</span><h3>Open methodology</h3><p>Exact formulas and assumptions on every calculator and on our <a href="/methodology/" style="color:#2fe0a0">Methodology page</a>. No black boxes.</p></div>
        <div class="trust-item"><span class="icon">${icon('shield', 21)}</span><h3>Private by design</h3><p>Calculations happen in your browser. Balances and rates you enter are never uploaded or stored.</p></div>
        <div class="trust-item"><span class="icon">${icon('calculator', 21)}</span><h3>Tested math</h3><p>Payment, payoff, snowball/avalanche and refinance calculations are covered by an automated test suite against known values.</p></div>
      </div>
    </div>
  </div></section>

  <section style="padding-top:0"><div class="wrap">
    <div class="section-head"><h2>Common questions</h2></div>
    <div class="content">${faqHtml(homeFaqs)}</div>
  </div></section>`;
  return layout({
    title: `${BRAND} — Loan & Debt Payoff Calculators`,
    meta: 'Free loan and debt payoff calculators: credit card payoff, debt snowball & avalanche, mortgage extra payment, refinance break-even, amortization and more. Instant, private, no sign-up.',
    path: '/', body,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, url: SITE_URL + '/', description: TAGLINE },
      { '@context': 'https://schema.org', '@type': 'Organization', name: BRAND, url: SITE_URL + '/' },
      faqLd(homeFaqs),
    ],
  });
}

/* ---------------- Calculator pages ---------------- */
function calcPage(c) {
  const related = CALCULATORS.filter((x) => x.slug !== c.slug)
    .sort((a, b) => (b.category === c.category) - (a.category === c.category)).slice(0, 3);
  const config = { slug: c.slug, fields: c.fields, ...(c.debts ? { defaultDebts: DEFAULT_DEBTS } : {}) };
  const body = `
  <div class="page-hero"><div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span>/</span> <a href="/#calculators">Calculators</a> <span>/</span> <span>${c.name}</span></nav>
    <h1>${c.name}</h1>
    <p class="lead">${c.lead}</p>
  </div></div>
  <div class="wrap calc-shell">
    <div class="calc-layout">
      <div class="panel">
        <h2>Your numbers</h2>
        <p class="panel-sub">Results update instantly as you type or drag.</p>
        <div id="fields"></div>
        <div class="error-box" id="calc-error" role="alert"></div>
      </div>
      <div class="panel results-panel" aria-live="polite">
        <h2>Your result</h2>
        <p class="panel-sub">Estimate based on the numbers on the left.</p>
        <div class="headline-label" id="headline-label">Result</div>
        <div class="headline-num" id="headline">—</div>
        <div class="headline-sub" id="headline-sub"></div>
        <div class="result-grid" id="result-grid"></div>
        <div id="verdict"></div>
        <div id="chart-slot"></div>
        <div class="result-actions">
          <button class="btn btn-sm" id="save-calc" type="button">Save calculation</button>
          <button class="btn btn-sm btn-dark" id="copy-link" type="button">Copy share link</button>
          <button class="btn btn-sm btn-dark" id="download-csv" type="button">Download CSV</button>
          <button class="btn btn-sm btn-dark" id="print-btn" type="button">Print</button>
        </div>
      </div>
    </div>
    <div id="table-slot"></div>

    <section style="padding:52px 0 0"><div class="content">
      <h2>How this calculator works</h2>
      ${c.how.map((p) => `<p>${p}</p>`).join('')}
      <div class="formula">${esc(c.formula)}</div>
      <div class="example"><h3>Worked example</h3><p>${c.example}</p></div>
      <h2>Frequently asked questions</h2>
      ${faqHtml(c.faqs)}
      <div class="disclaimer-note"><strong>Important:</strong> This calculator provides educational estimates using standard amortization formulas. It is not financial advice, and actual lender figures may differ due to fees, taxes, variable rates and payment timing. See our <a href="/methodology/">methodology</a> and <a href="/disclaimer/">disclaimer</a>.</div>
      <p class="updated">Last updated ${UPDATED} · Formula and assumptions reviewed against standard amortization practice.</p>
    </div></section>

    <section style="padding:44px 0 0">
      <div class="section-head"><h2>Related calculators</h2></div>
      <div class="related-grid">${related.map(calcCard).join('')}</div>
    </section>
  </div>
  <script type="application/json" id="calc-config">${JSON.stringify(config)}</script>`;
  return layout({
    title: `${c.title} | ${BRAND}`, meta: c.meta, path: `/calculators/${c.slug}/`, body,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'WebApplication', name: c.name, url: `${SITE_URL}/calculators/${c.slug}/`,
        applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: c.meta },
      faqLd(c.faqs),
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
        { '@type': 'ListItem', position: 2, name: 'Calculators', item: SITE_URL + '/#calculators' },
        { '@type': 'ListItem', position: 3, name: c.name, item: `${SITE_URL}/calculators/${c.slug}/` },
      ]},
    ],
  });
}

/* ---------------- Static pages ---------------- */
const STATIC = {
  about: {
    title: 'About Debtvia', meta: 'Debtvia builds free, transparent loan and debt payoff calculators. Learn who we are, how the calculators work, and how the site is funded.',
    body: `<h1>About Debtvia</h1>
    <p class="lead">Debtvia exists for one reason: people make better money decisions when they can see the real numbers — the payoff date, the total interest, and what one extra payment actually changes.</p>
    <h2>What we build</h2>
    <p>We build free calculators for the most common borrowing decisions: paying off loans and credit cards, choosing a debt payoff strategy, refinancing, and understanding amortization. Every tool shows its formula, a worked example, and its limitations in plain language.</p>
    <h2>How we work</h2>
    <ul>
      <li><strong>Transparent math.</strong> Formulas and assumptions are published on our <a href="/methodology/">Methodology page</a> and beside every calculator.</li>
      <li><strong>Tested calculations.</strong> The finance engine behind the site is covered by automated tests checked against known amortization values.</li>
      <li><strong>Private by design.</strong> Calculations run in your browser. The balances and rates you enter never leave your device.</li>
      <li><strong>No invented expertise.</strong> We are a tools publisher, not financial advisors, and we say so plainly. Nothing here is personal financial advice.</li>
    </ul>
    <h2>How the site is funded</h2>
    <p>Debtvia is free to use and supported by advertising. Ads never change calculator results, and we do not sell your data. If we ever add affiliate links, they will be clearly labeled.</p>
    <h2>Corrections</h2>
    <p>Found an error in a formula or an explanation? Tell us via the <a href="/contact/">contact page</a>. Accuracy matters more than pride — we fix mistakes and note the update date on the page.</p>`,
  },
  contact: {
    title: 'Contact Debtvia', meta: 'Contact Debtvia about calculator errors, suggestions, or anything else. We read every message.',
    body: `<h1>Contact us</h1>
    <p class="lead">Spotted a wrong number, want a new calculator, or have a question about how a formula works? We read every message.</p>
    <h2>Email</h2>
    <p><a href="mailto:hello@debtvia.com">hello@debtvia.com</a></p>
    <p>For calculator errors, please include the calculator name, the numbers you entered, and the result you expected — that lets us reproduce and fix the issue quickly.</p>
    <h2>What we cannot do</h2>
    <p>We cannot provide personal financial advice, review your loan documents, or contact lenders on your behalf. For advice about your specific situation, a qualified financial professional or a non-profit credit counselor is the right call.</p>`,
  },
  methodology: {
    title: 'Methodology — How Debtvia Calculators Work', meta: 'The exact formulas, assumptions and limitations behind every Debtvia calculator: amortization, payoff simulation, snowball, avalanche and refinance break-even.',
    body: `<h1>Methodology</h1>
    <p class="lead">Every Debtvia calculator uses standard, published amortization mathematics. This page documents the formulas, assumptions and limitations so anyone can check our work.</p>
    <h2>Core formula</h2>
    <p>For a fixed-rate loan, the monthly payment is:</p>
    <div class="formula">Payment = P × r ÷ (1 − (1 + r)^−n)\nP = principal, r = APR ÷ 1200, n = number of monthly payments</div>
    <p>Payoff simulations then step month by month: interest for the month is balance × r, the rest of the payment reduces principal, and the process repeats until the balance reaches zero. Extra payments and lump sums are applied entirely to principal.</p>
    <h2>Debt snowball &amp; avalanche</h2>
    <p>Minimum payments are made on every debt. All extra money — plus the freed payments of cleared debts — attacks one target debt: the smallest balance (snowball) or the highest APR (avalanche). The monthly total stays constant until all debts are cleared.</p>
    <h2>Refinance break-even</h2>
    <div class="formula">Break-even months = Closing costs ÷ Monthly payment saving\nLifetime saving = Old total interest − New total interest − Closing costs</div>
    <p>Both figures are always shown, because a lower payment from a longer term can hide higher lifetime cost.</p>
    <h2>Assumptions</h2>
    <ul>
      <li>Fixed interest rates for the life of the loan.</li>
      <li>Payments made on time, monthly (or every two weeks for the biweekly calculator).</li>
      <li>No lender fees, penalties, taxes or insurance unless a calculator has a specific field for them.</li>
      <li>Credit card interest approximated monthly (balance × APR ÷ 12); issuers use average daily balance, so statement figures may differ by a few dollars.</li>
      <li>Auto loan sales tax applied to price minus trade-in, matching most US states.</li>
    </ul>
    <h2>Verification</h2>
    <p>The calculation engine is covered by automated tests against known values (for example, a $300,000 loan at 6% over 30 years must produce a $1,798.65 payment). Tests also verify that avalanche never costs more interest than snowball on the same debts, and that payments below monthly interest are rejected with an explanation instead of a misleading result.</p>
    <h2>Limitations</h2>
    <p>Results are educational estimates, not lender quotes. Variable rates, payment timing, fees and taxes will move real figures. Always confirm payoff amounts with your lender before making final payments.</p>`,
  },
  'privacy-policy': {
    title: 'Privacy Policy', meta: 'Debtvia privacy policy: calculators run in your browser, what data is collected, cookies, advertising and your choices.',
    body: `<h1>Privacy Policy</h1>
    <p class="updated">Last updated ${UPDATED}</p>
    <h2>The short version</h2>
    <p>Debtvia calculators run entirely in your browser. The balances, rates and payments you enter are never sent to our servers, stored, or shared. We do not require accounts.</p>
    <h2>Information collected automatically</h2>
    <p>Like most websites, our hosting and analytics providers may collect standard technical data such as IP address, browser type, pages visited and referring pages. This is used in aggregate to understand traffic and keep the site working.</p>
    <h2>Accounts and saved calculations (optional)</h2>
    <p>Calculators work fully without an account. If you choose to create one, sign-in is provided by Google Firebase Authentication (Google sign-in or email and password). Calculations you explicitly save are stored in Google Cloud Firestore under your account ID and are only accessible to you, enforced by security rules. We store the calculator type, the inputs you saved, the result headline and a timestamp — nothing else. You can delete any saved calculation at any time from the Saved page. We do not sell this data or use it for advertising.</p>
    <h2>Cookies and advertising</h2>
    <p>This site may display advertising served by third-party ad networks, including Google AdSense. These networks may use cookies to serve ads based on your visits to this and other websites. You can opt out of personalized advertising through Google Ads Settings, and control cookies in your browser settings.</p>
    <h2>What we do not do</h2>
    <ul><li>We do not sell personal information.</li><li>We do not store the financial figures you enter into calculators unless you log in and explicitly save a calculation.</li><li>We do not send marketing email — there is no sign-up.</li></ul>
    <h2>Third-party links</h2>
    <p>Pages may link to external sites with their own privacy policies. We are not responsible for their practices.</p>
    <h2>Contact</h2>
    <p>Privacy questions: <a href="mailto:hello@debtvia.com">hello@debtvia.com</a>.</p>`,
  },
  terms: {
    title: 'Terms of Use', meta: 'Terms of use for Debtvia calculators: educational estimates, acceptable use, and liability limitations.',
    body: `<h1>Terms of Use</h1>
    <p class="updated">Last updated ${UPDATED}</p>
    <h2>Educational estimates only</h2>
    <p>Debtvia calculators and content are provided for general educational purposes. They are not financial, tax, legal or investment advice, and using them does not create an advisor–client relationship. Confirm all figures with your lender or a qualified professional before acting.</p>
    <h2>Accuracy</h2>
    <p>We work to keep formulas correct and test them automatically, but we do not guarantee that results match any lender's figures. Rates, fees, taxes and terms vary. The site is provided “as is” without warranties of any kind.</p>
    <h2>Acceptable use</h2>
    <p>You may use the calculators freely for personal and educational purposes, including printing and downloading your schedules. You may not scrape the site at a volume that degrades service, misrepresent results as lender quotes, or use the Debtvia name or logo to imply endorsement.</p>
    <h2>Liability</h2>
    <p>To the maximum extent permitted by law, Debtvia is not liable for losses arising from decisions made using these calculators.</p>
    <h2>Changes</h2>
    <p>We may update these terms; the date above shows the latest revision.</p>`,
  },
  disclaimer: {
    title: 'Disclaimer', meta: 'Debtvia disclaimer: calculators are educational estimates, not financial advice. Verify figures with your lender.',
    body: `<h1>Disclaimer</h1>
    <p class="lead">Debtvia is a calculator publisher, not a financial advisor, lender or broker.</p>
    <p>All results are estimates based on the numbers you enter and the standard formulas documented in our <a href="/methodology/">methodology</a>. They do not account for every fee, tax, rate change or lender policy that may apply to your situation.</p>
    <p>Nothing on this site is a recommendation to take, refinance or pay off any specific loan. Before making financial decisions, consider speaking with a qualified financial professional, and always confirm payoff amounts, rates and fees directly with your lender.</p>
    <p>If advertising or affiliate links appear on the site, they do not influence calculator results.</p>`,
  },
};

function staticPage(slug, page) {
  const body = `<div class="page-hero" style="padding-bottom:56px"><div class="wrap">
    <nav class="crumbs"><a href="/">Home</a> <span>/</span> <span>${page.title.replace(' Debtvia', '')}</span></nav>
  </div></div>
  <section style="padding-top:44px"><div class="wrap"><div class="content">${page.body}</div></div></section>`;
  return layout({ title: `${page.title} | ${BRAND}`, meta: page.meta, path: `/${slug}/`, body });
}

/* ---------------- Build ---------------- */
rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, 'assets'), { recursive: true });
for (const f of ['style.css', 'app.js', 'finance.js', 'auth.js', 'firebase-config.js', 'og.png']) {
  const src = join(ROOT, 'assets', f);
  if (existsSync(src)) copyFileSync(src, join(DIST, 'assets', f));
}
writeFileSync(join(DIST, 'assets', 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#00794d"/><circle cx="17" cy="47" r="6" fill="none" stroke="#fff" stroke-width="5"/><circle cx="47" cy="17" r="6" fill="none" stroke="#fff" stroke-width="5"/><path d="M22 42C31 35 34 29 42 22" fill="none" stroke="#2fe0a0" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 9"/></svg>`);

const urls = ['/'];
writeFileSync(join(DIST, 'index.html'), homePage());
for (const c of CALCULATORS) {
  const dir = join(DIST, 'calculators', c.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), calcPage(c));
  urls.push(`/calculators/${c.slug}/`);
}
for (const [slug, page] of Object.entries(STATIC)) {
  const dir = join(DIST, slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), staticPage(slug, page));
  urls.push(`/${slug}/`);
}
mkdirSync(join(DIST, 'saved'), { recursive: true });
writeFileSync(join(DIST, 'saved', 'index.html'), layout({
  title: `My Saved Calculations | ${BRAND}`,
  meta: 'Your saved Debtvia calculations. Log in to reopen, rename or delete saved loan and debt scenarios.',
  path: '/saved/',
  body: `<div class="page-hero" style="padding-bottom:56px"><div class="wrap">
    <nav class="crumbs"><a href="/">Home</a> <span>/</span> <span>Saved calculations</span></nav>
    <h1>My saved calculations</h1>
    <p class="lead">Scenarios you saved to your account. They are private — only you can see them.</p>
  </div></div>
  <section style="padding-top:44px"><div class="wrap"><div id="saved-list" style="max-width:860px"></div></div></section>`,
}));
urls.push('/saved/');
writeFileSync(join(DIST, '404.html'), layout({
  title: `Page not found | ${BRAND}`, meta: 'The page you are looking for does not exist. Browse Debtvia loan and debt payoff calculators.',
  path: '/404.html',
  body: `<section><div class="wrap" style="text-align:center;padding:40px 0">
    <h1>That page took a wrong turn</h1>
    <p class="lead" style="margin:16px auto 28px">The page does not exist — but your fastest way out of debt is right here.</p>
    <a class="btn" href="/#calculators">Browse calculators</a></div></section>`,
}));
writeFileSync(join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>2026-12-24</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`Built ${urls.length} pages + 404 → dist/  (SITE_URL=${SITE_URL})`);
