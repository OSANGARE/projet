import { Router, type IRouter } from "express";
import { db, metricsTable, serversTable } from "@workspace/db";
import { eq, desc, gte, and } from "drizzle-orm";
import {
  ListMetricsResponse,
  GetServerMetricsResponse,
  GetDashboardSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/metrics", async (req, res) => {
  const servers = await db.select().from(serversTable);
  const metricsList = [];
  for (const server of servers) {
    const [latest] = await db
      .select()
      .from(metricsTable)
      .where(eq(metricsTable.serverId, server.id))
      .orderBy(desc(metricsTable.timestamp))
      .limit(1);
    if (latest) {
      metricsList.push({
        ...latest,
        serverName: server.name,
        timestamp: latest.timestamp.toISOString(),
      });
    }
  }
  const data = ListMetricsResponse.parse(metricsList);
  res.json(data);
});

router.get("/metrics/:serverId", async (req, res) => {
  const serverId = Number(req.params.serverId);
  const hours = Number(req.query.hours) || 24;
  const cutoff = new Date(Date.now() - hours * 3600 * 1000);

  const [server] = await db
    .select()
    .from(serversTable)
    .where(eq(serversTable.id, serverId));
  if (!server) {
    res.status(404).json({ error: "Server not found" });
    return;
  }

  const metrics = await db
    .select()
    .from(metricsTable)
    .where(
      and(
        eq(metricsTable.serverId, serverId),
        gte(metricsTable.timestamp, cutoff)
      )
    )
    .orderBy(desc(metricsTable.timestamp))
    .limit(200);

  const data = GetServerMetricsResponse.parse(
    metrics.map((m) => ({
      ...m,
      serverName: server.name,
      timestamp: m.timestamp.toISOString(),
    }))
  );
  res.json(data);
});

router.get("/dashboard/summary", async (req, res) => {
  const servers = await db.select().from(serversTable);
  const total = servers.length;
  const online = servers.filter((s) => s.status === "online").length;
  const offline = servers.filter((s) => s.status === "offline").length;
  const warning = servers.filter((s) => s.status === "warning").length;

  let cpuSum = 0, memSum = 0, diskSum = 0, count = 0;
  for (const server of servers) {
    const [latest] = await db
      .select()
      .from(metricsTable)
      .where(eq(metricsTable.serverId, server.id))
      .orderBy(desc(metricsTable.timestamp))
      .limit(1);
    if (latest) {
      cpuSum += latest.cpuUsage;
      memSum += latest.memoryUsage;
      diskSum += latest.diskUsage;
      count++;
    }
  }

  const { alertsTable } = await import("@workspace/db");
  const { recommendationsTable } = await import("@workspace/db");
  const { tasksTable } = await import("@workspace/db");
  const { sql } = await import("drizzle-orm");

  const activeAlerts = await db
    .select()
    .from(alertsTable)
    .where(eq(alertsTable.status, "active"));
  const criticalAlerts = activeAlerts.filter((a) => a.severity === "critical").length;

  const pendingRecs = await db
    .select()
    .from(recommendationsTable)
    .where(eq(recommendationsTable.status, "pending"));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTasks = await db
    .select()
    .from(tasksTable)
    .where(gte(tasksTable.lastRun, today));

  const data = GetDashboardSummaryResponse.parse({
    totalServers: total,
    onlineServers: online,
    offlineServers: offline,
    warningServers: warning,
    activeAlerts: activeAlerts.length,
    criticalAlerts,
    avgCpuUsage: count > 0 ? cpuSum / count : 0,
    avgMemoryUsage: count > 0 ? memSum / count : 0,
    avgDiskUsage: count > 0 ? diskSum / count : 0,
    pendingRecommendations: pendingRecs.length,
    automationTasksToday: todayTasks.length,
  });
  res.json(data);
});

export default router;
