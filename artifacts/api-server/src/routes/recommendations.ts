import { Router, type IRouter } from "express";
import { db, recommendationsTable, metricsTable, serversTable, alertsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListRecommendationsResponse,
  GenerateRecommendationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/recommendations", async (req, res) => {
  const recs = await db
    .select({
      id: recommendationsTable.id,
      serverId: recommendationsTable.serverId,
      category: recommendationsTable.category,
      priority: recommendationsTable.priority,
      title: recommendationsTable.title,
      description: recommendationsTable.description,
      impact: recommendationsTable.impact,
      action: recommendationsTable.action,
      status: recommendationsTable.status,
      createdAt: recommendationsTable.createdAt,
      serverName: serversTable.name,
    })
    .from(recommendationsTable)
    .leftJoin(
      serversTable,
      eq(recommendationsTable.serverId, serversTable.id)
    )
    .orderBy(desc(recommendationsTable.createdAt));

  const data = ListRecommendationsResponse.parse(
    recs.map((r) => ({
      ...r,
      serverName: r.serverName ?? null,
      createdAt: r.createdAt.toISOString(),
    }))
  );
  res.json(data);
});

router.post("/recommendations/generate", async (req, res) => {
  const servers = await db.select().from(serversTable);
  const newRecs: {
    serverId: number | null;
    category: "performance" | "security" | "cost" | "availability" | "scaling";
    priority: "critical" | "high" | "medium" | "low";
    title: string;
    description: string;
    impact: string;
    action: string;
  }[] = [];

  for (const server of servers) {
    const [latest] = await db
      .select()
      .from(metricsTable)
      .where(eq(metricsTable.serverId, server.id))
      .orderBy(desc(metricsTable.timestamp))
      .limit(1);

    if (!latest) continue;

    if (latest.cpuUsage > 85) {
      newRecs.push({
        serverId: server.id,
        category: "performance",
        priority: latest.cpuUsage > 95 ? "critical" : "high",
        title: `Высокая загрузка CPU на ${server.name}`,
        description: `Загрузка процессора составляет ${latest.cpuUsage.toFixed(1)}%, что превышает рекомендуемый порог 85%.`,
        impact: "Замедление работы сервисов, риск отказа при пиковых нагрузках",
        action: "Оптимизировать процессы, масштабировать горизонтально или вертикально, рассмотреть балансировку нагрузки",
      });
    }

    if (latest.memoryUsage > 80) {
      newRecs.push({
        serverId: server.id,
        category: "performance",
        priority: latest.memoryUsage > 90 ? "high" : "medium",
        title: `Высокое потребление памяти на ${server.name}`,
        description: `Использование оперативной памяти достигло ${latest.memoryUsage.toFixed(1)}%.`,
        impact: "Возможны swap-операции, деградация производительности",
        action: "Проверить утечки памяти, оптимизировать кеширование, добавить RAM",
      });
    }

    if (latest.diskUsage > 75) {
      newRecs.push({
        serverId: server.id,
        category: "availability",
        priority: latest.diskUsage > 90 ? "critical" : "high",
        title: `Заполнение дискового пространства на ${server.name}`,
        description: `Диск заполнен на ${latest.diskUsage.toFixed(1)}%.`,
        impact: "При заполнении на 100% сервер может прекратить работу",
        action: "Очистить логи, архивировать данные, расширить дисковое пространство",
      });
    }

    if (server.status === "warning") {
      newRecs.push({
        serverId: server.id,
        category: "availability",
        priority: "high",
        title: `Нестабильное состояние сервера ${server.name}`,
        description: `Сервер находится в состоянии предупреждения.`,
        impact: "Потенциальный отказ сервера, нарушение доступности сервисов",
        action: "Провести диагностику, проверить системные логи, при необходимости переключить нагрузку",
      });
    }
  }

  if (newRecs.length === 0) {
    newRecs.push({
      serverId: null,
      category: "cost",
      priority: "low",
      title: "Анализ эффективности инфраструктуры",
      description: "Все системы работают в штатном режиме. Рекомендуется провести аудит использования ресурсов.",
      impact: "Потенциальная экономия до 20% операционных расходов",
      action: "Провести ревизию неиспользуемых ресурсов, рассмотреть переход на Reserved Instances",
    });
  }

  const inserted = await db
    .insert(recommendationsTable)
    .values(newRecs)
    .returning();

  const serverMap = new Map(servers.map((s) => [s.id, s.name]));

  const data = GenerateRecommendationsResponse.parse(
    inserted.map((r) => ({
      ...r,
      serverName: r.serverId ? (serverMap.get(r.serverId) ?? null) : null,
      createdAt: r.createdAt.toISOString(),
    }))
  );
  res.json(data);
});

export default router;
