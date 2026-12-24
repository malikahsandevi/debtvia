// Debtvia front-end: builds calculator UI from page config, instant recalculation.
import { pmt, amortize, yearlySummary, simulateDebts, refinance, biweekly, money, durationText, fmtDate, addMonths } from './finance.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- FAQ accordions (all pages) ---------- */
$$('.faq button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const wasOpen = item.classList.contains('open');
    $$('.faq.open').forEach((f) => f.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
    btn.setAttribute('aria-expanded', String(!wasOpen));
  });
});

/* ---------- Mobile nav ---------- */
const menuBtn = $('.menu-btn');
if (menuBtn) menuBtn.addEventListener('click', () => $('.main-nav').classList.toggle('open'));

/* ---------- Home search + category filter ---------- */
const searchInput = $('#calc-search');
if (searchInput) {
  const cards = $$('.calc-card[data-name]');
  const chips = $$('.chip[data-cat]');
  let cat = 'All';
  const apply = () => {
    const q = searchInput.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach((c) => {
      const show = (cat === 'All' || c.dataset.cat === cat) &&
        (!q || c.dataset.name.toLowerCase().includes(q) || c.dataset.cat.toLowerCase().includes(q));
      c.style.display = show ? '' : 'none';
      if (show) visible += 1;
    });
    $('#no-results').style.display = visible ? 'none' : 'block';
  };
  searchInput.addEventListener('input', apply);
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    cat = chip.dataset.cat;
    apply();
  }));
}

/* ---------- Calculator engine ---------- */

