// Debtvia calculator catalogue: fields, copy, FAQs.
import type { Debt } from './finance';

export interface CalcField {
  id: string;
  label: string;
  format: 'money' | 'percent' | 'number';
  def: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  hint?: string;
}

export interface Calculator {
  slug: string;
  name: string;
  icon: string;
  category: string;
  popular: boolean;
  tagline: string;
  title: string;
  meta: string;
  lead: string;
  fields: CalcField[];
  debts?: boolean;
  how: string[];
  formula: string;
  example: string;
  faqs: [string, string][];
}

const M = (id: string, label: string, def: number, min: number, max: number, step: number, hint?: string): CalcField =>
  ({ id, label, format: 'money', def, min, max, step, hint });
const P = (id: string, label: string, def: number, min: number, max: number, step: number, hint?: string): CalcField =>
  ({ id, label, format: 'percent', def, min, max, step, hint });
const N = (id: string, label: string, def: number, min: number, max: number, step: number, suffix?: string, hint?: string): CalcField =>
  ({ id, label, format: 'number', def, min, max, step, suffix, hint });

export const CALCULATORS: Calculator[] = [
{
  slug: 'loan-payoff-calculator', name: 'Loan Payoff Calculator', icon: 'target', category: 'Debt Payoff', popular: true,
  tagline: 'See exactly when a loan ends and what it costs in interest.',
  title: 'Loan Payoff Calculator — When Will Your Loan Be Paid Off?',
  meta: 'Free loan payoff calculator. Enter your balance, APR and monthly payment to see your payoff date, total interest and a year-by-year payoff schedule.',
  lead: 'Enter your current balance, interest rate and monthly payment. You will see the month your loan is gone, how much interest you will pay on the way, and a schedule you can print as a report.',
  fields: [
    M('balance', 'Current loan balance', 25000, 100, 500000, 100),
    P('apr', 'Interest rate (APR)', 9.5, 0, 40, 0.1),
    M('payment', 'Monthly payment', 550, 10, 10000, 5),
    M('extra', 'Extra payment each month', 0, 0, 5000, 10, 'Optional. Even $50 a month can move the payoff date.'),
  ],
  how: [
    'Every month, interest is charged on the balance you still owe: balance × APR ÷ 12. Whatever is left of your payment after interest reduces the balance itself. Early in a loan most of the payment is interest; near the end, most of it is principal. This calculator repeats that month-by-month step until the balance reaches zero.',
    'If your payment is smaller than the first month of interest, the balance grows instead of shrinking — the calculator will warn you instead of showing a fake payoff date.',
  ],
  formula: 'Monthly interest = Balance × (APR ÷ 12 ÷ 100)\nPrincipal paid = Payment − Monthly interest\nNew balance = Balance − Principal paid   (repeat monthly)',
  example: 'A $25,000 loan at 9.5% APR with a $550 monthly payment is paid off in about 4 years and 9 months, with roughly $6,100 of interest. Adding $150 extra per month clears it about 14 months sooner and saves over $1,600 in interest.',
  faqs: [
    ['How accurate is the payoff date?', 'It is exact for a fixed-rate loan with on-time payments and no fees, because it uses the same amortization math your lender uses. Variable rates, late payments or added fees will move the real date.'],
    ['What if I pay more than the minimum some months?', 'Use the extra-payment field for a regular extra amount. For one-off lump sums, the Extra Payment Calculator models those separately.'],
    ['Does paying extra always save money?', 'Yes, as long as your lender applies the extra amount to principal and there is no prepayment penalty. Most US personal and auto loans have no prepayment penalty, but check your agreement.'],
    ['Why is so much of my early payment interest?', 'Interest is charged on the full balance, which is largest at the start. As the balance falls, the interest part shrinks and more of each payment attacks principal.'],
  ],
},
{
  slug: 'extra-payment-calculator', name: 'Extra Payment Calculator', icon: 'trending-down', category: 'Debt Payoff', popular: true,
  tagline: 'How much time and interest an extra monthly amount saves you.',
  title: 'Extra Payment Calculator — Save Interest & Pay Off Debt Faster',
  meta: 'See how much interest and time you save by paying extra on a loan. Compare your current payoff with extra monthly payments and a one-time lump sum.',
  lead: 'Paying a little extra each month is the cheapest way to escape a loan early. This calculator compares your current payoff against an extra monthly amount plus an optional one-time lump sum.',
  fields: [
    M('balance', 'Current loan balance', 180000, 100, 1000000, 500),
    P('apr', 'Interest rate (APR)', 6.5, 0, 40, 0.1),
    M('payment', 'Current monthly payment', 1138, 10, 20000, 5),
    M('extra', 'Extra payment each month', 250, 0, 10000, 10),
    M('lump', 'One-time lump sum now', 0, 0, 200000, 100, 'Applied to principal with your next payment.'),
  ],
  how: [
    'The calculator runs your loan twice: once with your normal payment, and once with the extra money added to principal every month. The difference in total interest and payoff date is your saving.',
    'Extra principal works hardest early in a loan, because every dollar removed stops being charged interest for all the remaining years.',
  ],
  formula: 'Interest saved = Total interest (normal) − Total interest (with extra)\nTime saved = Payoff month (normal) − Payoff month (with extra)',
  example: 'On a $180,000 balance at 6.5% with a $1,138 payment, adding $250 a month clears the loan roughly 11 years early and saves about $98,000 in interest. Long loans reward extra principal the most.',
  faqs: [
    ['Should I pay extra monthly or save up a lump sum?', 'Monthly extra usually wins slightly because the balance drops sooner. A lump sum now beats the same total spread over future months.'],
    ['Do I need to tell my lender the extra is for principal?', 'Yes — specify “apply to principal”. Otherwise some lenders treat it as an early next payment, which does not reduce interest the same way.'],
    ['Is extra payment better than investing the money?', 'Paying off a loan earns a guaranteed return equal to the loan rate. If your loan is at 9%, that is hard for investments to beat after tax and risk. This is general information, not financial advice.'],
    ['What extra amount makes a real difference?', 'Even $50–$100 a month matters on long loans. Try the slider and watch the interest saved change.'],
  ],
},
{
  slug: 'credit-card-payoff-calculator', name: 'Credit Card Payoff Calculator', icon: 'credit-card', category: 'Debt Payoff', popular: true,
  tagline: 'Escape the minimum-payment trap and see your debt-free date.',
  title: 'Credit Card Payoff Calculator — Debt-Free Date & Interest Cost',
  meta: 'Free credit card payoff calculator. Enter your balance, APR and monthly payment to see when the card is cleared and how much interest you will pay.',
  lead: 'Minimum payments are designed to keep you in debt for years. Enter what you can really pay each month and see your actual debt-free date — and what the card will cost you in interest.',
  fields: [
    M('balance', 'Card balance', 6500, 50, 100000, 50),
    P('apr', 'Card APR', 24.99, 0, 40, 0.1),
    M('payment', 'Monthly payment', 250, 10, 5000, 5),
    M('extra', 'Extra each month', 0, 0, 5000, 10, 'Optional top-up on top of your payment.'),
  ],
  how: [
    'Card interest is charged on your average daily balance, which this calculator approximates with the standard monthly method: balance × APR ÷ 12. For a fixed monthly payment the result is within a few dollars of your statement math.',
    'The key number is the gap between your payment and the monthly interest. On a $6,500 balance at 24.99% APR, the first month of interest alone is about $135 — a $150 payment barely moves the balance.',
  ],
  formula: 'Monthly interest ≈ Balance × (APR ÷ 12 ÷ 100)\nMonths to clear = −ln(1 − r·Balance ÷ Payment) ÷ ln(1 + r),  r = APR ÷ 1200',
  example: 'A $6,500 balance at 24.99% APR paid at $250 a month is gone in about 3 years and 2 months, costing roughly $3,000 in interest. Raising the payment to $350 clears it about 14 months sooner and saves around $1,150.',
  faqs: [
    ['Why does the minimum payment take so long?', 'Minimums are usually 1–3% of the balance, so the payment shrinks as the balance falls. You pay less each month, stretching the debt over many years.'],
    ['Should I stop using the card while paying it off?', 'New purchases add balance and usually have no grace period while you carry debt, so pausing the card makes the payoff date in this calculator real.'],
    ['What if my payment is below the monthly interest?', 'The balance will grow every month. The calculator warns you — you need a payment above the monthly interest figure it shows.'],
    ['Does a balance transfer help?', 'A 0% transfer can help if the transfer fee (typically 3–5%) is smaller than the interest you would pay, and you clear it before the promotional rate ends.'],
  ],
},
{
  slug: 'debt-snowball-calculator', name: 'Debt Snowball Calculator', icon: 'snowflake', category: 'Debt Payoff', popular: true,
  tagline: 'Clear smallest debts first and roll payments into the next.',
  title: 'Debt Snowball Calculator — Pay Off Debts Smallest First',
  meta: 'Free debt snowball calculator. List your debts, add extra money, and see the payoff order, debt-free date and total interest with the snowball method.',
  lead: 'The snowball method attacks your smallest balance first while paying minimums on everything else. Each cleared debt frees its payment to roll into the next — the “snowball” grows as you go.',
  fields: [
    M('extra', 'Extra money each month', 300, 0, 10000, 10, 'On top of all minimum payments.'),
  ],
  debts: true,
  how: [
    'You pay the minimum on every debt, then throw all extra money at the smallest balance. When it is gone, its whole payment rolls into the next-smallest debt. The total monthly amount never changes — it just concentrates.',
    'Snowball is not the cheapest method mathematically (that is avalanche), but quick wins keep many people going. A plan you stick to beats a perfect plan you quit.',
  ],
  formula: 'Each month: pay minimums on all debts →\nextra + freed payments attack the smallest balance',
  example: 'With three debts of $800, $4,500 and $9,000 and $300 extra a month, the $800 card disappears in about 3 months. Its freed payment then accelerates the next debt, and with $300 extra a month the whole list is cleared in just over 2 years.',
  faqs: [
    ['Snowball or avalanche — which should I choose?', 'Avalanche (highest rate first) saves the most interest. Snowball gives faster first wins. Compare both calculators with your own debts and pick the one you will actually follow.'],
    ['What counts as “extra money”?', 'Any amount above the sum of your minimum payments that you can commit every month — from a budget cut, overtime, or a side income.'],
    ['Should I include my mortgage?', 'Usually no. Snowball is for consumer debts. Keep the mortgage on its normal schedule and clear cards and loans first.'],
    ['What if a minimum payment rises or falls?', 'Card minimums change with the balance. This calculator keeps minimums fixed, which is slightly conservative — your real payoff is usually a little faster.'],
  ],
},
{
  slug: 'debt-avalanche-calculator', name: 'Debt Avalanche Calculator', icon: 'mountain', category: 'Debt Payoff', popular: false,
  tagline: 'Attack the highest interest rate first — the cheapest way out.',
  title: 'Debt Avalanche Calculator — Pay Highest Interest First',
  meta: 'Free debt avalanche calculator. List your debts and see the payoff order, debt-free date and total interest when you attack the highest APR first.',
  lead: 'The avalanche method sends every extra dollar to the debt with the highest interest rate. It is the mathematically cheapest way to become debt-free, and this calculator proves it with your numbers.',
  fields: [
    M('extra', 'Extra money each month', 300, 0, 10000, 10, 'On top of all minimum payments.'),
  ],
  debts: true,
  how: [
    'Pay minimums on everything, then concentrate extra money on the highest APR. When that debt is gone, its payment rolls to the next-highest rate. Because expensive debt dies first, total interest is as low as it can be for a given monthly budget.',
    'The results include a comparison against the snowball method on the same debts, so you can see exactly what the ordering is worth in dollars.',
  ],
  formula: 'Each month: pay minimums on all debts →\nextra + freed payments attack the highest APR',
  example: 'On debts at 26%, 21% and 11% APR, avalanche and snowball often finish within a month of each other, but avalanche typically saves several hundred dollars of interest — more when balances and rates differ widely.',
  faqs: [
    ['How much does avalanche save versus snowball?', 'It depends on your rates and balances. This calculator shows the exact difference for your debts in the results.'],
    ['What if two debts have the same rate?', 'Attack the smaller balance first for a quicker win — it costs nothing extra.'],
    ['Should I pay extra on a 0% promotional balance?', 'No. Pay its minimum and send extra money to interest-charging debt, but clear the 0% balance before the promotion expires.'],
    ['Does the order matter if I have one debt?', 'No — with one debt, both methods are identical: pay as much extra as you can.'],
  ],
},
{
  slug: 'refinance-break-even-calculator', name: 'Refinance Break-Even Calculator', icon: 'refresh', category: 'Refinance', popular: true,
  tagline: 'How many months until refinancing actually pays for itself.',
  title: 'Refinance Break-Even Calculator — Is Refinancing Worth It?',
  meta: 'Free refinance break-even calculator. Compare your current loan with a new rate and closing costs to find your break-even point and lifetime savings.',
  lead: 'A lower rate is not automatically a win — closing costs and a reset loan term can erase the benefit. This calculator finds the month refinancing starts saving you money, and whether it saves anything over the full term.',
  fields: [
    M('balance', 'Current loan balance', 320000, 1000, 2000000, 1000),
    P('currentApr', 'Current interest rate', 7.5, 0, 25, 0.05),
    N('monthsRemaining', 'Time left on current loan', 27, 1, 40, 1, 'years'),
    P('newApr', 'New interest rate', 6.25, 0, 25, 0.05),
    N('newYears', 'New loan term', 30, 1, 40, 1, 'years'),
    M('closing', 'Closing costs & fees', 6500, 0, 50000, 100),
  ],
  how: [
    'Break-even is simple: closing costs divided by the monthly payment saving. If refinancing saves $220 a month and costs $6,600, you break even in 30 months. Sell or refinance again before that and you lost money.',
    'The trap is the term reset. Refinancing 27 remaining years into a fresh 30-year loan lowers the payment partly by stretching the debt — you can pay more total interest despite the lower rate. The lifetime saving figure catches this.',
  ],
  formula: 'Break-even months = Closing costs ÷ Monthly payment saving\nLifetime saving = Old total interest − New total interest − Closing costs',
  example: 'A $320,000 balance at 7.5% with 27 years left refinanced to 6.25% over 30 years with $6,500 closing costs saves about $336 a month, breaking even in roughly 19 months, with lifetime interest about $31,000 lower even after the longer term. Always check both figures — on other numbers the term reset can erase the win.',
  faqs: [
    ['What break-even period is acceptable?', 'A common rule of thumb is under 2–3 years, and always well before you expect to move or refinance again.'],
    ['Should closing costs be rolled into the loan?', 'Rolling them in avoids cash up front but you pay interest on them for decades. Paying cash usually wins if you can afford it.'],
    ['Why can a lower rate cost more overall?', 'Because a new longer term means more months of interest. Compare lifetime interest, not just the monthly payment.'],
    ['What rate drop makes refinancing worthwhile?', 'There is no fixed rule — it depends on balance, costs and how long you keep the loan. That is exactly what this calculator works out.'],
  ],
},
{
  slug: 'car-loan-refinance-calculator', name: 'Car Loan Refinance Calculator', icon: 'car', category: 'Auto', popular: false,
  tagline: 'See if refinancing your auto loan really saves money.',
  title: 'Car Loan Refinance Calculator — Monthly & Total Savings',
  meta: 'Free car loan refinance calculator. Compare your current auto loan with a new rate and term to see monthly savings, total interest saved and payoff dates.',
  lead: 'Credit improved since you bought the car? Refinancing can cut the rate — but stretching the term can quietly cost more. Compare both loans side by side before you sign.',
  fields: [
    M('balance', 'Current loan balance', 24000, 100, 150000, 100),
    P('currentApr', 'Current APR', 11.5, 0, 35, 0.1),
    N('monthsRemaining', 'Months left on current loan', 48, 1, 96, 1, 'months'),
    P('newApr', 'New APR offered', 7.5, 0, 35, 0.1),
    N('newMonths', 'New loan term', 48, 1, 96, 1, 'months'),
    M('fees', 'Refinance fees', 150, 0, 5000, 10),
  ],
  how: [
    'The calculator prices your remaining loan and the new loan at the same balance, then compares monthly payment, total interest and payoff date. Keeping the new term the same as your remaining term is the cleanest comparison.',
    'Watch out for offers that cut the payment mainly by adding years. A lower payment with more total interest is not a saving.',
  ],
  formula: 'Monthly saving = Current payment − New payment\nTotal saving = Old interest − New interest − Fees',
  example: 'Refinancing $24,000 from 11.5% to 7.5% APR over the same 48 months cuts the payment by about $46 a month and saves roughly $2,050 in interest after fees.',
  faqs: [
    ['When does car loan refinancing make sense?', 'When your credit score has improved, rates have fallen, or your original dealer loan carried a high rate — and the new term does not stretch far beyond the old one.'],
    ['Are there fees to refinance a car loan?', 'Often small or none, but some lenders charge origination or title fees. Enter them so the saving is honest.'],
    ['Will refinancing hurt my credit?', 'A hard inquiry typically costs a few points temporarily. Rate-shopping within a short window is usually treated as one inquiry.'],
    ['Can I refinance if I owe more than the car is worth?', 'Some lenders allow it, many do not. Being “upside down” limits your options until the balance falls below the car value.'],
  ],
},
{
  slug: 'mortgage-extra-payment-calculator', name: 'Mortgage Extra Payment Calculator', icon: 'home', category: 'Mortgage', popular: true,
  tagline: 'Extra principal on your mortgage: years and interest saved.',
  title: 'Mortgage Extra Payment Calculator — Pay Off Your Home Early',
  meta: 'Free mortgage extra payment calculator. See how extra monthly principal or a lump sum shortens your mortgage and how much interest you save.',
  lead: 'A mortgage is the longest loan most people ever sign, so extra principal has decades to compound in your favor. See how many years and how much interest a modest extra payment removes.',
  fields: [
    M('balance', 'Mortgage balance', 340000, 1000, 2000000, 1000),
    P('apr', 'Mortgage rate', 6.75, 0, 20, 0.05),
    N('years', 'Years remaining', 28, 1, 40, 1, 'years'),
    M('extra', 'Extra principal each month', 300, 0, 10000, 10),
    M('lump', 'One-time lump sum now', 0, 0, 500000, 500, 'Optional, applied with your next payment.'),
  ],
  how: [
    'Your required payment is calculated from the balance, rate and remaining term. The calculator then runs the mortgage with and without your extra principal and compares payoff dates and total interest.',
    'Tell your servicer the extra is “principal only”. Without that instruction it may be held as a partial future payment, which does not reduce interest.',
  ],
  formula: 'Payment = Balance × r ÷ (1 − (1 + r)^−n),  r = rate ÷ 1200, n = months\nInterest saved = Interest (normal) − Interest (with extra)',
  example: 'On a $340,000 mortgage at 6.75% with 28 years left, $300 extra a month pays the home off roughly 7 years early and saves around $129,000 in interest.',
  faqs: [
    ['Is it better to pay extra monthly or once a year?', 'Monthly is slightly better because principal falls sooner. One extra full payment per year is a popular alternative with a similar effect.'],
    ['Does extra principal lower my monthly payment?', 'No — the required payment stays the same; the loan simply ends earlier. A “recast” can lower the payment after a large lump sum, for a fee.'],
    ['Should I invest instead of prepaying a mortgage?', 'Prepaying earns a guaranteed, tax-free return equal to your mortgage rate. Compare that with expected after-tax investment returns and your need for liquidity. This is general information, not advice.'],
    ['Are there prepayment penalties on mortgages?', 'Most US mortgages have none, but some loans do. Check your note before making large extra payments.'],
  ],
},
{
  slug: 'biweekly-mortgage-calculator', name: 'Biweekly Mortgage Calculator', icon: 'calendar', category: 'Mortgage', popular: false,
  tagline: '26 half-payments a year vs 12 monthly: the real saving.',
  title: 'Biweekly Mortgage Calculator — Savings vs Monthly Payments',
  meta: 'Free biweekly mortgage calculator. Compare 26 half-payments a year with standard monthly payments to see interest saved and years cut from your mortgage.',
  lead: 'Paying half your mortgage every two weeks means 26 half-payments a year — the equivalent of 13 monthly payments instead of 12. That one extra payment a year quietly removes years from the loan.',
  fields: [
    M('balance', 'Mortgage balance', 300000, 1000, 2000000, 1000),
    P('apr', 'Mortgage rate', 6.5, 0, 20, 0.05),
    N('years', 'Loan term', 30, 1, 40, 1, 'years'),
  ],
  how: [
    'The calculator models true biweekly payments: half the monthly payment every two weeks, with interest accruing on the falling balance. It compares that against standard monthly payments on the same loan.',
    'Beware third-party “biweekly programs” that charge setup and per-payment fees — you can get nearly the same result free by adding 1/12 of a payment to each monthly payment yourself.',
  ],
  formula: 'Biweekly payment = Monthly payment ÷ 2, paid 26×/year\n= 13 monthly payments per year instead of 12',
  example: 'A $300,000 mortgage at 6.5% over 30 years paid biweekly is cleared about 6 years early and saves roughly $88,000 in interest compared with monthly payments.',
  faqs: [
    ['Does my lender accept biweekly payments?', 'Many servicers do, but some hold the first half-payment until the second arrives, which removes part of the benefit. Ask how payments are applied.'],
    ['Can I do this myself without a program?', 'Yes. Add one-twelfth of your monthly payment as extra principal each month. The result is almost identical and free.'],
    ['Why does biweekly save so much?', 'You make one extra full payment every year, all of it principal, starting from year one. Over decades that compounds.'],
    ['Does biweekly work for other loans?', 'The same trick works on auto and personal loans if the lender applies payments immediately — check first.'],
  ],
},
{
  slug: 'amortization-calculator', name: 'Amortization Calculator', icon: 'table', category: 'Loans', popular: true,
  tagline: 'Full payment schedule: principal, interest and balance.',
  title: 'Amortization Calculator — Full Loan Payment Schedule',
  meta: 'Free amortization calculator with a complete payment schedule. See monthly payment, total interest, and year-by-year principal, interest and balance.',
  lead: 'See exactly where every payment goes. Enter the loan amount, rate and term to get the monthly payment plus a complete amortization schedule you can print as a report.',
  fields: [
    M('amount', 'Loan amount', 250000, 100, 2000000, 500),
    P('apr', 'Interest rate (APR)', 6.25, 0, 35, 0.05),
    N('years', 'Loan term', 30, 1, 40, 1, 'years'),
    M('extra', 'Extra payment each month', 0, 0, 10000, 10, 'Optional — watch the schedule shorten.'),
  ],
  how: [
    'Amortization spreads a loan into equal payments. Each payment first covers that month\u2019s interest on the remaining balance; the rest reduces principal. The schedule above rolls the monthly schedule into yearly rows — scroll it on screen, or print the report for the full schedule.',
    'The balance column is the amount you would still owe after that year\u2019s payments — useful for planning a sale, refinance or payoff.',
  ],
  formula: 'Payment = P × r ÷ (1 − (1 + r)^−n)\nP = loan amount, r = APR ÷ 1200, n = total months',
  example: 'A $250,000 loan at 6.25% over 30 years costs $1,539 a month. In year one only about $2,900 of the $18,500 paid is principal — the rest is interest. By the final year that ratio has flipped.',
  faqs: [
    ['What does amortization mean?', 'It is the process of paying a loan down through regular payments that cover interest first and principal second, until the balance reaches zero at the end of the term.'],
    ['Why does the balance fall so slowly at first?', 'Because interest is charged on the full balance. Early payments are mostly interest; principal reduction accelerates as the balance shrinks.'],
    ['Can I print the full schedule?', 'Yes — use the Print report button in the results. The report contains the complete year-by-year schedule with principal, interest and remaining balance for every year.'],
    ['Does this include taxes and insurance?', 'No. This is principal and interest only. Property tax, homeowners insurance and PMI would be added by your lender.'],
  ],
},
{
  slug: 'personal-loan-calculator', name: 'Personal Loan Calculator', icon: 'wallet', category: 'Loans', popular: false,
  tagline: 'Monthly payment and true cost, including origination fees.',
  title: 'Personal Loan Calculator — Payment, Fees & Total Cost',
  meta: 'Free personal loan calculator. Enter amount, APR, term and origination fee to see your monthly payment, total interest and the amount you actually receive.',
  lead: 'Personal loan offers advertise the payment, not the cost. This calculator shows the payment, the total interest, and — if there is an origination fee — how much money actually lands in your account.',
  fields: [
    M('amount', 'Loan amount', 15000, 100, 250000, 100),
    P('apr', 'APR', 11.9, 0, 40, 0.1),
    N('months', 'Loan term', 48, 3, 120, 1, 'months'),
    P('fee', 'Origination fee', 0, 0, 12, 0.5, 'Deducted from the amount you receive.'),
  ],
  how: [
    'The payment uses standard amortization on the full loan amount. An origination fee does not change the payment — it reduces what you receive, which raises the effective cost of the money. Both figures are shown so offers can be compared honestly.',
    'A longer term always lowers the payment and raises total interest. Try the same loan at 36, 48 and 60 months to see the trade-off.',
  ],
  formula: 'Payment = Amount × r ÷ (1 − (1 + r)^−n)\nYou receive = Amount × (1 − fee %)\nTotal cost = Payment × months − Amount received',
  example: 'A $15,000 loan at 11.9% APR over 48 months costs about $394 a month and roughly $3,900 in interest. With a 5% origination fee you would receive only $14,250 but still repay on the full $15,000.',
  faqs: [
    ['APR vs interest rate — what is the difference?', 'APR includes certain fees on top of the interest rate, so it is the better number for comparing loan offers.'],
    ['Is a longer term ever a good idea?', 'It can help cash flow, but you pay more interest overall. If you take a longer term, paying extra when you can keeps the cost down.'],
    ['Do personal loans have prepayment penalties?', 'Most do not, but some do. Confirm before signing, especially if you plan to pay early.'],
    ['How much can I afford to borrow?', 'Lenders look at your debt-to-income ratio. As a rough guide, total monthly debt payments under 36% of gross income is a common benchmark.'],
  ],
},
{
  slug: 'auto-loan-calculator', name: 'Auto Loan Calculator', icon: 'car', category: 'Auto', popular: true,
  tagline: 'Real car payment with tax, trade-in and down payment.',
  title: 'Auto Loan Calculator — Car Payment With Tax & Trade-In',
  meta: 'Free auto loan calculator. Enter car price, down payment, trade-in, APR, term and sales tax to see your monthly payment and total interest.',
  lead: 'The sticker price is not what you finance. Sales tax, fees, your down payment and trade-in all change the loan. This calculator builds the real amount financed and the real monthly payment.',
  fields: [
    M('price', 'Car price', 35000, 500, 250000, 250),
    M('down', 'Down payment', 5000, 0, 100000, 250),
    M('trade', 'Trade-in value', 0, 0, 100000, 250),
    P('apr', 'Loan APR', 7.9, 0, 35, 0.1),
    N('months', 'Loan term', 60, 12, 96, 1, 'months'),
    P('tax', 'Sales tax', 7, 0, 15, 0.25, 'Applied to price minus trade-in in most states.'),
    M('fees', 'Fees (title, doc, etc.)', 400, 0, 5000, 25),
  ],
  how: [
    'Amount financed = price + sales tax + fees − down payment − trade-in. In most states sales tax is charged on the price after trade-in credit; a few states tax the full price, so treat the result as a close estimate.',
    'Dealers often negotiate on monthly payment by stretching the term to 72 or 84 months. That lowers the payment while raising total interest and the risk of owing more than the car is worth.',
  ],
  formula: 'Financed = Price + Tax + Fees − Down payment − Trade-in\nPayment = Financed × r ÷ (1 − (1 + r)^−n)',
  example: 'A $35,000 car with $5,000 down, 7% tax and $400 fees finances about $32,850. At 7.9% APR over 60 months the payment is roughly $664, with about $7,000 of interest over the loan.',
  faqs: [
    ['How much down payment should I make?', 'A common guideline is 20% on a new car and 10% on used, with a term of 60 months or less — mainly to avoid owing more than the car is worth.'],
    ['Is a 72- or 84-month loan a bad idea?', 'It lowers the payment but adds substantial interest and keeps you “upside down” longer. Compare total interest at 60 vs 84 months in this calculator.'],
    ['Does the trade-in reduce sales tax?', 'In most states yes — tax applies to price minus trade-in. A handful of states tax the full price regardless.'],
    ['Should I get pre-approved before the dealer?', 'A bank or credit-union pre-approval gives you a rate to compare against dealer financing, which is often marked up.'],
  ],
},
];

export const CATEGORIES = ['All', 'Debt Payoff', 'Mortgage', 'Auto', 'Refinance', 'Loans'];

export const DEFAULT_DEBTS: Debt[] = [
  { name: 'Store card', balance: 800, apr: 26.99, minPayment: 35 },
  { name: 'Credit card', balance: 4500, apr: 21.99, minPayment: 110 },
  { name: 'Personal loan', balance: 9000, apr: 11.5, minPayment: 220 },
];
