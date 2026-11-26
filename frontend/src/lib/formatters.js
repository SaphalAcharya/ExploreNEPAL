const usdFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export function formatPrice(amount) {
  return usdFormatter.format(Number(amount))
}
