import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pmt, amortize, yearlySummary, simulateDebts, refinance, biweekly, durationText, money } from '../lib/finance.ts';

const near = (a, b, tol = 1) => assert.ok(Math.abs(a - b) <= tol, `${a} not within ${tol} of ${b}`);

test('pmt: $300k, 6%, 30yr = $1,798.65', () => near(pmt(300000, 6, 360), 1798.65, 0.01));
test('pmt: 0% APR splits evenly', () => assert.equal(pmt(12000, 0, 12), 1000));
test('pmt: auto loan $30k, 7%, 60mo', () => near(pmt(30000, 7, 60), 594.04, 0.05));

test('amortize: standard mortgage ends at zero in 360 months', () => {
  const r = amortize({ principal: 300000, apr: 6, payment: pmt(300000, 6, 360) });
  assert.equal(r.ok, true);
  assert.equal(r.periods, 360);
  near(r.totalInterest, 347514, 5);
  near(r.schedule.at(-1).balance, 0, 0.01);
});

test('amortize: extra payment saves interest and time', () => {
  const base = amortize({ principal: 200000, apr: 6.5, payment: pmt(200000, 6.5, 360) });
  const extra = amortize({ principal: 200000, apr: 6.5, payment: pmt(200000, 6.5, 360), extraMonthly: 300 });
  assert.ok(extra.months < base.months);
  assert.ok(extra.totalInterest < base.totalInterest - 50000);
});

test('amortize: lump sum in month 1 reduces interest', () => {
  const base = amortize({ principal: 50000, apr: 10, payment: 1000 });
  const lump = amortize({ principal: 50000, apr: 10, payment: 1000, lumpSum: 10000 });
  assert.ok(lump.totalInterest < base.totalInterest);
  assert.ok(lump.months < base.months);
});

test('amortize: payment below interest is rejected with human error', () => {
  const r = amortize({ principal: 10000, apr: 24, payment: 150 });
  assert.equal(r.ok, false);
  assert.match(r.error, /does not cover the monthly interest/);
});

test('amortize: credit card $5,000 at 22% paying $200/mo', () => {
  const r = amortize({ principal: 5000, apr: 22, payment: 200 });
  assert.equal(r.ok, true);
  assert.equal(r.periods, 34);
  near(r.totalInterest, 1750, 25);
});

test('yearlySummary rolls up to schedule totals', () => {
  const r = amortize({ principal: 100000, apr: 5, payment: pmt(100000, 5, 180) });
  const rows = yearlySummary(r.schedule);
  assert.equal(rows.length, 15);
  near(rows.reduce((s, x) => s + x.interest, 0), r.totalInterest, 0.01);
  near(rows.at(-1).balance, 0, 0.01);
});

const debts = [
  { name: 'Store card', balance: 800, apr: 26, minPayment: 35 },
  { name: 'Credit card', balance: 4500, apr: 21, minPayment: 110 },
  { name: 'Personal loan', balance: 9000, apr: 11, minPayment: 220 },
];

test('snowball clears smallest balance first', () => {
  const r = simulateDebts(debts, 250, 'snowball');
  assert.equal(r.ok, true);
  assert.equal(r.order[0], 'Store card');
  assert.equal(r.order.length, 3);
});

test('avalanche costs no more interest than snowball', () => {
  const s = simulateDebts(debts, 250, 'snowball');
  const a = simulateDebts(debts, 250, 'avalanche');
  assert.ok(a.totalInterest <= s.totalInterest + 0.01);
});

test('more extra money = faster debt-free date', () => {
  const low = simulateDebts(debts, 0, 'avalanche');
  const high = simulateDebts(debts, 500, 'avalanche');
  assert.ok(high.months < low.months);
});

test('simulateDebts rejects empty list', () => {
  assert.equal(simulateDebts([], 100, 'snowball').ok, false);
});

test('refinance: break-even months = costs / monthly savings', () => {
  const r = refinance({ balance: 280000, currentApr: 7.5, monthsRemaining: 324, newApr: 6.25, newMonths: 360, closingCosts: 6000 });
  assert.equal(r.ok, true);
  assert.ok(r.monthlySavings > 0);
  near(r.breakEvenMonths, 6000 / r.monthlySavings, 0.01);
});

test('refinance: higher new rate is flagged not worth it', () => {
  const r = refinance({ balance: 20000, currentApr: 6, monthsRemaining: 48, newApr: 9, newMonths: 48, closingCosts: 500 });
  assert.equal(r.worthIt, false);
  assert.ok(r.monthlySavings < 0);
});

