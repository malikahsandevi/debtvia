// Per-calculator result builders: turn field values into headline, boxes,
// verdict, chart series and schedule table. Math lives in lib/finance.ts.
import {
  pmt, amortize, yearlySummary, simulateDebts, refinance, biweekly,
  money, durationText, fmtDate, addMonths,
  type AmortizeResult, type Debt, type RefinanceResult, type ScheduleRow,
} from './finance';

export interface ResultBox { k: string; v: string; s?: string; cls?: 'good' | 'warn' }
export interface ChartSeries { label: string; color: string; points: { x: number; y: number }[] }
export interface ResultTable {
  title: string;
  sub?: string;
  head: string[];
  rows: string[][];
  csv?: string;
  csvName?: string;
}
export type CalcResult =
  | { ok: false; error: string }
  | {
      ok: true;
      headlineLabel: string;
      headline: string;
      headlineSub: string;
      boxes: ResultBox[];
      verdict?: { type: 'good' | 'warn'; text: string } | null;
      chart?: { title: string; series: ChartSeries[] } | null;
      table?: ResultTable | null;
    };

type OkAmortize = Extract<AmortizeResult, { ok: true }>;
type State = Record<string, number>;

const balanceSeries = (schedule: ScheduleRow[], principal: number) => [
  { x: 0, y: principal },
  ...schedule.map((r) => ({ x: Math.round(r.n), y: r.balance })),
];

function scheduleTable(schedule: ScheduleRow[], title: string): ResultTable {
  const rows = yearlySummary(schedule);
  const csvRows: (string | number)[][] = [
    ['Payment', 'Date', 'Payment amount', 'Principal', 'Interest', 'Balance'],
    ...schedule.map((r) => [r.n, fmtDate(r.date), r.payment.toFixed(2), r.principal.toFixed(2), r.interest.toFixed(2), r.balance.toFixed(2)]),
  ];
  return {
    title,
    sub: 'Yearly summary below. Download the CSV for every monthly payment.',
    head: ['Year', 'Paid', 'Principal', 'Interest', 'Balance left'],
    rows: rows.map((r) => [`Year ${r.year}`, money(r.paid), money(r.principal), money(r.interest), money(r.balance)]),
    csv: csvRows.map((r) => r.join(',')).join('\n'),
    csvName: 'debtvia-amortization-schedule.csv',
  };
}

const payoffResult = (
  r: OkAmortize,
  principal: number,
  extraBoxes: ResultBox[] = [],
  verdict: { type: 'good' | 'warn'; text: string } | null = null,
  chartExtra: { label: string; points: { x: number; y: number }[] } | null = null,
): Extract<CalcResult, { ok: true }> => ({
  ok: true,
  headlineLabel: 'Debt-free date',
  headline: fmtDate(r.payoffDate),
  headlineSub: `Paid off in ${durationText(r.months)} (${Math.round(r.months)} monthly payments)`,
  boxes: [
    { k: 'Total interest', v: money(r.totalInterest), cls: 'warn' },
    { k: 'Total paid', v: money(r.totalPaid) },
    ...extraBoxes,
  ],
  verdict,
  chart: {
    title: 'Balance over time',
    series: [
      ...(chartExtra ? [{ label: chartExtra.label, color: '#f5a623', points: chartExtra.points }] : []),
      { label: 'Your balance', color: '#2fe0a0', points: balanceSeries(r.schedule, principal) },
    ],
  },
  table: scheduleTable(r.schedule, 'Payoff schedule'),
});

