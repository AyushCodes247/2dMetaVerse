import { integer, pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

import { mapTable } from "./map.schema.js";
import { elementTable } from "./element.schema.js";

export const mapElementsTable = pgTable("map_elements", {
  id: uuid("id")
    .default(sql`gen_random_uuid()`)
    .primaryKey(),

  mapId: text("map_id")
    .notNull()
    .references(() => mapTable.id, {
      onDelete: "cascade",
    }),

  elementId: text("element_id").references(() => elementTable.id, {
    onDelete: "set null",
  }),

  x: integer("x"),

  y: integer("y"),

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
