import { pgTable, serial, text, timestamp, pgEnum, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const taskTypeEnum = pgEnum("task_type", [
  "backup",
  "restart",
  "cleanup",
  "update",
  "monitor",
  "custom",
]);

export const taskStatusEnum = pgEnum("task_status", [
  "idle",
  "running",
  "completed",
  "failed",
  "scheduled",
]);

export const tasksTable = pgTable("automation_tasks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: taskTypeEnum("type").notNull(),
  schedule: text("schedule"),
  status: taskStatusEnum("status").notNull().default("idle"),
  lastRun: timestamp("last_run"),
  nextRun: timestamp("next_run"),
  targetServers: text("target_servers").notNull().default("[]"),
  result: text("result"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTaskSchema = createInsertSchema(tasksTable).omit({
  id: true,
  createdAt: true,
  lastRun: true,
  nextRun: true,
  result: true,
  status: true,
});

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasksTable.$inferSelect;
