import { integer, pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const elementTable = pgTable("elements", {
  id: uuid("id")
    .default(sql`gen_random_uuid()`)
    .primaryKey(),

  width: integer("width").notNull(),

  height: integer("height").notNull(),

  imageUrl: text("image_url").notNull(),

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
