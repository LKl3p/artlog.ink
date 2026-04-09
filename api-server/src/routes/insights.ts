import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq, and, sql } from "drizzle-orm";
import { db, entriesTable } from "@workspace/db";
import {
  GetInsightsSummaryQueryParams,
  GetInsightsByProjectTypeQueryParams,
  GetInsightsByFeelingQueryParams,
  GetInsightsByMaterialQueryParams,
  GetInsightsDurationOverTimeQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = userId;
  next();
}

function getDateFilter(period?: string): string | null {
  if (!period) return null;
  const now = new Date();
  if (period === "week") {
    const d = new Date(now);
    d.setDate(d.getDate() - 7);
    return d.toISOString().split("T")[0];
  }
  if (period === "month") {
    const d = new Date(now);
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split("T")[0];
  }
  return null;
}

router.get("/insights/summary", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = GetInsightsSummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.userId as string;
  const dateFilter = getDateFilter(parsed.data.period);

  let entries = await db
    .select()
    .from(entriesTable)
    .where(eq(entriesTable.userId, userId));

  if (dateFilter) {
    entries = entries.filter((e) => e.date >= dateFilter);
  }

  const totalEntries = entries.length;
  const totalMinutes = entries.reduce((sum, e) => sum + e.durationMinutes, 0);
  const avgMinutesPerSession = totalEntries > 0 ? totalMinutes / totalEntries : 0;

  const feelingCounts: Record<string, number> = {};
  const materialCounts: Record<string, number> = {};
  const projectTypeCounts: Record<string, number> = {};

  for (const e of entries) {
    feelingCounts[e.feeling] = (feelingCounts[e.feeling] || 0) + 1;
    projectTypeCounts[e.projectType] = (projectTypeCounts[e.projectType] || 0) + 1;
    for (const m of e.materials) {
      materialCounts[m] = (materialCounts[m] || 0) + 1;
    }
  }

  const mostCommonFeeling = Object.entries(feelingCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const mostUsedMaterial = Object.entries(materialCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const mostActiveProjectType = Object.entries(projectTypeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  res.json({
    totalEntries,
    totalMinutes,
    avgMinutesPerSession,
    mostCommonFeeling,
    mostUsedMaterial,
    mostActiveProjectType,
  });
});

router.get("/insights/by-project-type", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = GetInsightsByProjectTypeQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.userId as string;
  const dateFilter = getDateFilter(parsed.data.period);

  let entries = await db
    .select()
    .from(entriesTable)
    .where(eq(entriesTable.userId, userId));

  if (dateFilter) {
    entries = entries.filter((e) => e.date >= dateFilter);
  }

  const grouped: Record<string, { count: number; totalMinutes: number }> = {};
  for (const e of entries) {
    if (!grouped[e.projectType]) grouped[e.projectType] = { count: 0, totalMinutes: 0 };
    grouped[e.projectType].count++;
    grouped[e.projectType].totalMinutes += e.durationMinutes;
  }

  const result = Object.entries(grouped).map(([label, data]) => ({
    label,
    count: data.count,
    totalMinutes: data.totalMinutes,
  }));

  res.json(result);
});

router.get("/insights/by-feeling", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = GetInsightsByFeelingQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.userId as string;
  const dateFilter = getDateFilter(parsed.data.period);

  let entries = await db
    .select()
    .from(entriesTable)
    .where(eq(entriesTable.userId, userId));

  if (dateFilter) {
    entries = entries.filter((e) => e.date >= dateFilter);
  }

  const grouped: Record<string, { count: number; totalMinutes: number }> = {};
  for (const e of entries) {
    if (!grouped[e.feeling]) grouped[e.feeling] = { count: 0, totalMinutes: 0 };
    grouped[e.feeling].count++;
    grouped[e.feeling].totalMinutes += e.durationMinutes;
  }

  const result = Object.entries(grouped).map(([label, data]) => ({
    label,
    count: data.count,
    totalMinutes: data.totalMinutes,
  }));

  res.json(result);
});

router.get("/insights/by-material", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = GetInsightsByMaterialQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.userId as string;
  const dateFilter = getDateFilter(parsed.data.period);

  let entries = await db
    .select()
    .from(entriesTable)
    .where(eq(entriesTable.userId, userId));

  if (dateFilter) {
    entries = entries.filter((e) => e.date >= dateFilter);
  }

  const grouped: Record<string, { count: number; totalMinutes: number }> = {};
  for (const e of entries) {
    for (const m of e.materials) {
      if (!grouped[m]) grouped[m] = { count: 0, totalMinutes: 0 };
      grouped[m].count++;
      grouped[m].totalMinutes += e.durationMinutes;
    }
  }

  const result = Object.entries(grouped)
    .map(([label, data]) => ({ label, count: data.count, totalMinutes: data.totalMinutes }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  res.json(result);
});

router.get("/insights/duration-over-time", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = GetInsightsDurationOverTimeQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.userId as string;
  const dateFilter = getDateFilter(parsed.data.period);

  let entries = await db
    .select()
    .from(entriesTable)
    .where(eq(entriesTable.userId, userId));

  if (dateFilter) {
    entries = entries.filter((e) => e.date >= dateFilter);
  }

  const grouped: Record<string, { totalMinutes: number; entryCount: number }> = {};
  for (const e of entries) {
    if (!grouped[e.date]) grouped[e.date] = { totalMinutes: 0, entryCount: 0 };
    grouped[e.date].totalMinutes += e.durationMinutes;
    grouped[e.date].entryCount++;
  }

  const result = Object.entries(grouped)
    .map(([date, data]) => ({ date, totalMinutes: data.totalMinutes, entryCount: data.entryCount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  res.json(result);
});

export default router;
