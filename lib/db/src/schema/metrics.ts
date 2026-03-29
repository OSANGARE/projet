import { pgTable, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { serversTable } from "./servers";

export const metricsTable = pgTable("metrics", {
  id: serial("id").primaryKey(),
  serverId: integer("server_id")
    .notNull()
    .references(() => serversTable.id, { onDelete: "cascade" }),
  cpuUsage: real("cpu_usage").notNull(),
  memoryUsage: real("memory_usage").notNull(),
  diskUsage: real("disk_usage").notNull(),
  networkIn: real("network_in").notNull().default(0),
  networkOut: real("network_out").notNull().default(0),
  uptime: real("uptime").notNull().default(0),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertMetricSchema = createInsertSchema(metricsTable).omit({
  id: true,
  timestamp: true,
});

export type InsertMetric = z.infer<typeof insertMetricSchema>;
export type Metric = typeof metricsTable.$inferSelect;
