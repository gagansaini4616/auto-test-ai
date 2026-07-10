import {integer, pgTable, serial, text, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";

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
  targetdomain: varchar("target_domain").default('https://localhost:3000'),
  globalInstruction: text("global_instruction"),
  })

export const TestCasesTable = pgTable("test_cases", {
  id: serial("id").primaryKey(),

  // User / project details
  userId: integer("user_id").notNull().references(() => users.id),
  repoId: integer("repo_id").references(() => repositories.id),
  repoName: varchar("repo_name", { length: 255 }).notNull(),
  repoOwner: varchar("repo_owner", { length: 255 }).notNull(),
  branch: varchar("branch", { length: 100 }).default("main"),

  // Main test case data
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  priority: varchar("priority", { length: 50 }).notNull(),

  // Important metadata for second step: Browserbase script generation
  targetRoute: varchar("target_route", { length: 500 }),
  targetFiles: jsonb("target_files").$type<string[]>().default([]),
  expectedResult: text("expected_result"),

  browserbaseScript: text("browserbase_script"),
  status: varchar("status", { length: 100 }).default("generated"),

  createdAt: timestamp("created_at").defaultNow().notNull(),

  logs: jsonb("logs").$type<string[]>().default([]),
  sessionId:varchar("session_id", { length: 255 }),
  sessionUrl:varchar("session_url", { length: 255 }),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Repository = typeof repositories.$inferSelect;
export type NewRepository = typeof repositories.$inferInsert;
export type TestCase = typeof TestCasesTable.$inferSelect;
export type NewTestCase = typeof TestCasesTable.$inferInsert;