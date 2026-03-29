import { pgTable, serial, integer, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const recommendationCategoryEnum = pgEnum("recommendation_category", [
  "performance",
  "security",
  "cost",
  "availability",
  "scaling",
]);

export const recommendationPriorityEnum = pgEnum("recommendation_priority", [
  "critical",
  "high",
  "medium",
  "low",
]);

export const recommendationStatusEnum = pgEnum("recommendation_status", [
  "pending",
  "applied",
  "dismissed",
]);

export const recommendationsTable = pgTable("recommendations", {
  id: serial("id").primaryKey(),
  serverId: integer("server_id"),
  category: recommendationCategoryEnum("category").notNull(),
  priority: recommendationPriorityEnum("priority").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  impact: text("impact").notNull(),
  action: text("action").notNull(),
  status: recommendationStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRecommendationSchema = createInsertSchema(
  recommendationsTable
).omit({
  id: true,
  createdAt: true,
});

export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type Recommendation = typeof recommendationsTable.$inferSelect;
