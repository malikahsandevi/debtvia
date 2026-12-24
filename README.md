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
chart, scrollable schedule table, printable report and shareable URL:

Loan Payoff · Extra Payment · Credit Card Payoff · Debt Snowball ·
Debt Avalanche · Refinance Break-Even · Car Loan Refinance ·
Mortgage Extra Payment · Biweekly Mortgage · Amortization ·
Personal Loan · Auto Loan

Plus: home with search/filter, About, Contact, Methodology, Privacy
Policy, Terms, Disclaimer, Saved Calculations page, 404, sitemap, robots.

Login is **optional**. Calculators work fully without an account (important
for SEO and AdSense). Logged-in users can save calculations to Firestore
under their own user ID and reopen / rename / delete them.

## Stack

**Next.js (App Router) + React + TypeScript + Tailwind CSS + Lucide icons.**
Every page is statically generated at build time (`output: 'export'` in
`next.config.ts`), so the deployed site is plain HTML/CSS/JS — fast first
paint, each calculator its own indexable page, zero server cost. Server
components by default; client components only for calculator interactivity,
home search/filter, FAQ accordions and Firebase auth. No API routes, no
server actions, no backend of ours.

## Project structure

```
app/               routes: home, calculators/[slug], trust pages, saved,
                   not-found, sitemap.ts, robots.ts, globals.css (Tailwind)
components/        Header, Footer, Calculator, HomeExplorer, AuthProvider,
                   SavedList, Faq, CalcCard, icons
lib/content.ts     calculator catalogue: fields, copy, FAQs
lib/finance.ts     math engine (pure, tested)
lib/compute.ts     per-calculator result builders
lib/firebase-config.ts  Firebase web config (project debtvia, set 2026-12-24)
.firebaserc         Firebase CLI default project (debtvia)
lib/site.ts        SITE_URL + brand constants (change domain here)
public/assets/     og.png, favicon.svg
tests/             automated math tests (node --test)
out/               static export (generated, what gets hosted; not in git)
firestore.rules    owner-only Firestore security rules
firebase.json      Firebase Hosting + Firestore config
screenshots/       verification screenshots (not deployed, not in git)
```

## Run locally

```bash
npm install
npm run dev                             # http://localhost:3000
npm test                                # math tests (17 tests)
npm run build                           # static export → out/
npm run preview                         # serve out/ on :8931
```

Node 20+ recommended.

## Before going live (owner steps)

1. **Buy the domain** (candidates above). Then set `SITE_URL` in
   `lib/site.ts` to the real domain and rebuild (`npm run build`) — canonicals, Open Graph,
   sitemap and robots all update from that one line. The current value
   `https://www.debtvia.com` is a placeholder.
2. **Create the mailbox** `hello@<domain>` (or a forwarding alias) — the
   Contact and Privacy pages point to it.
3. **Firebase console steps** (below) — the web config is already in
   the code, so the login form is real; sign-in starts working once
   the Authentication providers are enabled in the console.

## Firebase setup (accounts + saved calculations + hosting)

The Firebase project **debtvia** was created by the owner on
2026-12-24 and its web config is already integrated in
`lib/firebase-config.ts` (projectId `debtvia`). The login form is
therefore real, not "Accounts coming soon". Firebase **Analytics is
intentionally not initialized** — there is no `getAnalytics` call
anywhere; `measurementId` sits in the config object only, exactly as
issued, so no extra tracking runs (the Privacy Policy says so).
The Firebase web `apiKey` is a **public identifier, not a secret**;
security comes from Firestore rules + authorized domains.

Remaining console steps (owner, in this order):

1. **Authentication** → Get started → enable **Google** and
   **Email/Password** providers.
2. **Authentication → Settings → Authorized domains** → add
   `debtvia.vercel.app` and `debtvia.web.app` (the `*.firebaseapp.com`
   auth domain is added automatically), and later the real custom
   domain when bought.
3. **Firestore Database** → Create database → production mode →
   pick a US region (e.g. `nam5` / `us-central`).
4. Deploy the owner-only security rules from this repo:
   `firebase deploy --only firestore:rules`
   (or paste `firestore.rules` into Firestore → Rules → Publish).
   This makes saved calculations readable/writable only by their
   owner (`request.auth.uid == userId`).
5. Test: open the site, Log in with Google, save a calculation, check
   it appears under **Saved**, reopen and delete it.

Free tier (Spark plan, no card) is enough for a long time: Auth is
free, and Firestore's free quota covers far more saved calculations
than a new site will see. Hitting a limit stops the service — it
never auto-charges.

