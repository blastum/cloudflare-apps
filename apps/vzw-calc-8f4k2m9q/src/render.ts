import { bindLiveForm } from '../../../shared/defer-form-paint'
import { bindSteppers } from '../../../shared/stepper'
import {
  ALTS,
  APPLE_DIRECT,
  APPLE_VERIZON,
  CURRENT_TOTAL,
  DEFAULT_PHONE_FEES,
  DEFAULT_WATCH_FEES,
  LINES,
  PLAN_LABEL,
  PLAN_OPTIONS,
  PRESETS,
  type AppleAlt,
  type LineId,
  type Plan,
  type Watch,
} from './constants'
import { altTotal, compareRows, type VerizonInputs, verizonBill } from './calculator'
import { money, signed } from './format'

export type CalculatorInputs = VerizonInputs & {
  appleAlt: AppleAlt
  period: 'month' | 'year'
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function segmentedRadios(
  name: string,
  options: { value: string; label: string }[],
  current: string,
): string {
  return options
    .map((opt) => {
      const id = `${name}-${opt.value}`
      const checked = opt.value === current ? ' checked' : ''
      return `<label class="segmented__item" for="${escapeHtml(id)}">
        <input type="radio" name="${escapeHtml(name)}" id="${escapeHtml(id)}" value="${escapeHtml(opt.value)}"${checked} />
        <span class="segmented__label">${escapeHtml(opt.label)}</span>
      </label>`
    })
    .join('')
}

function toggleRow(name: string, label: string, checked: boolean): string {
  return `<label class="toggle-row">
    <input type="checkbox" name="${escapeHtml(name)}" ${checked ? 'checked' : ''} />
    <span class="toggle-row__label">${escapeHtml(label)}</span>
  </label>`
}

function renderLineControls(plans: Record<LineId, Plan>): string {
  return LINES.map((line) => {
    const options = PLAN_OPTIONS.map((p) => ({
      value: p.value,
      label: p.short,
    }))
    return `<article class="line-card">
      <header class="line-card__head">
        <h3 class="line-card__name">${escapeHtml(line.name)}</h3>
        <p class="line-card__meta">${escapeHtml(line.device)} · ${escapeHtml(line.usage)}</p>
        ${line.priceLock ? `<p class="line-card__lock">Price lock: ${escapeHtml(line.priceLock)}</p>` : ''}
      </header>
      <div class="segmented segmented--plan" role="group" aria-label="${escapeHtml(line.name)} plan">
        ${segmentedRadios(`plan-${line.id}`, options, plans[line.id])}
      </div>
    </article>`
  }).join('')
}

function renderPresetButtons(): string {
  return PRESETS.map(
    (p) =>
      `<button type="button" class="btn btn--preset" data-preset="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>`,
  ).join('')
}

function renderStaticSections(appleAlt: AppleAlt): void {
  const altsEl = document.querySelector('#alts-detail')
  if (altsEl) {
    altsEl.innerHTML = `
      <div class="table-wrap table-wrap--scroll">
        <table class="projection-table">
          <thead>
            <tr>
              <th scope="col">Carrier</th>
              <th scope="col">4 phones + watch</th>
              <th scope="col">Est. total</th>
              <th scope="col">Notes</th>
            </tr>
          </thead>
          <tbody>
            ${ALTS.map(
              (a) => `<tr>
                <th scope="row">${escapeHtml(a.name)}</th>
                <td>${escapeHtml(a.detail)}</td>
                <td>${money(altTotal(a, appleAlt))}</td>
                <td>${escapeHtml(a.tradeoff)}</td>
              </tr>`,
            ).join('')}
          </tbody>
        </table>
      </div>
      <p class="footnote">
        All five devices are paid off and can move. Leaving Verizon drops the $23 Apple One perk, upgrade deals, and Ultimate international roaming.
        Promo codes (e.g. Visible HOLIDAYHACK) are not included — table uses regular prices.
      </p>
    `
  }

  const priorityEl = document.querySelector('#priority-detail')
  if (priorityEl) {
    priorityEl.innerHTML = `
      <p>On Verizon’s network, consumer data priority is mostly QCI&nbsp;8 (premium) vs QCI&nbsp;9 (deprioritized). When a tower isn’t congested they feel the same; in busy areas QCI&nbsp;9 can lag.</p>
      <table class="projection-table">
        <thead><tr><th scope="col">Tier</th><th scope="col">Plans</th></tr></thead>
        <tbody>
          <tr>
            <th scope="row">QCI 8</th>
            <td>Visible+ and Visible+ Pro; Xfinity Mobile Plus (and Select up to 50&nbsp;GB); US Mobile Unlimited Premium on Warp; Verizon Plus / Ultimate</td>
          </tr>
          <tr>
            <th scope="row">QCI 9</th>
            <td>Visible base; US Mobile Unlimited Starter on Warp; Verizon Unlimited Welcome</td>
          </tr>
        </tbody>
      </table>
      <ul class="bullet-list">
        <li>Rural domestic roaming is broader on Verizon postpaid than most resellers.</li>
        <li>Ultimate&nbsp;1.0 includes 210+ countries (15&nbsp;GB/mo high-speed) without extra setup.</li>
        <li>Visible uses separate accounts per line; no retail stores on resellers.</li>
        <li>Postpaid keeps larger 36‑month phone promo credits if you want them later.</li>
      </ul>
      <p>Comparing Visible+ or Xfinity Plus-tier to Verizon Plus/Ultimate: tower speeds are similar; trade-offs are roaming, support, and billing.</p>
    `
  }

  const caveatsEl = document.querySelector('#caveats-detail')
  if (caveatsEl) {
    caveatsEl.innerHTML = `
      <h3 class="form-section-heading">Easy wins on Verizon</h3>
      <ul class="bullet-list">
        <li>Move Heather and Phuong to Welcome (~$15/mo each) — usage is 1.05&nbsp;GB and 0.19&nbsp;GB.</li>
        <li>Optionally move Fran to Welcome for another $15/mo (5.31&nbsp;GB, light hotspot).</li>
        <li>Drop Verizon Cloud 600&nbsp;GB ($5.99) if iCloud+ from Apple One covers backups.</li>
        <li>Keep Apple One through Verizon ($23 vs $27.95 direct).</li>
        <li>Ask Verizon / My Offers for a loyalty discount (reports up to 25% for 6–12 months — not guaranteed).</li>
        <li>Keep at least one Plus/Ultimate line so the watch keeps 50% off Number Share.</li>
        <li>Keep James on Ultimate&nbsp;1.0 — locked $55 through Sep&nbsp;24, 2028.</li>
      </ul>
      <h3 class="form-section-heading">Next steps</h3>
      <ol class="numbered-list">
        <li>Use the planner for lines you’d actually move; decide if Fran stays on Plus.</li>
        <li>Confirm whether anyone uses Verizon Cloud 600&nbsp;GB.</li>
        <li>Check My Offers before plan changes; read phone promo terms (often need qualifying tiers).</li>
        <li>If switching carriers, compare priority plans (Visible+, US Mobile Premium, Xfinity Plus) not only base plans.</li>
        <li>Keep James on Ultimate&nbsp;1.0 and one Plus/Ultimate line for the watch discount.</li>
      </ol>
      <h3 class="form-section-heading">Surcharges &amp; taxes</h3>
      <p>Dec&nbsp;3 bill: $43.06 total fees ($29.43 surcharges + $13.63 taxes). Each Plus phone ~$8.23 fees; watch ~$7.96. Regulatory charge rose Nov&nbsp;1, 2026. Visible / US Mobile include taxes; Xfinity adds them on top.</p>
    `
  }

  const billEl = document.querySelector('#bill-reference')
  if (billEl) {
    billEl.innerHTML = `
      <table class="projection-table">
        <thead>
          <tr>
            <th>Line</th>
            <th>Plan charge</th>
            <th>Add-ons</th>
            <th>Line total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">James</th>
            <td>Ultimate 1.0 $55</td>
            <td>Apple One $23; Cloud $5.99</td>
            <td>$94.40</td>
          </tr>
          <tr>
            <th scope="row">Watch (Ultra 3)</th>
            <td>Number Share $7.50 (50% off)</td>
            <td>—</td>
            <td>$15.46</td>
          </tr>
          <tr>
            <th scope="row">Fran</th>
            <td>Plus $45</td>
            <td>—</td>
            <td>$53.23</td>
          </tr>
          <tr>
            <th scope="row">Heather</th>
            <td>Plus $45</td>
            <td>—</td>
            <td>$53.23</td>
          </tr>
          <tr>
            <th scope="row">Phuong</th>
            <td>Plus $45</td>
            <td>—</td>
            <td>$53.23</td>
          </tr>
          <tr class="row-emphasis">
            <th scope="row">Total</th>
            <td colspan="2"></td>
            <td>${money(CURRENT_TOTAL)}</td>
          </tr>
        </tbody>
      </table>
      <p class="footnote">Auto Pay −$10 per phone line ($40 total). Watch has no Auto Pay discount. No loyalty / 55+ / employer discounts on account.</p>
    `
  }
}

function renderSticky(total: number, per: number): void {
  const el = document.querySelector('#sticky-summary')
  if (!el) return
  const monthly = total / per
  const saveMo = CURRENT_TOTAL - monthly
  const saveYr = saveMo * 12
  const saveMoClass = saveMo >= 0 ? 'positive' : 'negative'
  el.innerHTML = `
    <div class="sticky-summary__inner">
      <div class="sticky-summary__item">
        <span class="sticky-summary__label">Monthly total</span>
        <span class="sticky-summary__value">${money(monthly)}</span>
      </div>
      <div class="sticky-summary__item">
        <span class="sticky-summary__label">vs $269.55 today</span>
        <span class="sticky-summary__value ${saveMoClass}">${signed(saveMo)}/mo</span>
      </div>
      <div class="sticky-summary__item">
        <span class="sticky-summary__label">Annual savings</span>
        <span class="sticky-summary__value ${saveMoClass}">${signed(saveYr)}/yr</span>
      </div>
    </div>
  `
}

function renderBreakdown(inputs: CalculatorInputs, bill: ReturnType<typeof verizonBill>): void {
  const per = inputs.period === 'year' ? 12 : 1
  const unit = inputs.period === 'year' ? 'per year' : 'per month'

  const breakdownEl = document.querySelector('#breakdown')
  if (!breakdownEl) return

  const rows = bill.rows.map((r) => {
    const label =
      PLAN_LABEL[r.plan] + (r.line.id === 'james' && r.plan === 'ultimate10' ? ' (price lock)' : '')
    return [r.line.name, label, money(r.price * per)] as const
  })

  const watchLabel =
    inputs.watch === 'drop'
      ? 'Dropped'
      : bill.qualifying
        ? 'Number Share (50% off)'
        : 'Number Share (no 50% discount)'

  const tableRows = [
    ...rows.map((r) => `<tr><th scope="row">${escapeHtml(r[0])}</th><td>${escapeHtml(r[1])}</td><td>${r[2]}</td></tr>`),
    `<tr><th scope="row">Apple Watch</th><td>${escapeHtml(watchLabel)}</td><td>${money(bill.watchPlan * per)}</td></tr>`,
    bill.appleOne > 0
      ? `<tr><th scope="row">Apple One Family</th><td>Verizon perk</td><td>${money(bill.appleOne * per)}</td></tr>`
      : '',
    bill.cloud > 0
      ? `<tr><th scope="row">Verizon Cloud 600 GB</th><td></td><td>${money(bill.cloud * per)}</td></tr>`
      : '',
    `<tr><th scope="row">Phone fees</th><td>Surcharges + taxes</td><td>${money(inputs.phoneFees * per)}</td></tr>`,
    inputs.watch === 'keep'
      ? `<tr><th scope="row">Watch fees</th><td>Surcharges + taxes</td><td>${money(bill.watchFees * per)}</td></tr>`
      : '',
    bill.loyalty > 0
      ? `<tr><th scope="row">Loyalty discount</th><td></td><td>${money(-bill.loyalty * per)}</td></tr>`
      : '',
    `<tr class="row-emphasis"><th scope="row">Estimated bill</th><td>${unit}</td><td>${money(bill.total * per)}</td></tr>`,
    `<tr><th scope="row">Change vs today</th><td>${money(CURRENT_TOTAL * per)} baseline</td><td>${signed((bill.total - CURRENT_TOTAL) * per)}</td></tr>`,
  ].join('')

  breakdownEl.innerHTML = `
    <div class="table-wrap">
      <table class="projection-table">
        <thead><tr><th>Item</th><th>Detail</th><th>Amount</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
  `

  const warnings: string[] = []
  if (inputs.plans.james !== 'ultimate10') {
    warnings.push(
      'James would leave Unlimited Ultimate 1.0 — that gives up the price lock and included international roaming.',
    )
  }
  if (!bill.qualifying && inputs.watch === 'keep') {
    warnings.push('No line is on Plus or Ultimate, so the watch loses 50% off and costs $15 plus fees.')
  }
  const warnEl = document.querySelector('#warnings')
  if (warnEl) {
    warnEl.innerHTML = warnings
      .map((w) => `<aside class="callout">${escapeHtml(w)}</aside>`)
      .join('')
  }

  const compareEl = document.querySelector('#compare-table')
  if (compareEl) {
    const compare = compareRows(bill.total, inputs.appleAlt, per)
    compareEl.innerHTML = `
      <table class="projection-table">
        <thead>
          <tr>
            <th scope="col">Option</th>
            <th scope="col">Total</th>
            <th scope="col">Save vs today</th>
            <th scope="col">Notes</th>
          </tr>
        </thead>
        <tbody>
          ${compare
            .map(
              (c) => `<tr>
                <th scope="row">${escapeHtml(c.label)}</th>
                <td>${money(c.total)}</td>
                <td>${money((CURRENT_TOTAL * per - c.total))}</td>
                <td>${escapeHtml(c.note)}</td>
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    `
  }

  renderSticky(bill.total * per, per)
  renderStaticSections(inputs.appleAlt)
}

export function readInputsFromForm(form: HTMLFormElement): CalculatorInputs {
  const data = new FormData(form)
  const plan = (id: LineId): Plan => {
    const v = data.get(`plan-${id}`)
    return (v === 'welcome' || v === 'plus' || v === 'ultimate10' || v === 'ultimate'
      ? v
      : 'plus') as Plan
  }
  const loyaltyOn = data.get('loyaltyOn') === 'on'
  const loyaltyPctRaw = Number(data.get('loyaltyPct') ?? 25)
  const appleAlt = (data.get('appleAlt') === 'none' ? 'none' : 'direct') as AppleAlt
  const watch = (data.get('watch') === 'drop' ? 'drop' : 'keep') as Watch
  const period = data.get('period') === 'year' ? 'year' : 'month'

  return {
    plans: {
      james: plan('james'),
      fran: plan('fran'),
      heather: plan('heather'),
      phuong: plan('phuong'),
    },
    cloud: data.get('cloud') === 'on',
    appleOneVerizon: data.get('appleOneVerizon') === 'on',
    watch,
    loyaltyPct: loyaltyOn ? loyaltyPctRaw / 100 : 0,
    phoneFees: Number(data.get('phoneFees') ?? DEFAULT_PHONE_FEES),
    watchFees: Number(data.get('watchFees') ?? DEFAULT_WATCH_FEES),
    appleAlt,
    period,
  }
}

function applyPresetToForm(form: HTMLFormElement, presetId: string): void {
  const preset = PRESETS.find((p) => p.id === presetId)
  if (!preset) return
  for (const line of LINES) {
    const radio = form.querySelector<HTMLInputElement>(
      `input[name="plan-${line.id}"][value="${preset.plans[line.id]}"]`,
    )
    if (radio) radio.checked = true
  }
  const cloud = form.querySelector<HTMLInputElement>('input[name="cloud"]')
  if (cloud) cloud.checked = preset.cloud
  const watchKeep = form.querySelector<HTMLInputElement>('input[name="watch"][value="keep"]')
  if (watchKeep) watchKeep.checked = true
}

function buildShell(initial: CalculatorInputs): void {
  const presetEl = document.querySelector('#preset-buttons')
  if (presetEl) presetEl.innerHTML = renderPresetButtons()

  const linesEl = document.querySelector('#line-controls')
  if (linesEl) linesEl.innerHTML = renderLineControls(initial.plans)

  const addonsEl = document.querySelector('#addon-toggles')
  if (addonsEl) {
    addonsEl.innerHTML = [
      toggleRow('cloud', `Verizon Cloud 600 GB (${money(5.99)}/mo)`, initial.cloud),
      toggleRow(
        'appleOneVerizon',
        `Apple One Family via Verizon (${money(APPLE_VERIZON)}/mo)`,
        initial.appleOneVerizon,
      ),
    ].join('')
  }

  const watchEl = document.querySelector('#watch-control')
  if (watchEl) {
    watchEl.innerHTML = `<div class="segmented" role="group" aria-label="Watch cellular">
      ${segmentedRadios(
        'watch',
        [
          { value: 'keep', label: 'Keep cellular' },
          { value: 'drop', label: 'Drop cellular' },
        ],
        initial.watch,
      )}
    </div>`
  }

  const loyaltyEl = document.querySelector('#loyalty-controls')
  if (loyaltyEl) {
    loyaltyEl.innerHTML = `
      ${toggleRow('loyaltyOn', 'Apply loyalty % off phone plan charges', initial.loyaltyPct > 0)}
      <div class="form-field">
        <label for="loyaltyPct">Discount percent</label>
        <select id="loyaltyPct" name="loyaltyPct">
          <option value="10">10%</option>
          <option value="15">15%</option>
          <option value="25" selected>25%</option>
        </select>
      </div>
    `
  }

  const appleAltEl = document.querySelector('#apple-alt-control')
  if (appleAltEl) {
    appleAltEl.innerHTML = `<div class="segmented" role="group" aria-label="Apple One on other carriers">
      ${segmentedRadios(
        'appleAlt',
        [
          { value: 'direct', label: `Apple direct (${money(APPLE_DIRECT)})` },
          { value: 'none', label: 'No Apple One' },
        ],
        initial.appleAlt,
      )}
    </div>`
  }

  const periodEl = document.querySelector('#period-segment')
  if (periodEl) {
    periodEl.innerHTML = `
      <legend class="visually-hidden">Bill period</legend>
      ${segmentedRadios(
        'period',
        [
          { value: 'month', label: 'Monthly' },
          { value: 'year', label: 'Yearly' },
        ],
        initial.period,
      )}
    `
  }
}

const STORAGE_KEY = 'vzw-calc-8f4k2m9q:inputs'

export function mountCalculator(form: HTMLFormElement): void {
  const initial = PRESETS[0]
  const defaultInputs: CalculatorInputs = {
    plans: { ...initial.plans },
    cloud: initial.cloud,
    appleOneVerizon: true,
    watch: 'keep',
    loyaltyPct: 0,
    phoneFees: DEFAULT_PHONE_FEES,
    watchFees: DEFAULT_WATCH_FEES,
    appleAlt: 'direct',
    period: 'month',
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<CalculatorInputs> & { loyaltyOn?: boolean }
      Object.assign(defaultInputs, parsed)
      if (parsed.loyaltyPct && parsed.loyaltyPct > 0) {
        defaultInputs.loyaltyPct = parsed.loyaltyPct
      }
    }
  } catch {
    /* ignore */
  }

  buildShell(defaultInputs)

  if (defaultInputs.loyaltyPct > 0) {
    const loyaltyOn = form.querySelector<HTMLInputElement>('input[name="loyaltyOn"]')
    if (loyaltyOn) loyaltyOn.checked = true
    const select = form.querySelector<HTMLSelectElement>('select[name="loyaltyPct"]')
    if (select) select.value = String(Math.round(defaultInputs.loyaltyPct * 100))
  }

  const paint = () => {
    const inputs = readInputsFromForm(form)
    const bill = verizonBill(inputs)
    renderBreakdown(inputs, bill)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs))
    } catch {
      /* ignore */
    }
  }

  form.addEventListener('click', (event) => {
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    const btn = target.closest<HTMLButtonElement>('button[data-preset]')
    if (!btn) return
    applyPresetToForm(form, btn.dataset.preset ?? '')
    paint()
  })

  bindSteppers(form, paint)
  bindLiveForm(form, paint)
  paint()
}