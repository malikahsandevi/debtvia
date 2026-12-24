# Debtvia — Loan & Debt Payoff Calculators

A free personal-finance calculator website for a US audience, built to earn
through Google AdSense first and affiliate offers later. **Frontend only:**
no own backend, no server, no database of ours. All math runs in the
browser. Optional accounts use **Firebase** (Auth + Firestore) directly
from the browser SDK.

**Brand:** Debtvia (debt + via — the path out of debt).
Tagline: *Loan & debt payoff calculators.*

**Domain candidates** (availability NOT confirmed — check at purchase time;
buying a domain needs Ahsan's approval and payment):
`debtvia.com` · `getdebtvia.com` · `debtvia.io`

## What's inside

12 calculators, each its own SEO page with formula, worked example, FAQs,
chart, schedule table, CSV download, print view and shareable URL:

Loan Payoff · Extra Payment · Credit Card Payoff · Debt Snowball ·
Debt Avalanche · Refinance Break-Even · Car Loan Refinance ·
Mortgage Extra Payment · Biweekly Mortgage · Amortization ·
Personal Loan · Auto Loan

Plus: home with search/filter, About, Contact, Methodology, Privacy
Policy, Terms, Disclaimer, Saved Calculations page, 404, sitemap, robots.

Login is **optional**. Calculators work fully without an account (important
for SEO and AdSense). Logged-in users can save calculations to Firestore
under their own user ID and reopen / rename / delete them.

## Project structure

```
assets/            style.css, app.js (UI), finance.js (math engine),
                   auth.js (Firebase login + saved), firebase-config.js,
                   og.png
src/content.mjs    calculator catalogue: fields, copy, FAQs
src/build.mjs      static site generator (SITE_URL lives here)
tests/             automated math tests (node --test)
dist/              generated deployable site (what gets hosted)
firestore.rules    owner-only Firestore security rules
firebase.json      Firebase Hosting + Firestore config
screenshots/       verification screenshots (not deployed, not in git)
```

## Run locally

```bash
node src/build.mjs                      # generate dist/
node --test tests/finance.test.mjs      # math tests (17 tests)
python3 -m http.server 8931 --directory dist
# open http://localhost:8931
```

No dependencies to install. Node 18+ is enough for build + tests.

## Before going live (owner steps)

1. **Buy the domain** (candidates above). Then set `SITE_URL` in
   `src/build.mjs` to the real domain and rebuild — canonicals, Open Graph,
   sitemap and robots all update from that one line. The current value
   `https://www.debtvia.com` is a placeholder.
2. **Create the mailbox** `hello@<domain>` (or a forwarding alias) — the
   Contact and Privacy pages point to it.
3. **Firebase setup** (below) if accounts should be live at launch.
   Without it, the site still works; the Log in button shows
   "Accounts coming soon".

## Firebase setup (accounts + saved calculations)

The code is already wired. Only console steps remain:

1. Go to https://console.firebase.google.com → **Add project** → name it
   `debtvia` (Analytics optional).
2. In the project, click the **Web** icon (`</>`) → register app
   `debtvia-web`. Copy the `firebaseConfig` object shown.
3. Paste those values into `assets/firebase-config.js`, replacing every
   `YOUR_...` placeholder. Rebuild (`node src/build.mjs`).
   - The Firebase web `apiKey` is a **public identifier, not a secret**.
     Security comes from Firestore rules + authorized domains.
4. **Authentication** → Get started → enable **Google** and
   **Email/Password** providers.
5. **Authentication → Settings → Authorized domains** → add your real
   domain (and the `*.vercel.app` / `*.pages.dev` preview domain while
   testing).
6. **Firestore Database** → Create database → production mode →
   pick a US region (e.g. `nam5` / `us-central`).
7. **Firestore → Rules** → paste the contents of `firestore.rules` →
   Publish. This makes saved calculations readable/writable only by
   their owner (`request.auth.uid == userId`).
8. Test: open the site, Log in with Google, save a calculation, check it
   appears under **Saved**, reopen and delete it.

Free tier (Spark plan) is enough for a long time: Auth is free, and
Firestore's free quota covers far more saved calculations than a new site
will see.

## Deploy (static hosting — pick one)

The deployable output is `dist/`. Build command everywhere:
`node src/build.mjs` · Output directory: `dist`.

- **Cloudflare Pages** (recommended, free, fast): Workers & Pages →
  Create → Pages → Connect the GitHub repo → build command
  `node src/build.mjs`, output `dist` → add custom domain.
- **Vercel:** Add New Project → import the GitHub repo → Framework preset
  "Other" → build command `node src/build.mjs`, output directory `dist`
  → add custom domain.
- **Firebase Hosting:** `npm i -g firebase-tools`, `firebase login`,
  `firebase use <project-id>`, then `node src/build.mjs && firebase deploy`.
  (`firebase.json` is already configured for `dist/`.)

After the domain is connected, force HTTPS and redirect the non-www /
www variant to one canonical host.

## Search Console + AdSense sequence

1. Deploy on the real domain first — AdSense and Search Console need the
   live site, not a preview URL.
2. **Google Search Console:** add the domain property, verify via DNS TXT,
   submit `https://<domain>/sitemap.xml`, then request indexing for the
   home page and the 12 calculator pages.
3. Let the site collect a few weeks of real usage. Check Search Console
   for impressions/queries; fix any coverage errors.
4. **AdSense:** apply at https://adsense.google.com with the live domain.
   The site already has the pages reviewers look for (About, Contact,
   Privacy, Terms, Disclaimer, Methodology) and original tool content.
   Approval is Google's decision and is never guaranteed; thin or
   duplicate content is the usual rejection reason, which is why every
   calculator page carries unique explanations and examples.
5. After approval: add the AdSense script, place ads away from calculator
   controls (never next to buttons users must click), add `ads.txt` with
   the publisher ID Google gives you, and re-check Core Web Vitals.
6. Affiliate offers (loan/credit marketplaces) come only after real
   traffic exists, must be clearly labeled, and must never change
   calculator results.

No earnings are promised anywhere in this plan. Finance keywords pay well
per click, but ranking takes months of consistent work.

## SEO plan — first 90 days

Strategy: long-tail first. Head terms like "mortgage calculator"
(~3.7M US searches/month, difficulty ~92) and "car loan calculator"
(550K, difficulty ~81) are owned by Bankrate/Zillow/NerdWallet. Debtvia
starts where a new domain can actually rank: payoff, extra-payment,
snowball/avalanche, refinance break-even and similar specific tools.

- **Days 1–30:** Launch on the real domain. Search Console + sitemap.
  Firebase accounts live. Share calculators where genuinely helpful
  (Reddit personal-finance threads, Quora answers with the tool linked
  only when it answers the question). Watch which pages get impressions.
- **Days 31–60:** Add 6–10 long-tail variant pages off the winners
  (e.g. "mortgage calculator with extra payments", "credit card payoff
  with minimum payments", "debt snowball vs avalanche"), each a real
  tool variant, not thin duplicates. Internal-link them into the cluster.
  Apply for AdSense once traffic is steady.
- **Days 61–90:** Programmatic amount pages only where they add value
  (e.g. "$20,000 car loan payment" tables generated from the same tested
  math, with unique explanation). First affiliate test on the highest-
  traffic calculator. Review Search Console queries monthly; double down
  on pages with impressions but low clicks (title/meta improvements).

## Rules this site follows

- No fake reviews, ratings, statistics or expert credentials.
- No financial-advice articles at launch; tools + methodology only
  (finance is a YMYL category — trust pages carry the weight).
- Calculator results are never influenced by ads or affiliates.
- User numbers stay in the browser unless the user logs in and
  explicitly saves a calculation.
