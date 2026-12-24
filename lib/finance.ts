// Debtvia finance core — pure functions, shared by the UI and node tests.
// All rates are annual percentages (e.g. 6.5 means 6.5% APR). Money in dollars.

/** No percentage input (APR, fee %, tax %) may exceed 100. */
export const MAX_PERCENT = 100;
export const clampPercent = (v: number): number =>
  Number.isFinite(v) ? Math.min(MAX_PERCENT, Math.max(0, v)) : 0;

export const monthlyRate = (apr: number): number => apr / 100 / 12;

/** Standard amortizing monthly payment. */
export function pmt(principal: number, apr: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = monthlyRate(apr);
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

export function addMonths(date: Date, n: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + n, 1);
}

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const fmtDate = (d: Date): string => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

export interface ScheduleRow {
  n: number;
  date: Date;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface AmortizeOptions {
  principal: number;
  apr: number;
  payment: number;
  extraMonthly?: number;
  lumpSum?: number;
  startDate?: Date;
  paymentsPerYear?: number;
  maxPeriods?: number;
}

export type AmortizeResult =
  | { ok: false; error: string }
  | {
      ok: true;
      periods: number;
      months: number;
      years: number;
      totalInterest: number;
      totalPaid: number;
      payoffDate: Date;
      schedule: ScheduleRow[];
    };

/**
 * Simulate a single loan.
 * payment is per period (before extra); lumpSum is applied in period 1;
 * paymentsPerYear is 12 monthly, 26 biweekly half-payments.
 */
export function amortize(opts: AmortizeOptions): AmortizeResult {
  const {
    principal, apr, payment, extraMonthly = 0, lumpSum = 0,
    startDate = new Date(), paymentsPerYear = 12, maxPeriods = 1200,
  } = opts;
  if (!(principal > 0)) return { ok: false, error: 'Enter a balance greater than $0.' };
  if (!(apr >= 0)) return { ok: false, error: 'Enter an interest rate of 0% or more.' };
  if (apr > MAX_PERCENT) return { ok: false, error: 'Interest rate cannot be more than 100%. Enter a rate between 0% and 100%.' };
  if (!(payment > 0)) return { ok: false, error: 'Enter a monthly payment greater than $0.' };

  const r = apr / 100 / paymentsPerYear;
  const perPeriodExtra = (extraMonthly * 12) / paymentsPerYear;
  const firstInterest = principal * r;
  if (payment + perPeriodExtra <= firstInterest + 0.005 && lumpSum < principal) {
    return {
      ok: false,
      error: `That payment does not cover the monthly interest (about $${firstInterest.toFixed(2)} in the first month), so the balance would never go down. Increase the payment or lower the rate.`,
    };
  }

  let balance = principal;
  let totalInterest = 0;
  let totalPaid = 0;
  const schedule: ScheduleRow[] = [];
  let n = 0;
  while (balance > 0.005 && n < maxPeriods) {
    n += 1;
    const interest = balance * r;
    let due = payment + perPeriodExtra + (n === 1 ? lumpSum : 0);
    let principalPaid = due - interest;
    if (principalPaid >= balance) {
      principalPaid = balance;
      due = balance + interest;
    }
    balance -= principalPaid;
    totalInterest += interest;
    totalPaid += due;
    const monthsAhead = Math.round((n * 12) / paymentsPerYear);
    schedule.push({
      n,
      date: addMonths(startDate, monthsAhead),
      payment: due,
      principal: principalPaid,
      interest,
      balance: Math.max(0, balance),
    });
  }
  if (balance > 0.005) {
    return { ok: false, error: 'This loan would take more than 100 years to repay. Check the payment and rate.' };
  }
  const payoffDate = schedule.length ? schedule[schedule.length - 1].date : startDate;
  return {
    ok: true,
    periods: n,
    months: (n * 12) / paymentsPerYear,
    years: n / paymentsPerYear,
    totalInterest,
    totalPaid,
    payoffDate,
    schedule,
  };
}

export interface YearlyRow {
  year: number;
  paid: number;
  principal: number;
  interest: number;
  balance: number;
}

/** Yearly rollup of a monthly schedule for display tables. */
export function yearlySummary(schedule: ScheduleRow[]): YearlyRow[] {
  const rows: YearlyRow[] = [];
  for (let i = 0; i < schedule.length; i += 12) {
    const chunk = schedule.slice(i, i + 12);
    rows.push({
      year: Math.floor(i / 12) + 1,
      paid: chunk.reduce((s, r) => s + r.payment, 0),
      principal: chunk.reduce((s, r) => s + r.principal, 0),
      interest: chunk.reduce((s, r) => s + r.interest, 0),
      balance: chunk[chunk.length - 1].balance,
    });
  }
  return rows;
}

export interface Debt {
  name: string;
  balance: number;
  apr: number;
  minPayment: number;
}

export interface DebtOutcome {
  name: string;
  apr: number;
  startBalance: number;
  interestPaid: number;
  paidOffMonth: number;
  paidOffDate: Date;
}

export type SimulateDebtsResult =
  | { ok: false; error: string }
  | {
      ok: true;
      months: number;
      totalInterest: number;
      totalPaid: number;
      payoffDate: Date;
      order: string[];
      debts: DebtOutcome[];
      balanceSeries: { month: number; balance: number }[];
    };

/**
 * Multi-debt payoff simulation (snowball = smallest balance first,
 * avalanche = highest APR first). Minimum payments on every debt,
 * extra budget attacks the target debt; freed minimums roll over.
 */
export function simulateDebts(
  debts: Debt[],
  extraMonthly: number,
  strategy: 'snowball' | 'avalanche',
  startDate: Date = new Date(),
): SimulateDebtsResult {
  const clean = debts.filter((d) => d.balance > 0);
  if (!clean.length) return { ok: false, error: 'Add at least one debt with a balance above $0.' };
  for (const d of clean) {
    if (!(d.apr >= 0) || d.apr > MAX_PERCENT) {
      return { ok: false, error: `APR for “${d.name || 'each debt'}” must be between 0% and 100%.` };
    }
    if (!(d.minPayment > 0)) return { ok: false, error: `Enter a minimum payment for “${d.name || 'each debt'}”.` };
    const firstInterest = d.balance * monthlyRate(d.apr);
    if (d.minPayment <= firstInterest && clean.length === 1 && extraMonthly <= 0) {
      return { ok: false, error: `The minimum payment on “${d.name}” does not cover its monthly interest (about $${firstInterest.toFixed(2)}). Add extra money or raise the payment.` };
    }
  }
  const state = clean.map((d, i) => ({
    ...d, id: i, balance: d.balance, paidOffMonth: null as number | null, interestPaid: 0,
  }));
  const totalMin = state.reduce((s, d) => s + d.minPayment, 0);
  const budget = totalMin + Math.max(0, extraMonthly);
  let totalInterest = 0;
  let month = 0;
  const balanceSeries = [{ month: 0, balance: state.reduce((s, d) => s + d.balance, 0) }];
  const order: string[] = [];

  while (state.some((d) => d.balance > 0.005) && month < 1200) {
    month += 1;
    // Accrue interest
    for (const d of state) {
      if (d.balance <= 0) continue;
      const interest = d.balance * monthlyRate(d.apr);
      d.balance += interest;
      d.interestPaid += interest;
      totalInterest += interest;
    }
    let remaining = budget;
    // Minimums first
    for (const d of state) {
      if (d.balance <= 0 || remaining <= 0) continue;
      const pay = Math.min(d.minPayment, d.balance, remaining);
      d.balance -= pay;
      remaining -= pay;
      if (d.balance <= 0.005 && d.paidOffMonth === null) {
        d.balance = 0; d.paidOffMonth = month; order.push(d.name);
      }
    }
    // Extra attacks target debts in strategy order
    const targets = state
      .filter((d) => d.balance > 0.005)
      .sort((a, b) => (strategy === 'avalanche' ? b.apr - a.apr : a.balance - b.balance));
    for (const d of targets) {
      if (remaining <= 0) break;
      const pay = Math.min(d.balance, remaining);
      d.balance -= pay;
      remaining -= pay;
      if (d.balance <= 0.005 && d.paidOffMonth === null) {
        d.balance = 0; d.paidOffMonth = month; order.push(d.name);
      }
    }
    balanceSeries.push({ month, balance: state.reduce((s, d) => s + Math.max(0, d.balance), 0) });
  }
  if (state.some((d) => d.balance > 0.005)) {
    return { ok: false, error: 'With these payments the debts would take more than 100 years to clear. Increase the extra amount or the minimum payments.' };
  }
  return {
    ok: true,
    months: month,
    totalInterest,
    totalPaid: clean.reduce((s, d) => s + d.balance, 0) + totalInterest,
    payoffDate: addMonths(startDate, month),
    order,
    debts: state.map((d) => ({
      name: d.name, apr: d.apr, startBalance: clean[d.id].balance,
      interestPaid: d.interestPaid, paidOffMonth: d.paidOffMonth as number,
      paidOffDate: addMonths(startDate, d.paidOffMonth as number),
    })),
    balanceSeries,
  };
}

export interface RefinanceOptions {
  balance: number;
  currentApr: number;
  monthsRemaining: number;
  newApr: number;
  newMonths: number;
  closingCosts?: number;
  startDate?: Date;
}

export type RefinanceResult =
  | { ok: false; error: string }
  | {
      ok: true;
      currentPayment: number;
      newPayment: number;
      monthlySavings: number;
      currentTotalInterest: number;
      newTotalInterest: number;
      closingCosts: number;
      breakEvenMonths: number;
      lifetimeSavings: number;
      currentPayoffDate: Date;
      newPayoffDate: Date;
      worthIt: boolean;
    };

/** Refinance comparison: current loan vs new loan. */
export function refinance({
  balance, currentApr, monthsRemaining, newApr, newMonths, closingCosts = 0, startDate = new Date(),
}: RefinanceOptions): RefinanceResult {
  if (!(balance > 0)) return { ok: false, error: 'Enter a current balance greater than $0.' };
  if (!(currentApr >= 0) || currentApr > MAX_PERCENT || !(newApr >= 0) || newApr > MAX_PERCENT) {
    return { ok: false, error: 'Interest rates cannot be more than 100%. Enter rates between 0% and 100%.' };
  }
  if (!(monthsRemaining > 0) || !(newMonths > 0)) return { ok: false, error: 'Enter the remaining term and the new term.' };
  const currentPayment = pmt(balance, currentApr, monthsRemaining);
  const newPayment = pmt(balance, newApr, newMonths);
  const currentTotalInterest = currentPayment * monthsRemaining - balance;
  const newTotalInterest = newPayment * newMonths - balance;
  const monthlySavings = currentPayment - newPayment;
  const breakEvenMonths = monthlySavings > 0 ? closingCosts / monthlySavings : Infinity;
  const lifetimeSavings = currentTotalInterest - newTotalInterest - closingCosts;
  return {
    ok: true,
    currentPayment, newPayment, monthlySavings,
    currentTotalInterest, newTotalInterest,
    closingCosts, breakEvenMonths, lifetimeSavings,
    currentPayoffDate: addMonths(startDate, monthsRemaining),
    newPayoffDate: addMonths(startDate, newMonths),
    worthIt: lifetimeSavings > 0 && breakEvenMonths < newMonths,
  };
}

export type BiweeklyResult =
  | { ok: false; error: string }
  | {
      ok: true;
      monthlyPayment: number;
      halfPayment: number;
      monthly: Extract<AmortizeResult, { ok: true }>;
      biweekly: Extract<AmortizeResult, { ok: true }>;
      interestSaved: number;
      monthsSaved: number;
    };

/** Biweekly (26 half-payments/yr) vs monthly comparison. */
export function biweekly({
  balance, apr, years, startDate = new Date(),
}: { balance: number; apr: number; years: number; startDate?: Date }): BiweeklyResult {
  const months = Math.round(years * 12);
  const monthlyPayment = pmt(balance, apr, months);
  const monthly = amortize({ principal: balance, apr, payment: monthlyPayment, startDate });
  const half = monthlyPayment / 2;
  const bi = amortize({ principal: balance, apr, payment: half, startDate, paymentsPerYear: 26 });
  if (!monthly.ok) return monthly;
  if (!bi.ok) return bi;
  return {
    ok: true, monthlyPayment, halfPayment: half, monthly, biweekly: bi,
    interestSaved: monthly.totalInterest - bi.totalInterest,
    monthsSaved: monthly.months - bi.months,
  };
}

export const money = (v: number, cents = false): string =>
  (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });

export function durationText(months: number): string {
  const m = Math.round(months);
  const y = Math.floor(m / 12);
  const r = m % 12;
  if (y === 0) return `${r} month${r === 1 ? '' : 's'}`;
  if (r === 0) return `${y} year${y === 1 ? '' : 's'}`;
  return `${y} year${y === 1 ? '' : 's'}, ${r} month${r === 1 ? '' : 's'}`;
}
