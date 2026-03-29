import { Router, type IRouter } from "express";
import { db, serversTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateServerBody,
  ListServersResponse,
  GetServerResponse,
  UpdateServerBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/servers", async (req, res) => {
  const servers = await db.select().from(serversTable);
  const data = ListServersResponse.parse(
    servers.map((s) => ({
      ...s,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    }))
  );
  res.json(data);
});

router.post("/servers", async (req, res) => {
  const body = CreateServerBody.parse(req.body);
  const [server] = await db
    .insert(serversTable)
    .values(body)
    .returning();
  const data = GetServerResponse.parse({
    ...server,
    createdAt: server.createdAt.toISOString(),
    updatedAt: server.updatedAt.toISOString(),
  });
  res.status(201).json(data);
});

router.get("/servers/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [server] = await db
    .select()
    .from(serversTable)
    .where(eq(serversTable.id, id));
  if (!server) {
    res.status(404).json({ error: "Server not found" });
    return;
  }
  const data = GetServerResponse.parse({
    ...server,
    createdAt: server.createdAt.toISOString(),
    updatedAt: server.updatedAt.toISOString(),
  });
  res.json(data);
});

router.put("/servers/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateServerBody.parse(req.body);
  const [server] = await db
    .update(serversTable)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(serversTable.id, id))
    .returning();
  if (!server) {
    res.status(404).json({ error: "Server not found" });
    return;
  }
  const data = GetServerResponse.parse({
    ...server,
    createdAt: server.createdAt.toISOString(),
    updatedAt: server.updatedAt.toISOString(),
  });
  res.json(data);
});

router.delete("/servers/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(serversTable).where(eq(serversTable.id, id));
  res.status(204).send();
});

export default router;
