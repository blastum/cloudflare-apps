const moneyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function money(n: number): string {
  return moneyFmt.format(n)
}

export function signed(n: number): string {
  if (Math.abs(n) < 0.005) return '$0.00'
  return (n > 0 ? '+' : '-') + moneyFmt.format(Math.abs(n))
}