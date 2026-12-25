# Calculator verification (2026-12-25)

Every calculator was checked with sample values recomputed **independently of
the site code** (a separate Python implementation of the standard formulas),
then compared with the site's finance engine (`lib/finance.ts`, exercised by
`tests/finance.test.mjs`). Worked examples printed on each calculator page
were checked the same way. All 12 match; no formula fixes were needed.
Rounding: payments to the cent, totals to the nearest dollar.

## Known loan-payment values (bank/standard amortization tables)

| Loan | Expected payment | Engine | Match |
|---|---|---|---|
| $300,000 · 6% · 360 mo | $1,798.65 (interest $347,515) | $1,798.65 | ✅ |
| $200,000 · 6% · 360 mo | $1,199.10 | $1,199.10 | ✅ |
| $100,000 · 5% · 180 mo | $790.79 | $790.79 | ✅ |
| $30,000 · 7% · 60 mo (auto) | $594.04 | $594.04 | ✅ |
| $12,000 · 0% · 12 mo | $1,000.00 | $1,000.00 | ✅ |

## Per-calculator sample checks (the worked example on each page)

| Calculator | Sample inputs | Independently expected | Site result | Match |
|---|---|---|---|---|
| Loan Payoff | $25,000 · 9.5% · $550/mo | 57 mo, $6,112 interest; +$150 extra → 43 mo, saves $1,612 | same | ✅ |
| Extra Payment | $180,000 · 6.5% · $1,138/mo + $250 | 225 vs 360 mo, saves $97,917 | same | ✅ |
| Credit Card Payoff | $6,500 · 24.99% · $250/mo | 38 mo, $2,957 interest; $350 → 24 mo, saves $1,153 | same | ✅ |
| Debt Snowball | $800/26.99%/$35 + $4,500/21.99%/$110 + $9,000/11.5%/$220, $300 extra | Store card gone mo 3, all clear mo 25, $2,222 interest | same | ✅ |
| Debt Avalanche | same debts, $300 extra | Same order here (smallest balance also has the highest APR), mo 25, $2,222 — avalanche never costs more than snowball (test-asserted) | same | ✅ |
| Refinance Break-Even | $320,000 · 7.5% · 27 yr left → 6.25% · 30 yr · $6,500 costs | Saves $336.05/mo, break-even 19.3 mo, lifetime saving $31,451 | same | ✅ |
| Car Loan Refinance | $24,000 · 11.5% → 7.5% · 48 mo | Payment $626.14 → $580.29, saves $45.84/mo, $2,200 interest before fees | same | ✅ |
| Mortgage Extra Payment | $340,000 · 6.75% · 28 yr + $300/mo | Payment $2,254.97; 247 vs 336 mo, saves $128,873 | same | ✅ |
| Biweekly Mortgage | $300,000 · 6.5% · 30 yr | Monthly $1,896.20; biweekly 628 half-payments, saves $88,122, ~5.9 yr early | same | ✅ |
| Amortization | $250,000 · 6.25% · 30 yr | $1,539.29/mo; year-1 principal $2,929 of $18,472 paid | same | ✅ |
| Personal Loan | $15,000 · 11.9% · 48 mo, 5% fee | $394.27/mo, $3,925 interest, receive $14,250 | same | ✅ |
| Auto Loan | $35,000 car · $5,000 down · 7% tax · $400 fees · 7.9% · 60 mo | Financed $32,850, $664.51/mo, $7,021 interest | same | ✅ |

## Method and limits

- Independent recomputation used the published formulas on the Methodology
  page (payment = P·r ÷ (1 − (1+r)^−n); month-by-month simulation for payoff,
  snowball/avalanche roll-over, biweekly 26 half-payments).
- Credit-card interest is approximated monthly (balance × APR ÷ 12); issuers
  use average daily balance, so statement figures can differ by a few dollars.
  This limit is stated on the Methodology page.
- Regression protection: the sample values above are asserted in
  `tests/finance.test.mjs` ("verification samples" tests). Run `npm test`.
- Reviewer: Ahsan Ali (author; software developer, not a licensed financial
  advisor). No external finance reviewer is claimed. Last reviewed
  December 25, 2026.