function initCalculator(cfg) {
  const fieldsEl = $('#fields');
  const params = new URLSearchParams(location.search);
  const state = {};

  cfg.fields.forEach((f) => {
    const fromUrl = parseFloat(params.get(f.id));
    state[f.id] = Number.isFinite(fromUrl) ? fromUrl : f.def;
    const wrap = document.createElement('div');
    wrap.className = 'field';
    const affix = f.format === 'money' ? ['$', ''] : f.format === 'percent' ? ['', '%'] : ['', f.suffix || ''];
    wrap.innerHTML = `
      <div class="field-head">
        <label for="in-${f.id}">${f.label}</label>
        <div class="input-wrap">${affix[0] ? `<span class="prefix">${affix[0]}</span>` : ''}
          <input id="in-${f.id}" type="number" inputmode="decimal" step="${f.step}" value="${state[f.id]}">
          ${affix[1] ? `<span class="suffix">${affix[1]}</span>` : ''}
        </div>
      </div>
      <input type="range" id="rg-${f.id}" min="${f.min}" max="${f.max}" step="${f.step}" value="${Math.min(f.max, Math.max(f.min, state[f.id]))}" aria-label="${f.label} slider">
      ${f.hint ? `<div class="hint">${f.hint}</div>` : ''}`;
    fieldsEl.appendChild(wrap);
    const input = $(`#in-${f.id}`, wrap);
    const range = $(`#rg-${f.id}`, wrap);
    const paint = () => {
      const pct = ((Math.min(f.max, Math.max(f.min, state[f.id])) - f.min) / (f.max - f.min)) * 100;
      range.style.setProperty('--fill', pct + '%');
    };
    paint();
    input.addEventListener('input', () => {
      state[f.id] = parseFloat(input.value);
      if (Number.isFinite(state[f.id])) range.value = Math.min(f.max, Math.max(f.min, state[f.id]));
      paint(); update();
    });
    range.addEventListener('input', () => {
      state[f.id] = parseFloat(range.value);
      input.value = state[f.id];
      paint(); update();
    });
  });

  /* Multi-debt editor (snowball / avalanche) */
  let debts = cfg.defaultDebts ? structuredClone(cfg.defaultDebts) : null;
  if (debts) {
    try {
      const restored = JSON.parse(localStorage.getItem('debtvia-restore-debts') || 'null');
      if (Array.isArray(restored) && restored.length) debts = restored;
      localStorage.removeItem('debtvia-restore-debts');
    } catch { /* ignore */ }
  }
  if (debts) {
    const debtsEl = document.createElement('div');
    debtsEl.id = 'debts';
    fieldsEl.appendChild(debtsEl);
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn btn-ghost btn-sm';
    addBtn.textContent = '+ Add a debt';
    addBtn.addEventListener('click', () => {
      debts.push({ name: `Debt ${debts.length + 1}`, balance: 1000, apr: 19.99, minPayment: 40 });
      renderDebts(); update();
    });
    fieldsEl.appendChild(addBtn);

    function renderDebts() {
      debtsEl.innerHTML = '';
      debts.forEach((d, i) => {
        const row = document.createElement('div');
        row.className = 'debt-row';
        row.innerHTML = `
          <div class="debt-row-head">
            <input type="text" value="${d.name.replace(/"/g, '&quot;')}" aria-label="Debt name" data-k="name">
            <button type="button" class="icon-btn" aria-label="Remove ${d.name}" title="Remove debt">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2m1 0-1 14H8L7 6"/></svg>
            </button>
          </div>
          <div class="debt-fields">
            <div><label>Balance</label><div class="input-wrap"><span class="prefix">$</span><input type="number" inputmode="decimal" data-k="balance" value="${d.balance}"></div></div>
            <div><label>APR</label><div class="input-wrap"><input type="number" inputmode="decimal" step="0.1" data-k="apr" value="${d.apr}"><span class="suffix">%</span></div></div>
            <div><label>Minimum / mo</label><div class="input-wrap"><span class="prefix">$</span><input type="number" inputmode="decimal" data-k="minPayment" value="${d.minPayment}"></div></div>
          </div>`;
        $$('input', row).forEach((inp) => inp.addEventListener('input', () => {
          const k = inp.dataset.k;
          debts[i][k] = k === 'name' ? inp.value : parseFloat(inp.value) || 0;
          update();
        }));
        $('.icon-btn', row).addEventListener('click', () => {
          debts.splice(i, 1);
          renderDebts(); update();
        });
        debtsEl.appendChild(row);
      });
    }
    renderDebts();
  }

  let lastTable = null;

  function update() {
    const result = COMPUTE[cfg.slug](state, debts);
    const errBox = $('#calc-error');
    if (!result || result.ok === false) {
      errBox.textContent = result?.error || 'Check your numbers and try again.';
      errBox.classList.add('show');
      $('#headline').textContent = '—';
      $('#headline-sub').textContent = '';
      $('#result-grid').innerHTML = '';
      $('#verdict').innerHTML = '';
      $('#chart-slot').innerHTML = '';
      $('#table-slot').innerHTML = '';
      lastTable = null;
      return;
    }
    errBox.classList.remove('show');
    $('#headline-label').textContent = result.headlineLabel;
    $('#headline').textContent = result.headline;
    $('#headline-sub').textContent = result.headlineSub || '';
    $('#result-grid').innerHTML = result.boxes.map((b) => `
      <div class="result-box ${b.cls || ''}"><div class="k">${b.k}</div><div class="v">${b.v}</div>${b.s ? `<div class="s">${b.s}</div>` : ''}</div>`).join('');
    $('#verdict').innerHTML = result.verdict ? `
      <div class="verdict ${result.verdict.type}">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${result.verdict.type === 'good' ? '<path d="M20 6 9 17l-5-5"/>' : '<path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'}</svg>
        <span>${result.verdict.text}</span>
      </div>` : '';
    $('#chart-slot').innerHTML = result.chart ? chartHtml(result.chart) : '';
    lastTable = result.table || null;
    $('#table-slot').innerHTML = result.table ? `
      <div class="panel" style="margin-top:22px">
        <h2>${result.table.title}</h2>
        <p class="panel-sub">${result.table.sub || ''}</p>
        <div class="table-wrap"><table><thead><tr>${result.table.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${result.table.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      </div>` : '';
    // Shareable URL
    const qs = new URLSearchParams();
    cfg.fields.forEach((f) => { if (state[f.id] !== f.def) qs.set(f.id, state[f.id]); });
    history.replaceState(null, '', qs.toString() ? `?${qs}` : location.pathname);
    window.__debtviaCurrent = {
      slug: cfg.slug,
      calculatorName: document.querySelector('h1')?.textContent || cfg.slug,
      inputs: { ...state },
      debts: debts ? structuredClone(debts) : null,
      headline: result.headline,
      headlineSub: result.headlineSub || '',
      url: location.pathname + (qs.toString() ? `?${qs}` : ''),
    };
  }

  $('#copy-link').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link copied'; }
    catch { e.target.textContent = 'Copy the URL from your browser'; }
    setTimeout(() => { e.target.textContent = 'Copy share link'; }, 2200);
  });
  $('#download-csv').addEventListener('click', () => {
    if (!lastTable?.csv) return;
    const blob = new Blob([lastTable.csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = lastTable.csvName || 'debtvia-schedule.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('#print-btn').addEventListener('click', () => window.print());

  update();
}

function chartHtml(chart) {
  const W = 560, H = 210, PAD = { l: 8, r: 8, t: 14, b: 26 };
  const all = chart.series.flatMap((s) => s.points);
  const maxX = Math.max(...all.map((p) => p.x), 1);
  const maxY = Math.max(...all.map((p) => p.y), 1);
  const X = (x) => PAD.l + (x / maxX) * (W - PAD.l - PAD.r);
  const Y = (y) => H - PAD.b - (y / maxY) * (H - PAD.t - PAD.b);
  const paths = chart.series.map((s) => {
    const pts = s.points.filter((_, i) => i % Math.ceil(s.points.length / 90) === 0 || i === s.points.length - 1);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
    const area = `${line} L${X(pts.at(-1).x).toFixed(1)},${H - PAD.b} L${X(pts[0].x).toFixed(1)},${H - PAD.b} Z`;
    return `<path d="${area}" fill="${s.color}" opacity="0.14"/><path d="${line}" fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  }).join('');
  const years = Math.max(1, Math.round(maxX / 12));
  return `<div class="chart-box"><div class="k">${chart.title}</div>
    <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${chart.title}">
      <line x1="${PAD.l}" y1="${H - PAD.b}" x2="${W - PAD.r}" y2="${H - PAD.b}" stroke="rgba(255,255,255,.18)"/>
      ${paths}
      <text x="${PAD.l}" y="${H - 6}" fill="#93a8c2" font-size="12">Now</text>
      <text x="${W - PAD.r}" y="${H - 6}" fill="#93a8c2" font-size="12" text-anchor="end">${years} year${years === 1 ? '' : 's'}</text>
      <text x="${PAD.l}" y="12" fill="#93a8c2" font-size="12">${money(maxY)}</text>
    </svg>
    <div class="legend">${chart.series.map((s) => `<span><i style="background:${s.color}"></i>${s.label}</span>`).join('')}</div>
  </div>`;
}

const balanceSeries = (schedule, principal) => [
  { x: 0, y: principal },
  ...schedule.map((r) => ({ x: Math.round(r.n), y: r.balance })),
];

function scheduleTable(schedule, principal, title) {
  const rows = yearlySummary(schedule);
  const csvRows = [['Payment', 'Date', 'Payment amount', 'Principal', 'Interest', 'Balance'],
    ...schedule.map((r) => [r.n, fmtDate(r.date), r.payment.toFixed(2), r.principal.toFixed(2), r.interest.toFixed(2), r.balance.toFixed(2)])];
  return {
    title,
    sub: 'Yearly summary below. Download the CSV for every monthly payment.',
    head: ['Year', 'Paid', 'Principal', 'Interest', 'Balance left'],
    rows: rows.map((r) => [`Year ${r.year}`, money(r.paid), money(r.principal), money(r.interest), money(r.balance)]),
    csv: csvRows.map((r) => r.join(',')).join('\n'),
    csvName: 'debtvia-amortization-schedule.csv',
  };
}

const payoffResult = (r, principal, extraBoxes = [], verdict = null, chartExtra = null) => ({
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
  table: scheduleTable(r.schedule, principal, 'Payoff schedule'),
});

const COMPUTE = {
  'loan-payoff-calculator': (s) => {
    const r = amortize({ principal: s.balance, apr: s.apr, payment: s.payment, extraMonthly: s.extra });
    if (!r.ok) return r;
    const base = s.extra > 0 ? amortize({ principal: s.balance, apr: s.apr, payment: s.payment }) : null;
    return payoffResult(r, s.balance,
      [{ k: 'Monthly payment', v: money(s.payment + s.extra, true) },
       { k: 'Interest vs balance', v: `${Math.round((r.totalInterest / s.balance) * 100)}%`, s: 'of the amount owed' }],
      base?.ok ? { type: 'good', text: `The extra ${money(s.extra)} a month clears this loan ${durationText(base.months - r.months)} sooner and saves ${money(base.totalInterest - r.totalInterest)} in interest.` } : null,
      base?.ok ? { label: 'Without extra', points: balanceSeries(base.schedule, s.balance) } : null);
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
    const minOnly = amortize({ principal: s.balance, apr: s.apr, payment: Math.max(s.balance * 0.02, 25) });
    return payoffResult(r, s.balance,
      [{ k: 'First month interest', v: money(s.balance * s.apr / 1200, true), s: 'of your first payment', cls: 'warn' },
       { k: 'Monthly payment', v: money(s.payment + s.extra, true) }],
      { type: r.months <= 36 ? 'good' : 'warn', text: r.months <= 36
          ? `At ${money(s.payment + s.extra)} a month this card is gone in ${durationText(r.months)}. Keep new purchases off it so the date stays real.`
          : `This takes ${durationText(r.months)} and ${money(r.totalInterest)} of interest. Even $50 more a month would cut both noticeably — try it with the extra field.` });
  },

  'debt-snowball-calculator': (s, debts) => debtPlan(s, debts, 'snowball'),
  'debt-avalanche-calculator': (s, debts) => debtPlan(s, debts, 'avalanche'),

  'refinance-break-even-calculator': (s) => refiResult(refinance({
    balance: s.balance, currentApr: s.currentApr, monthsRemaining: Math.round(s.monthsRemaining * 12),
    newApr: s.newApr, newMonths: Math.round(s.newYears * 12), closingCosts: s.closing,
  }), s),

  'car-loan-refinance-calculator': (s) => refiResult(refinance({
    balance: s.balance, currentApr: s.currentApr, monthsRemaining: s.monthsRemaining,
    newApr: s.newApr, newMonths: s.newMonths, closingCosts: s.fees,
  }), s, true),

  'mortgage-extra-payment-calculator': (s) => {
    const months = Math.round(s.years * 12);
    const payment = pmt(s.balance, s.apr, months);
    const base = amortize({ principal: s.balance, apr: s.apr, payment });
    const r = amortize({ principal: s.balance, apr: s.apr, payment, extraMonthly: s.extra, lumpSum: s.lump });
    if (!r.ok) return r;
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
      chart: { title: 'Balance over time', series: [
        { label: 'Monthly', color: '#f5a623', points: balanceSeries(r.monthly.schedule, s.balance) },
        { label: 'Biweekly', color: '#2fe0a0', points: r.biweekly.schedule.map((row, i) => ({ x: Math.round((i + 1) * 12 / 26), y: row.balance })) },
      ]},
      table: scheduleTable(r.monthly.schedule, s.balance, 'Standard monthly schedule'),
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
    const tax = taxable * s.tax / 100;
    const financed = s.price + tax + s.fees - s.down - s.trade;
    if (financed <= 0) return { ok: false, error: 'Your down payment and trade-in cover the whole car — no loan needed. Reduce them to model a loan.' };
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
        { k: 'Loan-to-price', v: `${Math.round((financed / s.price) * 100)}%`, s: financed > s.price ? 'financing more than the price' : 'of the car price', cls: financed > s.price ? 'warn' : 'good' },
      ],
      verdict: s.months > 60
        ? { type: 'warn', text: `A ${s.months}-month term keeps the payment low but adds interest and keeps you owing more than the car is worth for longer. Try 60 months to compare.` }
        : { type: 'good', text: 'A term of 60 months or less with a real down payment keeps you ahead of depreciation in most cases.' },
    };
  },
};

function debtPlan(s, debts, strategy) {
  const r = simulateDebts(debts, s.extra, strategy);
  if (!r.ok) return r;
  const other = simulateDebts(debts, s.extra, strategy === 'snowball' ? 'avalanche' : 'snowball');
  const diff = other.ok ? other.totalInterest - r.totalInterest : 0;
  const totalMin = debts.reduce((sum, d) => sum + (d.balance > 0 ? d.minPayment : 0), 0);
  return {
    ok: true,
    headlineLabel: 'Debt-free date',
    headline: fmtDate(r.payoffDate),
    headlineSub: `All ${r.debts.length} debts cleared in ${durationText(r.months)} paying ${money(totalMin + s.extra)} a month in total`,
    boxes: [
      { k: 'Total interest', v: money(r.totalInterest), cls: 'warn' },
      { k: 'Total paid', v: money(r.totalPaid) },
      { k: 'Monthly budget', v: money(totalMin + s.extra), s: `${money(totalMin)} minimums + ${money(s.extra)} extra` },
      { k: strategy === 'snowball' ? 'Avalanche would cost' : 'Snowball would cost',
        v: other.ok ? money(other.totalInterest) : '—',
        s: other.ok ? (diff > 1 ? `${money(diff)} more interest` : diff < -1 ? `${money(-diff)} less interest` : 'about the same') : '' },
    ],
    verdict: strategy === 'snowball'
      ? { type: 'good', text: `First win: “${r.order[0]}” is gone in ${r.debts.find((d) => d.name === r.order[0]).paidOffMonth} months. Its payment then rolls into the next debt — that roll-over is the snowball.` }
      : { type: 'good', text: `Highest rate first (“${r.order[0]}”) keeps total interest as low as possible${diff > 1 ? ` — ${money(diff)} less than snowball on these debts` : ''}.` },
    chart: { title: 'Total debt over time', series: [{ label: 'Total balance', color: '#2fe0a0', points: r.balanceSeries.map((p) => ({ x: p.month, y: p.balance })) }] },
    table: {
      title: 'Payoff order',
      sub: 'The order debts are cleared and what each one costs in interest.',
      head: ['Order', 'Debt', 'Balance', 'APR', 'Interest paid', 'Gone by'],
      rows: [...r.debts].sort((a, b) => a.paidOffMonth - b.paidOffMonth).map((d, i) => [
        `${i + 1}`, d.name, money(d.startBalance), `${d.apr}%`, money(d.interestPaid), fmtDate(d.paidOffDate),
      ]),
      csv: [['Order', 'Debt', 'Balance', 'APR', 'Interest paid', 'Paid off'],
        ...[...r.debts].sort((a, b) => a.paidOffMonth - b.paidOffMonth).map((d, i) => [i + 1, d.name, d.startBalance, d.apr, d.interestPaid.toFixed(2), fmtDate(d.paidOffDate)])]
        .map((row) => row.join(',')).join('\n'),
      csvName: 'debtvia-payoff-plan.csv',
    },
  };
}

function refiResult(r, s, isCar = false) {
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
      { k: 'Break-even point', v: be !== null && be > 0 ? `${be} months` : be === 0 ? 'Immediate' : 'Never', s: be ? `debt-free on costs by ${fmtDate(addMonths(new Date(), be))}` : 'no monthly saving to recover costs', cls: be !== null && be <= 36 ? 'good' : 'warn' },
      { k: 'Lifetime saving', v: money(r.lifetimeSavings), s: 'interest saved minus fees', cls: r.lifetimeSavings > 0 ? 'good' : 'warn' },
      { k: 'Interest, current loan', v: money(r.currentTotalInterest) },
      { k: 'Interest, new loan', v: money(r.newTotalInterest) },
      { k: 'Current payoff', v: fmtDate(r.currentPayoffDate) },
      { k: 'New payoff', v: fmtDate(r.newPayoffDate), cls: r.newPayoffDate > r.currentPayoffDate ? 'warn' : 'good' },
    ],
    verdict: r.worthIt
      ? { type: 'good', text: `Refinancing pays for itself in ${be} months and saves ${money(r.lifetimeSavings)} over the life of the loan — worth it if you keep the ${isCar ? 'car' : 'loan'} past the break-even point.` }
      : { type: 'warn', text: r.lifetimeSavings <= 0
          ? `Despite the payment change, this refinance costs ${money(-r.lifetimeSavings)} more over the full term once fees and the longer schedule are counted. A shorter new term or lower fees could flip it.`
          : 'The break-even point is too far out for the saving to be reliable. Negotiate lower closing costs or wait for a bigger rate drop.' },
  };
}

const configEl = $('#calc-config');
if (configEl) initCalculator(JSON.parse(configEl.textContent));