## Deploy

The deployable output is `out/` (Next.js static export, trailing-slash
folder URLs). Build command everywhere: `npm run build` · Output
directory: `out`.

### Firebase Hosting (owner's chosen host, set up 2026-12-24)

`firebase.json` is configured for this: public dir `out`,
`trailingSlash: true` + `cleanUrls: false` to match the Next.js
export, immutable caching for `/_next/static/**`, no-cache HTML,
security headers (nosniff, referrer policy, SAMEORIGIN framing,
camera/mic/geolocation off — none of these block the Adsterra native
ads), and Firebase automatically serves `out/404.html` for unknown
paths. `.firebaserc` pins the default project to `debtvia`.

Exact owner deploy steps (run on a machine logged in as the owner):

```bash
npm install -g firebase-tools   # once
firebase login                  # owner's Google account
npm run build
firebase deploy --only hosting
```

Expected live URLs after the first deploy:
**https://debtvia.web.app** and https://debtvia.firebaseapp.com
(the same site on both). A custom domain can be connected later in
Firebase Console → Hosting → Add custom domain; then also update
`SITE_URL` in `lib/site.ts`, the authorized domains (step 2 above),
and Adsterra (below), and rebuild/redeploy.

### Vercel (current live host — keeps working)

The site is live at https://debtvia.vercel.app/ (Vercel project
`debtvia`, auto-deploys on push to `main`). Moving to Firebase
Hosting does not break it: both can serve the same `out/` build.
Vercel stays live until the owner decides to switch the real domain /
DNS over; only then retire one of them so search engines see a single
canonical host.

**Adsterra note:** the current Adsterra listing + ad unit are for
`debtvia.vercel.app` (see "Adsterra advertising" below). The new
`debtvia.web.app` address needs its **own Adsterra website listing
and ad unit** before ads will fill there — add it in the dashboard
the same way, then swap `AD_SRC`/`CONTAINER_ID` in
`components/AdBanner.tsx` if the web.app address becomes primary.

After the real domain is connected (either host), force HTTPS and
redirect the non-www / www variant to one canonical host.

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

## Adsterra advertising (live since 2026-12-24)

Everything needed to run/change/remove the ads is saved here — the
Adsterra dashboard does not need to be opened for normal site work.

- **Dashboard:** https://beta.publishers.adsterra.com/websites
  (owner's account; site listed 2026-12-24, status Approved)
- **Website:** debtvia.vercel.app — **Website ID 6310587**
- **Ad unit:** `NativeBanner_1` — **Ad unit ID 33073077**, format
  **Native Banner**, widget layout **4:1**, **adult ads OFF**, status Active.
- **Exact ad code issued by Adsterra** (integrated byte-identical):

  ```html
  <script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/0e5b645a5ca13339f0744afec7a76993"></script>
  <div id="container-0e5b645a5ca13339f0744afec7a76993"></div>
  ```

- **Where it runs:** `components/AdBanner.tsx` (script lazy-loaded once
  when the slot nears the viewport; "Advertisement" label; reserved
  height; hidden in print, never in the print report). Placements:
  home page between the calculator grid and the trust band
  (`app/page.tsx`), and every calculator page below the
  result/schedule, before "How this calculator works"
  (`app/calculators/[slug]/page.tsx`). One placement per page.
- **To change the ad unit:** replace `AD_SRC` and `CONTAINER_ID` in
  `components/AdBanner.tsx` with the new unit's code, and update this
  section. **To remove ads:** delete the two `<AdBanner />` placements
  (and the component); also update the Privacy Policy advertising
  section (`app/privacy-policy/page.tsx`), which currently discloses
  Adsterra cookies/scripts.
- **ads.txt:** Adsterra does not require an ads.txt file for this
  Native Banner setup, and the issued code contains no seller/publisher
  ID to publish in one. If Adsterra ever asks for ads.txt, the correct
  seller ID is only visible inside the dashboard (account/settings) —
  do not invent one; copy it from there into `public/ads.txt`.
- **Consent:** no separate cookie-consent banner is installed; the
  Privacy Policy discloses Adsterra cookies and tells users how to
  block/opt out. If EEA/UK traffic becomes significant, add a consent
  banner and update the policy to match.
- **When the real domain goes live:** add the new domain as a website
  in Adsterra (or update the existing one) and create a fresh ad unit
  for it, then swap the code as above. Calculator results are never
  influenced by ads.
