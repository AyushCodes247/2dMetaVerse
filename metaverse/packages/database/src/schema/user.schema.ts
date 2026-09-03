import {
  pgTable,
  text,
  bigserial,
  varchar,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["admin", "user"]);

export const userTable = pgTable("users", {
  id: bigserial("id", { mode: "bigint" }).primaryKey(),

  username: varchar("username", { length: 255 }).unique().notNull(),

  password: text("password").unique().notNull(),

  avatarId: text("avatarId"),

  role: roleEnum("role").default("user").notNull(),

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
