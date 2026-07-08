import {integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  credits:integer("credits").default(1000).notNull(),
});

export const repositories = pgTable("repositories", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id).notNull(),
  repoId : integer("repo_id").notNull().unique(),
  name: text("name").notNull(),
  full_name: text("fullname").notNull(),
  private_ : integer("private").notNull(),
  htmlurl: text("htmlurl").notNull(),
  description: text("description").notNull(),
  updated_at: timestamp("updated_at").notNull(),
  owner: text("owner").notNull(),
  language: text("language"),
  default_branch: text("default_branch"),
  })

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Repository = typeof repositories.$inferSelect;
export type NewRepository = typeof repositories.$inferInsert;