// Centralized currency formatting utility for Euro
export const CURRENCY = {
  symbol: "€",
  code: "EUR",
  locale: "de-DE",
}

export function formatCurrency(amount: number | undefined | null): string {
  const value = amount ?? 0
  return `€${value.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatCurrencyWithSign(amount: number | undefined | null, type: "credit" | "debit"): string {
  const value = amount ?? 0
  const sign = type === "debit" ? "-" : "+"
  return `${sign}€${value.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
