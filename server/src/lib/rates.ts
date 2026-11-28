import prisma from "./prisma.js";

const STALE_MS = 20 * 3600e3;      // aim for one successful fetch per day
const RETRY_GAP_MS = 15 * 60e3;    // after a failure, try again at most this often
let lastAttempt = 0;

async function getJson(url: string) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error(`${url} -> ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Frankfurter (ECB) first, open.er-api.com fills the currencies the ECB doesn't publish. */
async function fetchRates() {
  const rates: Record<string, number> = { EUR: 1 };
  let date = new Date().toISOString().slice(0, 10);
  let ok = false;
  try {
    const f = await getJson("https://api.frankfurter.dev/v1/latest?base=EUR");
    date = f.date;
    Object.assign(rates, f.rates);
    ok = true;
  } catch (e) { console.error("Frankfurter failed", e); }
  try {
    const o = await getJson("https://open.er-api.com/v6/latest/EUR");
    for (const [k, v] of Object.entries(o.rates ?? {})) if (!(k in rates) && typeof v === "number") rates[k] = v;
    ok = true;
  } catch (e) { console.error("open.er-api failed", e); }
  if (!ok) throw new Error("All exchange rate sources failed");
  if (!rates.BGN) rates.BGN = 1.95583; // fixed euro conversion rate
  return { date, rates };
}

export async function refreshRates() {
  const { date, rates } = await fetchRates();
  const rows = Object.entries(rates).map(([currency, rate]) => ({ currency, rate }));
  await prisma.$executeRaw`INSERT INTO "ExchangeRate" ("date","currency","rate")
    SELECT ${date}::date, x.currency, x.rate FROM jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) AS x(currency text, rate numeric)
    ON CONFLICT ("date","currency") DO UPDATE SET "rate" = EXCLUDED."rate", "fetchedAt" = now()`;
  await prisma.$executeRaw`DELETE FROM "ExchangeRate" WHERE "date" < now() - interval '400 days'`;
}

/** Fetches only if the stored rates are older than ~a day. On failure the last saved rates stay in use. */
export async function refreshRatesIfStale() {
  const r = await prisma.$queryRaw<{ at: Date | null }[]>`SELECT max("fetchedAt") AS at FROM "ExchangeRate"`;
  const at = r[0]?.at ? new Date(r[0].at).getTime() : 0;
  if (Date.now() - at < STALE_MS || Date.now() - lastAttempt < RETRY_GAP_MS) return;
  lastAttempt = Date.now();
  try { await refreshRates(); } catch (e) { console.error("Rate refresh failed, keeping last rates", e); }
}

export async function latestRates() {
  const rows = await prisma.$queryRaw<{ currency: string; rate: number; date: Date }[]>`SELECT DISTINCT ON ("currency") "currency", "rate"::float8 AS rate, "date"
    FROM "ExchangeRate" ORDER BY "currency", "date" DESC`;
  const rates: Record<string, number> = { EUR: 1 };
  let asOf: string | null = null;
  for (const r of rows) {
    rates[r.currency] = r.rate;
    const d = new Date(r.date).toISOString().slice(0, 10);
    if (!asOf || d > asOf) asOf = d;
  }
  return { rates, asOf };
}