function debtPlan(s: State, debts: Debt[], strategy: 'snowball' | 'avalanche'): CalcResult {
  const r = simulateDebts(debts, s.extra, strategy);
  if (!r.ok) return r;
  const other = simulateDebts(debts, s.extra, strategy === 'snowball' ? 'avalanche' : 'snowball');
  const diff = other.ok ? other.totalInterest - r.totalInterest : 0;
  const totalMin = debts.reduce((sum, d) => sum + (d.balance > 0 ? d.minPayment : 0), 0);
  const sorted = [...r.debts].sort((a, b) => a.paidOffMonth - b.paidOffMonth);
  return {
    ok: true,
    headlineLabel: 'Debt-free date',
    headline: fmtDate(r.payoffDate),
    headlineSub: `All ${r.debts.length} debts cleared in ${durationText(r.months)} paying ${money(totalMin + s.extra)} a month in total`,
    boxes: [
      { k: 'Total interest', v: money(r.totalInterest), cls: 'warn' },
      { k: 'Total paid', v: money(r.totalPaid) },
      { k: 'Monthly budget', v: money(totalMin + s.extra), s: `${money(totalMin)} minimums + ${money(s.extra)} extra` },
      {
        k: strategy === 'snowball' ? 'Avalanche would cost' : 'Snowball would cost',
        v: other.ok ? money(other.totalInterest) : '—',
        s: other.ok ? (diff > 1 ? `${money(diff)} more interest` : diff < -1 ? `${money(-diff)} less interest` : 'about the same') : '',
      },
    ],
    verdict: strategy === 'snowball'
      ? { type: 'good', text: `First win: “${r.order[0]}” is gone in ${r.debts.find((d) => d.name === r.order[0])?.paidOffMonth} months. Its payment then rolls into the next debt — that roll-over is the snowball.` }
      : { type: 'good', text: `Highest rate first (“${r.order[0]}”) keeps total interest as low as possible${diff > 1 ? ` — ${money(diff)} less than snowball on these debts` : ''}.` },
    chart: {
      title: 'Total debt over time',
      series: [{ label: 'Total balance', color: '#2fe0a0', points: r.balanceSeries.map((p) => ({ x: p.month, y: p.balance })) }],
    },
    table: {
      title: 'Payoff order',
      sub: 'The order debts are cleared and what each one costs in interest.',
      head: ['Order', 'Debt', 'Balance', 'APR', 'Interest paid', 'Gone by'],
      rows: sorted.map((d, i) => [
        `${i + 1}`, d.name, money(d.startBalance), `${d.apr}%`, money(d.interestPaid), fmtDate(d.paidOffDate),
      ]),
      csv: [['Order', 'Debt', 'Balance', 'APR', 'Interest paid', 'Paid off'],
        ...sorted.map((d, i) => [i + 1, d.name, d.startBalance, d.apr, d.interestPaid.toFixed(2), fmtDate(d.paidOffDate)])]
        .map((row) => row.join(',')).join('\n'),
      csvName: 'debtvia-payoff-plan.csv',
    },
  };
}

function refiResult(r: RefinanceResult, isCar = false): CalcResult {
  if (!r.ok) return r;
  const be = Number.isFinite(r.breakEvenMonths) ? Math.ceil(r.breakEvenMonths) : null;
  return {
    ok: true,
    headlineLabel: r.monthlySavings > 0 ? 'Monthly saving' : 'Monthly change',
    headline: r.monthlySavings > 0 ? money(r.monthlySavings, true) : `+${money(-r.monthlySavings, true)}`,
    headlineSub: r.monthlySavings > 0
      ? `Payment drops from ${money(r.currentPayment, true)} to ${money(r.newPayment, true)}`
      : `Payment rises from ${money(r.currentPayment, true)} to ${money(r.newPayment, true)}`,
    boxes: [
      {
        k: 'Break-even point',
        v: be !== null && be > 0 ? `${be} months` : be === 0 ? 'Immediate' : 'Never',
        s: be ? `debt-free on costs by ${fmtDate(addMonths(new Date(), be))}` : 'no monthly saving to recover costs',
        cls: be !== null && be <= 36 ? 'good' : 'warn',
      },
      { k: 'Lifetime saving', v: money(r.lifetimeSavings), s: 'interest saved minus fees', cls: r.lifetimeSavings > 0 ? 'good' : 'warn' },
      { k: 'Interest, current loan', v: money(r.currentTotalInterest) },
      { k: 'Interest, new loan', v: money(r.newTotalInterest) },
      { k: 'Current payoff', v: fmtDate(r.currentPayoffDate) },
      { k: 'New payoff', v: fmtDate(r.newPayoffDate), cls: r.newPayoffDate > r.currentPayoffDate ? 'warn' : 'good' },
    ],
    verdict: r.worthIt
      ? { type: 'good', text: `Refinancing pays for itself in ${be} months and saves ${money(r.lifetimeSavings)} over the life of the loan — worth it if you keep the ${isCar ? 'car' : 'loan'} past the break-even point.` }
      : {
          type: 'warn',
          text: r.lifetimeSavings <= 0
            ? `Despite the payment change, this refinance costs ${money(-r.lifetimeSavings)} more over the full term once fees and the longer schedule are counted. A shorter new term or lower fees could flip it.`
            : 'The break-even point is too far out for the saving to be reliable. Negotiate lower closing costs or wait for a bigger rate drop.',
        },
  };
}