test('biweekly pays off years early and saves interest', () => {
  const r = biweekly({ balance: 300000, apr: 6.5, years: 30 });
  assert.equal(r.ok, true);
  assert.ok(r.interestSaved > 40000);
  assert.ok(r.monthsSaved > 36);
});

test('percent inputs above 100 are rejected everywhere', () => {
  assert.equal(amortize({ principal: 10000, apr: 150, payment: 500 }).ok, false);
  assert.equal(amortize({ principal: 10000, apr: 100, payment: 900 }).ok, true);
  assert.equal(simulateDebts([{ name: 'Card', balance: 1000, apr: 101, minPayment: 50 }], 0, 'snowball').ok, false);
  assert.equal(refinance({ balance: 20000, currentApr: 150, monthsRemaining: 48, newApr: 7, newMonths: 48 }).ok, false);
  assert.equal(refinance({ balance: 20000, currentApr: 9, monthsRemaining: 48, newApr: 101, newMonths: 48 }).ok, false);
  assert.equal(biweekly({ balance: 300000, apr: 120, years: 30 }).ok, false);
});

test('durationText and money formatting', () => {
  assert.equal(durationText(30), '2 years, 6 months');
  assert.equal(durationText(12), '1 year');
  assert.equal(money(1234567), '$1,234,567');
  assert.equal(money(-500), '-$500');
});

// --- Verification samples (docs/CALCULATOR-VERIFICATION.md, 2026-12-25) ---
// Expected values recomputed independently of this engine.
test('verification: known payments $200k/6%/360 and $100k/5%/180', () => {
  near(pmt(200000, 6, 360), 1199.10, 0.01);
  near(pmt(100000, 5, 180), 790.79, 0.01);
});

test('verification: loan payoff + credit card worked examples', () => {
  const loan = amortize({ principal: 25000, apr: 9.5, payment: 550 });
  assert.equal(loan.periods, 57); near(loan.totalInterest, 6112, 1);
  const loanExtra = amortize({ principal: 25000, apr: 9.5, payment: 550, extraMonthly: 150 });
  assert.equal(loanExtra.periods, 43); near(loan.totalInterest - loanExtra.totalInterest, 1612, 1);
  const card = amortize({ principal: 6500, apr: 24.99, payment: 250 });
  assert.equal(card.periods, 38); near(card.totalInterest, 2957, 1);
});

test('verification: snowball/avalanche default debts, $300 extra', () => {
  const ds = [
    { name: 'Store card', balance: 800, apr: 26.99, minPayment: 35 },
    { name: 'Credit card', balance: 4500, apr: 21.99, minPayment: 110 },
    { name: 'Personal loan', balance: 9000, apr: 11.5, minPayment: 220 },
  ];
  for (const strat of ['snowball', 'avalanche']) {
    const r = simulateDebts(ds, 300, strat);
    assert.equal(r.months, 25); near(r.totalInterest, 2222, 1);
    assert.equal(r.debts[0].paidOffMonth, 3);
  }
});

test('verification: refinance + car refinance worked examples', () => {
  const r = refinance({ balance: 320000, currentApr: 7.5, monthsRemaining: 324, newApr: 6.25, newMonths: 360, closingCosts: 6500 });
  near(r.monthlySavings, 336.05, 0.05); near(r.breakEvenMonths, 19.3, 0.1); near(r.lifetimeSavings, 31451, 2);
  const car = refinance({ balance: 24000, currentApr: 11.5, monthsRemaining: 48, newApr: 7.5, newMonths: 48, closingCosts: 0 });
  near(car.currentPayment, 626.14, 0.01); near(car.newPayment, 580.29, 0.01);
});

test('verification: mortgage extra, biweekly, amortization examples', () => {
  const pay = pmt(340000, 6.75, 336); near(pay, 2254.97, 0.01);
  const base = amortize({ principal: 340000, apr: 6.75, payment: pay });
  const extra = amortize({ principal: 340000, apr: 6.75, payment: pay, extraMonthly: 300 });
  assert.equal(extra.periods, 247); near(base.totalInterest - extra.totalInterest, 128873, 2);
  const bi = biweekly({ balance: 300000, apr: 6.5, years: 30 });
  near(bi.monthlyPayment, 1896.20, 0.01); near(bi.interestSaved, 88122, 2);
  near(pmt(250000, 6.25, 360), 1539.29, 0.01);
});

test('verification: personal + auto loan examples', () => {
  near(pmt(15000, 11.9, 48), 394.27, 0.01);
  const financed = 35000 + 35000 * 0.07 + 400 - 5000;
  assert.equal(financed, 32850);
  near(pmt(financed, 7.9, 60), 664.51, 0.01);
});
