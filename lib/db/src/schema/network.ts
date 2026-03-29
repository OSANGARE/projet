import { pgTable, serial, text, real, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const networkDeviceTypeEnum = pgEnum("network_device_type", [
  "router",
  "switch",
  "firewall",
  "loadbalancer",
  "vpn",
  "other",
]);

export const networkDeviceStatusEnum = pgEnum("network_device_status", [
  "online",
  "offline",
  "warning",
]);

export const networkDevicesTable = pgTable("network_devices", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: networkDeviceTypeEnum("type").notNull(),
  ipAddress: text("ip_address").notNull(),
  status: networkDeviceStatusEnum("status").notNull().default("online"),
  location: text("location").notNull(),
  bandwidth: real("bandwidth").notNull().default(0),
  connectedDevices: integer("connected_devices").notNull().default(0),
});

export const insertNetworkDeviceSchema = createInsertSchema(
  networkDevicesTable
).omit({ id: true });

export type InsertNetworkDevice = z.infer<typeof insertNetworkDeviceSchema>;
export type NetworkDevice = typeof networkDevicesTable.$inferSelect;
