import {
  ALTS,
  APPLE_DIRECT,
  APPLE_VERIZON,
  CLOUD,
  CURRENT_TOTAL,
  type Alt,
  type AppleAlt,
  type LineId,
  type Plan,
  type Watch,
  LINES,
  PRESETS,
} from './constants'

export type { Plan, LineId, Watch, AppleAlt }

export type VerizonInputs = {
  plans: Record<LineId, Plan>
  cloud: boolean
  appleOneVerizon: boolean
  watch: Watch
  loyaltyPct: number
  phoneFees: number
  watchFees: number
}

export function planQualifiesForWatchDiscount(plan: Plan): boolean {
  return plan === 'plus' || plan === 'ultimate10' || plan === 'ultimate'
}

export function planPrice(id: LineId, plan: Plan): number {
  if (plan === 'welcome') return 30
  if (plan === 'plus') return 45
  if (plan === 'ultimate10') return id === 'james' ? 55 : 55
  return 60
}

export function verizonBill(s: VerizonInputs) {
  const rows = LINES.map((l) => ({
    line: l,
    plan: s.plans[l.id],
    price: planPrice(l.id, s.plans[l.id]),
  }))
  const plansTotal = rows.reduce((a, r) => a + r.price, 0)
  const qualifying = rows.some((r) => planQualifiesForWatchDiscount(r.plan))
  const watchPlan = s.watch === 'drop' ? 0 : qualifying ? 7.5 : 15
  const watchFees = s.watch === 'drop' ? 0 : s.watchFees
  const cloud = s.cloud ? CLOUD : 0
  const appleOne = s.appleOneVerizon ? APPLE_VERIZON : 0
  const loyalty = plansTotal * s.loyaltyPct
  const total =
  plansTotal + watchPlan + watchFees + cloud + appleOne + s.phoneFees - loyalty
  return {
    rows,
    plansTotal,
    qualifying,
    watchPlan,
    watchFees,
    cloud,
    appleOne,
    loyalty,
    total,
  }
}

export function altTotal(a: Alt, apple: AppleAlt): number {
  return a.phones + a.watch + (apple === 'direct' ? APPLE_DIRECT : 0)
}

export function presetBill(presetId: (typeof PRESETS)[number]['id'], loyaltyPct = 0) {
  const p = PRESETS.find((x) => x.id === presetId)
  if (!p) throw new Error(`Unknown preset ${presetId}`)
  return verizonBill({
    plans: p.plans,
    cloud: p.cloud,
    appleOneVerizon: true,
    watch: 'keep',
    loyaltyPct,
    phoneFees: 35.1,
    watchFees: 7.96,
  })
}

export function compareRows(
  customTotal: number,
  apple: AppleAlt,
  per: number,
): { label: string; total: number; note: string }[] {
  const optimized = presetBill('two')
  const optimizedAll = presetBill('three')
  const withLoyalty = presetBill('two', 0.25)

  return [
    { label: 'Verizon today', total: CURRENT_TOTAL, note: 'Dec 3, 2026 bill' },
    { label: 'Your Verizon setup', total: customTotal, note: 'From the controls above' },
    {
      label: 'Verizon optimized (Welcome for Heather + Phuong, Cloud off)',
      total: optimized.total,
      note: 'Keeps Fran on Plus',
    },
    {
      label: 'Verizon optimized + Fran to Welcome',
      total: optimizedAll.total,
      note: 'James stays on Ultimate 1.0',
    },
    {
      label: 'Verizon optimized + 25% loyalty',
      total: withLoyalty.total,
      note: 'Only if Verizon offers it; often 6–12 months',
    },
    ...ALTS.map((a) => ({
      label: a.name,
      total: altTotal(a, apple),
      note:
        a.detail +
        (a.taxesIncluded ? '' : '; excludes taxes and fees') +
        (apple === 'direct'
          ? '; Apple One bought direct'
          : apple === 'none'
            ? '; no Apple One'
            : ''),
    })),
  ].map((row) => ({
    ...row,
    total: row.total * per,
  }))
}

export const CURRENT_TOTAL_REF = CURRENT_TOTAL