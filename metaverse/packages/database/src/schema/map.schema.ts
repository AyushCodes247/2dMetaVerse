import { integer, pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const mapTable = pgTable("maps", {
  id: uuid("id")
    .default(sql`gen_random_uuid()`)
    .primaryKey(),

  width: integer("width").notNull(),

  height: integer("height").notNull(),

  name: text("name").notNull(),

  createdAt: timestamp("created_at", { mode: "date", withTimezone: true })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),

  deletedAt: timestamp("deleted_at", {
    withTimezone: true,
    mode: "date",
  }),
});
