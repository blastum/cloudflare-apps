export type Plan = 'welcome' | 'plus' | 'ultimate10' | 'ultimate'
export type LineId = 'james' | 'fran' | 'heather' | 'phuong'
export type Watch = 'keep' | 'drop'
export type AppleAlt = 'direct' | 'none'

export const CURRENT_TOTAL = 269.55
export const APPLE_VERIZON = 23.0
export const APPLE_DIRECT = 27.95
export const CLOUD = 5.99
export const DEFAULT_WATCH_FEES = 7.96
export const DEFAULT_PHONE_FEES = 35.1

export const LINES: {
  id: LineId
  name: string
  device: string
  defaultPlan: Plan
  usage: string
  priceLock?: string
}[] = [
  {
    id: 'james',
    name: 'James',
    device: 'iPhone 17 Pro Max 512GB',
    defaultPlan: 'ultimate10',
    usage: '15.00 GB data, 0 hotspot',
    priceLock: 'Sep 24, 2028',
  },
  {
    id: 'fran',
    name: 'Fran',
    device: 'iPhone 17 Pro Max 512GB',
    defaultPlan: 'plus',
    usage: '5.31 GB data, 0.29 GB hotspot',
    priceLock: 'Sep 24, 2028',
  },
  {
    id: 'heather',
    name: 'Heather',
    device: 'iPhone 15 Pro Max 256GB',
    defaultPlan: 'plus',
    usage: '1.05 GB data, 0 hotspot',
    priceLock: 'Sep 24, 2028',
  },
  {
    id: 'phuong',
    name: 'Phuong',
    device: 'iPhone 11 Pro Max 256GB',
    defaultPlan: 'plus',
    usage: '0.19 GB data, 291 talk min',
    priceLock: 'Nov 6, 2028',
  },
]

export const PLAN_LABEL: Record<Plan, string> = {
  welcome: 'Unlimited Welcome',
  plus: 'Unlimited Plus',
  ultimate10: 'Unlimited Ultimate 1.0',
  ultimate: 'Unlimited Ultimate',
}

export const PLAN_OPTIONS: { value: Plan; label: string; short: string }[] = [
  { value: 'welcome', label: 'Unlimited Welcome', short: 'Welcome' },
  { value: 'plus', label: 'Unlimited Plus', short: 'Plus' },
  { value: 'ultimate10', label: 'Ultimate 1.0 ($55 lock)', short: 'Ult. 1.0' },
  { value: 'ultimate', label: 'Unlimited Ultimate ($60)', short: 'Ultimate' },
]

export const PRESETS: { id: string; label: string; plans: Record<LineId, Plan>; cloud: boolean }[] = [
  {
    id: 'current',
    label: 'Current setup',
    plans: { james: 'ultimate10', fran: 'plus', heather: 'plus', phuong: 'plus' },
    cloud: true,
  },
  {
    id: 'two',
    label: 'Heather + Phuong → Welcome',
    plans: { james: 'ultimate10', fran: 'plus', heather: 'welcome', phuong: 'welcome' },
    cloud: false,
  },
  {
    id: 'three',
    label: '+ Fran → Welcome',
    plans: { james: 'ultimate10', fran: 'welcome', heather: 'welcome', phuong: 'welcome' },
    cloud: false,
  },
]

export type Alt = {
  id: string
  name: string
  detail: string
  phones: number
  watch: number
  taxesIncluded: boolean
  tradeoff: string
}

export const ALTS: Alt[] = [
  {
    id: 'visible',
    name: 'Visible (base)',
    detail: '4 × $25, taxes included; watch $10',
    phones: 100,
    watch: 10,
    taxesIncluded: true,
    tradeoff:
      'Data can slow in busy areas; hotspot capped at 5 Mbps; each line is its own account',
  },
  {
    id: 'visibleplus',
    name: 'Visible+',
    detail: '4 × $35, taxes included; watch $10',
    phones: 140,
    watch: 10,
    taxesIncluded: true,
    tradeoff: 'Premium data on 5G Ultra Wideband; 1 Global Pass day a month for travel',
  },
  {
    id: 'visiblepro',
    name: 'Visible+ Pro',
    detail: '4 × $45, taxes included; watch included',
    phones: 180,
    watch: 0,
    taxesIncluded: true,
    tradeoff: 'Closest match to Plus/Ultimate features; smartwatch service included',
  },
  {
    id: 'usm',
    name: 'US Mobile Unlimited Starter (Warp)',
    detail: '4 × $25, taxes included; watch $6.50',
    phones: 100,
    watch: 6.5,
    taxesIncluded: true,
    tradeoff: 'Watch runs on LTE only on Warp; paid yearly it renews at $22.50 a line',
  },
  {
    id: 'usmprem',
    name: 'US Mobile Unlimited Premium (Warp)',
    detail: '4 × $44, taxes included; watch free on Warp',
    phones: 176,
    watch: 0,
    taxesIncluded: true,
    tradeoff: 'Priority data; paid yearly it renews at $32.50 a line ($130 for four)',
  },
  {
    id: 'xfinity',
    name: 'Xfinity Mobile Select',
    detail: '4 × $30; watch $10; taxes extra',
    phones: 120,
    watch: 10,
    taxesIncluded: false,
    tradeoff:
      'Needs Xfinity Internet; first year one line free for new members; may slow after 50 GB',
  },
]