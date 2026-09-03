import { integer, pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

import { elementTable } from "./element.schema.js";
import { spaceTable } from "./space.schema.js";

export const spaceElementsTable = pgTable("space_elements", {
  id: uuid("id")
    .default(sql`gen_random_uuid()`)
    .primaryKey(),

  elementId: text("element_id")
    .notNull()
    .references(() => elementTable.id, {
      onDelete: "cascade",
    }),

  spaceId: text("space_id")
    .notNull()
    .references(() => spaceTable.id, {
      onDelete: "cascade",
    }),

  x: integer("x").notNull(),

  y: integer("y").notNull(),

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
