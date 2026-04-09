import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq, and, desc } from "drizzle-orm";
import { db, entriesTable } from "@workspace/db";
import {
  ListEntriesQueryParams,
  CreateEntryBody,
  GetEntryParams,
  UpdateEntryParams,
  UpdateEntryBody,
  DeleteEntryParams,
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

router.get("/entries", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = ListEntriesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { projectType, feeling, material } = parsed.data;
  const userId = req.userId as string;

  let query = db
    .select()
    .from(entriesTable)
    .where(eq(entriesTable.userId, userId))
    .$dynamic();

  const conditions = [eq(entriesTable.userId, userId)];

  if (projectType) {
    conditions.push(eq(entriesTable.projectType, projectType));
  }
  if (feeling) {
    conditions.push(eq(entriesTable.feeling, feeling));
  }

  const entries = await db
    .select()
    .from(entriesTable)
    .where(and(...conditions))
    .orderBy(desc(entriesTable.date));

  let result = entries;
  if (material) {
    result = entries.filter((e) => e.materials.includes(material));
  }

  res.json(result);
});

router.post("/entries", requireAuth, async (req: any, res): Promise<void> => {
  const parsed = CreateEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.userId as string;

  const [entry] = await db
    .insert(entriesTable)
    .values({
      ...parsed.data,
      userId,
      title: parsed.data.title ?? null,
    })
    .returning();

  res.status(201).json(entry);
});

router.get("/entries/:id", requireAuth, async (req: any, res): Promise<void> => {
  const params = GetEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const userId = req.userId as string;
  const [entry] = await db
    .select()
    .from(entriesTable)
    .where(and(eq(entriesTable.id, params.data.id), eq(entriesTable.userId, userId)));

  if (!entry) {
    res.status(404).json({ error: "Entry not found" });
    return;
  }

  res.json(entry);
});

router.patch("/entries/:id", requireAuth, async (req: any, res): Promise<void> => {
  const params = UpdateEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.userId as string;
  const [entry] = await db
    .update(entriesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(entriesTable.id, params.data.id), eq(entriesTable.userId, userId)))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Entry not found" });
    return;
  }

  res.json(entry);
});

router.delete("/entries/:id", requireAuth, async (req: any, res): Promise<void> => {
  const params = DeleteEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const userId = req.userId as string;
  const [deleted] = await db
    .delete(entriesTable)
    .where(and(eq(entriesTable.id, params.data.id), eq(entriesTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Entry not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
