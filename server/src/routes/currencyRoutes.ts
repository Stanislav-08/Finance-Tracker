import { Router } from "express";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.middleware.js";
import prisma from "../lib/prisma.js";
import { latestRates, refreshRatesIfStale } from "../lib/rates.js";

const router = Router();
router.use(requireAuth);
const uid = (req: any) => (req as AuthenticatedRequest).userId as string;

router.get("/", async (req, res) => {
  try {
    await refreshRatesIfStale();
    const { rates, asOf } = await latestRates();
    const r = await prisma.$queryRaw<{ mainCurrency: string }[]>`SELECT "mainCurrency" FROM "User" WHERE "id" = ${uid(req)}`;
    res.json({ base: r[0]?.mainCurrency ?? "EUR", rates, asOf });
  } catch (e) { console.error(e); res.status(500).json({ error: "Failed to load exchange rates" }); }
});

router.put("/main", async (req, res) => {
  try {
    const currency = String(req.body.currency ?? "").toUpperCase();
    const { rates } = await latestRates();
    if (!/^[A-Z]{3}$/.test(currency) || !(currency in rates)) return res.status(400).json({ error: "Unsupported currency" });
    await prisma.$executeRaw`UPDATE "User" SET "mainCurrency" = ${currency} WHERE "id" = ${uid(req)}`;
    res.json({ base: currency });
  } catch (e) { console.error(e); res.status(500).json({ error: "Failed to change currency" }); }
});

export default router;