export const COMPUTE: Record<string, (s: State, debts: Debt[] | null) => CalcResult> = {
  'loan-payoff-calculator': (s) => {
    const r = amortize({ principal: s.balance, apr: s.apr, payment: s.payment, extraMonthly: s.extra });
    if (!r.ok) return r;
    const base = s.extra > 0 ? amortize({ principal: s.balance, apr: s.apr, payment: s.payment }) : null;
    return payoffResult(
      r, s.balance,
      [
        { k: 'Monthly payment', v: money(s.payment + s.extra, true) },
        { k: 'Interest vs balance', v: `${Math.round((r.totalInterest / s.balance) * 100)}%`, s: 'of the amount owed' },
      ],
      base?.ok ? { type: 'good', text: `The extra ${money(s.extra)} a month clears this loan ${durationText(base.months - r.months)} sooner and saves ${money(base.totalInterest - r.totalInterest)} in interest.` } : null,
      base?.ok ? { label: 'Without extra', points: balanceSeries(base.schedule, s.balance) } : null,
    );
  },

  'extra-payment-calculator': (s) => {
    const base = amortize({ principal: s.balance, apr: s.apr, payment: s.payment });
    if (!base.ok) return base;
    const r = amortize({ principal: s.balance, apr: s.apr, payment: s.payment, extraMonthly: s.extra, lumpSum: s.lump });
    if (!r.ok) return r;
    const saved = base.totalInterest - r.totalInterest;
    return {
      ...payoffResult(r, s.balance, [], null, { label: 'Without extra', points: balanceSeries(base.schedule, s.balance) }),
      headlineLabel: 'Interest saved',
      headline: money(saved),
      headlineSub: `Debt-free ${fmtDate(r.payoffDate)} instead of ${fmtDate(base.payoffDate)} — ${durationText(base.months - r.months)} sooner`,
      boxes: [
        { k: 'New payoff date', v: fmtDate(r.payoffDate), cls: 'good' },
        { k: 'Time saved', v: durationText(base.months - r.months), cls: 'good' },
        { k: 'Interest with extra', v: money(r.totalInterest) },
        { k: 'Interest without extra', v: money(base.totalInterest), cls: 'warn' },
      ],
      verdict: saved > 0
        ? { type: 'good', text: `Every extra dollar goes to principal, so it stops being charged ${s.apr}% interest for the rest of the loan. That is why ${money(s.extra)} a month is worth ${money(saved)}.` }
        : { type: 'warn', text: 'Add an extra monthly amount or a lump sum to see the saving.' },
    };
  },

  'credit-card-payoff-calculator': (s) => {
    const r = amortize({ principal: s.balance, apr: s.apr, payment: s.payment, extraMonthly: s.extra });
    if (!r.ok) return r;
    return payoffResult(
      r, s.balance,
      [
        { k: 'First month interest', v: money((s.balance * s.apr) / 1200, true), s: 'of your first payment', cls: 'warn' },
        { k: 'Monthly payment', v: money(s.payment + s.extra, true) },
      ],
      {
        type: r.months <= 36 ? 'good' : 'warn',
        text: r.months <= 36
          ? `At ${money(s.payment + s.extra)} a month this card is gone in ${durationText(r.months)}. Keep new purchases off it so the date stays real.`
          : `This takes ${durationText(r.months)} and ${money(r.totalInterest)} of interest. Even $50 more a month would cut both noticeably — try it with the extra field.`,
      },
    );
  },

  'debt-snowball-calculator': (s, debts) => debtPlan(s, debts ?? [], 'snowball'),
  'debt-avalanche-calculator': (s, debts) => debtPlan(s, debts ?? [], 'avalanche'),

  'refinance-break-even-calculator': (s) => refiResult(refinance({
    balance: s.balance, currentApr: s.currentApr, monthsRemaining: Math.round(s.monthsRemaining * 12),
    newApr: s.newApr, newMonths: Math.round(s.newYears * 12), closingCosts: s.closing,
  })),

  'car-loan-refinance-calculator': (s) => refiResult(refinance({
    balance: s.balance, currentApr: s.currentApr, monthsRemaining: s.monthsRemaining,
    newApr: s.newApr, newMonths: s.newMonths, closingCosts: s.fees,
  }), true),

  'mortgage-extra-payment-calculator': (s) => {
    const months = Math.round(s.years * 12);
    const payment = pmt(s.balance, s.apr, months);
    const base = amortize({ principal: s.balance, apr: s.apr, payment });
    const r = amortize({ principal: s.balance, apr: s.apr, payment, extraMonthly: s.extra, lumpSum: s.lump });
    if (!r.ok) return r;
    if (!base.ok) return base;
    const saved = base.totalInterest - r.totalInterest;
    return {
      ...payoffResult(r, s.balance, [], null, { label: 'Without extra', points: balanceSeries(base.schedule, s.balance) }),
      headlineLabel: 'Interest saved',
      headline: money(saved),
      headlineSub: `Mortgage gone ${fmtDate(r.payoffDate)} — ${durationText(base.months - r.months)} early`,
      boxes: [
        { k: 'Required payment', v: money(payment, true), s: 'principal & interest' },
        { k: 'New payoff date', v: fmtDate(r.payoffDate), cls: 'good' },
        { k: 'Interest with extra', v: money(r.totalInterest) },
        { k: 'Interest without extra', v: money(base.totalInterest), cls: 'warn' },
      ],
      verdict: saved > 0
        ? { type: 'good', text: `Tell your servicer the extra ${money(s.extra)} is “principal only” so it reduces the balance immediately instead of sitting as a future payment.` }
        : { type: 'warn', text: 'Add an extra monthly amount or a lump sum to see how much sooner the mortgage ends.' },
    };
  },

  'biweekly-mortgage-calculator': (s) => {
    const r = biweekly({ balance: s.balance, apr: s.apr, years: s.years });
    if (!r.ok) return r;
    return {
      ok: true,
      headlineLabel: 'Interest saved with biweekly',
      headline: money(r.interestSaved),
      headlineSub: `Paid off ${fmtDate(r.biweekly.payoffDate)} instead of ${fmtDate(r.monthly.payoffDate)} — ${durationText(r.monthsSaved)} sooner`,
      boxes: [
        { k: 'Biweekly payment', v: money(r.halfPayment, true), s: 'every 2 weeks, 26×/year', cls: 'good' },
        { k: 'Monthly payment', v: money(r.monthlyPayment, true), s: '12×/year' },
        { k: 'Interest, biweekly', v: money(r.biweekly.totalInterest), cls: 'good' },
        { k: 'Interest, monthly', v: money(r.monthly.totalInterest), cls: 'warn' },
      ],
      verdict: { type: 'good', text: `You can get almost the same result free: add ${money(r.monthlyPayment / 12)} extra principal to each monthly payment instead of paying a biweekly program.` },
      chart: {
        title: 'Balance over time',
        series: [
          { label: 'Monthly', color: '#f5a623', points: balanceSeries(r.monthly.schedule, s.balance) },
          { label: 'Biweekly', color: '#2fe0a0', points: r.biweekly.schedule.map((row, i) => ({ x: Math.round(((i + 1) * 12) / 26), y: row.balance })) },
        ],
      },
      table: scheduleTable(r.monthly.schedule, 'Standard monthly schedule'),
    };
  },

  'amortization-calculator': (s) => {
    const months = Math.round(s.years * 12);
    const payment = pmt(s.amount, s.apr, months);
    const r = amortize({ principal: s.amount, apr: s.apr, payment, extraMonthly: s.extra });
    if (!r.ok) return r;
    return {
      ...payoffResult(r, s.amount),
      headlineLabel: 'Monthly payment',
      headline: money(payment + s.extra, true),
      headlineSub: s.extra > 0
        ? `${money(payment, true)} required + ${money(s.extra)} extra — loan ends ${fmtDate(r.payoffDate)}`
        : `Paid off ${fmtDate(r.payoffDate)} after ${months} payments`,
      boxes: [
        { k: 'Total interest', v: money(r.totalInterest), cls: 'warn' },
        { k: 'Total of all payments', v: money(r.totalPaid) },
        { k: 'Payoff date', v: fmtDate(r.payoffDate), cls: 'good' },
        { k: 'Interest share', v: `${Math.round((r.totalInterest / r.totalPaid) * 100)}%`, s: 'of everything you pay' },
      ],
    };
  },

  'personal-loan-calculator': (s) => {
    const payment = pmt(s.amount, s.apr, s.months);
    const r = amortize({ principal: s.amount, apr: s.apr, payment });
    if (!r.ok) return r;
    const received = s.amount * (1 - s.fee / 100);
    const totalCost = r.totalPaid - received;
    return {
      ...payoffResult(r, s.amount),
      headlineLabel: 'Monthly payment',
      headline: money(payment, true),
      headlineSub: `${s.months} payments · paid off ${fmtDate(r.payoffDate)}`,
      boxes: [
        { k: 'You receive', v: money(received), s: s.fee > 0 ? `after ${s.fee}% origination fee` : 'no origination fee', cls: s.fee > 0 ? 'warn' : 'good' },
        { k: 'Total interest', v: money(r.totalInterest), cls: 'warn' },
        { k: 'Total cost of borrowing', v: money(totalCost), s: 'interest + fees' },
        { k: 'Total repaid', v: money(r.totalPaid) },
      ],
      verdict: s.fee > 0
        ? { type: 'warn', text: `The ${s.fee}% fee means you borrow ${money(s.amount)} but receive ${money(received)}. Compare offers by total cost, not just APR.` }
        : { type: 'good', text: 'No origination fee on this offer. Compare the total cost figure against other lenders before signing.' },
    };
  },

  'auto-loan-calculator': (s) => {
    const taxable = Math.max(0, s.price - s.trade);
    const tax = (taxable * s.tax) / 100;
    const financed = s.price + tax + s.fees - s.down - s.trade;
    if (financed <= 0) {
      return { ok: false, error: 'Your down payment and trade-in cover the whole car — no loan needed. Reduce them to model a loan.' };
    }
    const payment = pmt(financed, s.apr, s.months);
    const r = amortize({ principal: financed, apr: s.apr, payment });
    if (!r.ok) return r;
    return {
      ...payoffResult(r, financed),
      headlineLabel: 'Monthly payment',
      headline: money(payment, true),
      headlineSub: `${s.months} months · paid off ${fmtDate(r.payoffDate)}`,
      boxes: [
        { k: 'Amount financed', v: money(financed), s: `incl. ${money(tax)} sales tax` },
        { k: 'Total interest', v: money(r.totalInterest), cls: 'warn' },
        { k: 'Total cost of car', v: money(s.down + s.trade + r.totalPaid), s: 'down + trade + all payments' },
        {
          k: 'Loan-to-price',
          v: `${Math.round((financed / s.price) * 100)}%`,
          s: financed > s.price ? 'financing more than the price' : 'of the car price',
          cls: financed > s.price ? 'warn' : 'good',
        },
      ],
      verdict: s.months > 60
        ? { type: 'warn', text: `A ${s.months}-month term keeps the payment low but adds interest and keeps you owing more than the car is worth for longer. Try 60 months to compare.` }
        : { type: 'good', text: 'A term of 60 months or less with a real down payment keeps you ahead of depreciation in most cases.' },
    };
  },
};
