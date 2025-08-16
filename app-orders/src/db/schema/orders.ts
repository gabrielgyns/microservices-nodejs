import { integer, text, pgTable, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { customers } from "./customers.ts";

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "paid",
  "canceled",
]);

export const orders = pgTable("orders", {
  id: text().primaryKey(),
  customerId: text()
    .notNull()
    .references(() => customers.id),
  amount: integer().notNull(),
  status: orderStatusEnum().notNull().default("pending"),
  created_at: timestamp().defaultNow(),
});
