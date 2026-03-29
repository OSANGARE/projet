import { Router, type IRouter } from "express";
import { db, tasksTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListTasksResponse,
  CreateTaskBody,
  RunTaskResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function parseTargetServers(raw: string): number[] {
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function formatTask(task: typeof tasksTable.$inferSelect) {
  return {
    ...task,
    targetServers: parseTargetServers(task.targetServers),
    createdAt: task.createdAt.toISOString(),
    lastRun: task.lastRun ? task.lastRun.toISOString() : null,
    nextRun: task.nextRun ? task.nextRun.toISOString() : null,
  };
}

router.get("/tasks", async (req, res) => {
  const tasks = await db.select().from(tasksTable);
  const data = ListTasksResponse.parse(tasks.map(formatTask));
  res.json(data);
});

router.post("/tasks", async (req, res) => {
  const body = CreateTaskBody.parse(req.body);
  const [task] = await db
    .insert(tasksTable)
    .values({
      name: body.name,
      description: body.description,
      type: body.type,
      schedule: body.schedule ?? null,
      targetServers: JSON.stringify(body.targetServers),
    })
    .returning();
  const data = RunTaskResponse.parse(formatTask(task));
  res.status(201).json(data);
});

router.post("/tasks/:id/run", async (req, res) => {
  const id = Number(req.params.id);
  const [task] = await db
    .update(tasksTable)
    .set({ status: "running", lastRun: new Date() })
    .where(eq(tasksTable.id, id))
    .returning();
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  setTimeout(async () => {
    const results: Record<string, string> = {
      backup: "Резервное копирование успешно завершено",
      restart: "Сервис перезапущен успешно",
      cleanup: "Очистка временных файлов выполнена",
      update: "Обновления применены",
      monitor: "Мониторинг завершён, аномалий не обнаружено",
      custom: "Задача выполнена",
    };
    await db
      .update(tasksTable)
      .set({
        status: "completed",
        result: results[task.type] || "Выполнено",
      })
      .where(eq(tasksTable.id, id));
  }, 3000);

  const data = RunTaskResponse.parse(formatTask(task));
  res.json(data);
});

export default router;
