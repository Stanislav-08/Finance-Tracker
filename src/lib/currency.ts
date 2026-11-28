import { useEffect, useState } from "react";

export interface CurrencyInfo { base: string; rates: Record<string, number>; asOf: string | null }

// rates[X] = units of X per 1 EUR
let info: CurrencyInfo = { base: "EUR", rates: { EUR: 1 }, asOf: null };
const listeners = new Set<() => void>();

export function setCurrencyInfo(next: CurrencyInfo) {
  info = next;
  listeners.forEach((l) => l());
}
export const baseCurrency = () => info.base;

export function convert(amount: number, from: string, to: string = info.base) {
  if (from === to) return amount;
  const rf = info.rates[from], rt = info.rates[to];
  return rf && rt ? (amount / rf) * rt : amount; // unknown currency: leave as is
}

export function fmtMoney(amount: number, currency: string = info.base) {
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount); }
  catch { return `${currency} ${amount.toFixed(2)}`; }
}

export function useCurrency() {
  const [, tick] = useState(0);
  useEffect(() => {
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return info;
}
