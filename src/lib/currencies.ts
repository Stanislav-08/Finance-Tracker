export const COMMON_CURRENCIES = ["EUR", "USD", "GBP", "CHF", "PLN", "RON", "CZK", "HUF", "SEK", "NOK", "DKK", "TRY", "CAD", "AUD", "NZD", "JPY", "CNY", "INR", "BRL", "MXN", "ZAR", "BGN"];

export const allCurrencies = (rates: Record<string, number>) =>
  Array.from(new Set([...COMMON_CURRENCIES, ...Object.keys(rates)])).sort();
