import { Router, type IRouter } from "express";
import { db, alertsTable, serversTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { ListAlertsResponse, ResolveAlertResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/alerts", async (req, res) => {
  const statusFilter = (req.query.status as string) || "active";
  const alerts = await db
    .select({
      id: alertsTable.id,
      serverId: alertsTable.serverId,
      severity: alertsTable.severity,
      type: alertsTable.type,
      message: alertsTable.message,
      status: alertsTable.status,
      createdAt: alertsTable.createdAt,
      resolvedAt: alertsTable.resolvedAt,
      serverName: serversTable.name,
    })
    .from(alertsTable)
    .leftJoin(serversTable, eq(alertsTable.serverId, serversTable.id));

  const filtered =
    statusFilter === "all"
      ? alerts
      : alerts.filter((a) => a.status === statusFilter);

  const data = ListAlertsResponse.parse(
    filtered.map((a) => ({
      ...a,
      serverName: a.serverName ?? "Unknown",
      createdAt: a.createdAt.toISOString(),
      resolvedAt: a.resolvedAt ? a.resolvedAt.toISOString() : null,
    }))
  );
  res.json(data);
});

router.post("/alerts/:id/resolve", async (req, res) => {
  const id = Number(req.params.id);
  const [alert] = await db
    .update(alertsTable)
    .set({ status: "resolved", resolvedAt: new Date() })
    .where(eq(alertsTable.id, id))
    .returning();
  if (!alert) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }
  const [server] = await db
    .select()
    .from(serversTable)
    .where(eq(serversTable.id, alert.serverId));
  const data = ResolveAlertResponse.parse({
    ...alert,
    serverName: server?.name ?? "Unknown",
    createdAt: alert.createdAt.toISOString(),
    resolvedAt: alert.resolvedAt ? alert.resolvedAt.toISOString() : null,
  });
  res.json(data);
});

export default router;
