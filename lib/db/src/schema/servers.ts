import { pgTable, serial, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const serverRoleEnum = pgEnum("server_role", [
  "web",
  "database",
  "cache",
  "storage",
  "monitoring",
  "other",
]);

export const serverStatusEnum = pgEnum("server_status", [
  "online",
  "offline",
  "warning",
  "maintenance",
]);

export const serversTable = pgTable("servers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  hostname: text("hostname").notNull(),
  ipAddress: text("ip_address").notNull(),
  os: text("os").notNull(),
  role: serverRoleEnum("role").notNull().default("other"),
  status: serverStatusEnum("status").notNull().default("online"),
  location: text("location").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertServerSchema = createInsertSchema(serversTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertServer = z.infer<typeof insertServerSchema>;
export type Server = typeof serversTable.$inferSelect;
