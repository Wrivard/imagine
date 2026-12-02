import { pgTable, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const quotesTable = pgTable("quotes", {
  id: text("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  postalCode: text("postal_code"),
  projectTypes: text("project_types").array().notNull(),
  material: text("material"),
  budget: text("budget").notNull(),
  timeline: text("timeline").notNull(),
  description: text("description").notNull(),
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
  privacyVersion: text("privacy_version").notNull().default("demo-2026-12"),
  attachments: jsonb("attachments").$type<Array<{ name: string; objectPath: string; contentType: string; size: number }>>().notNull().default([]),
  deliveryStatus: text("delivery_status").notNull().default("not_configured"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const quoteUploadsTable = pgTable("quote_uploads", {
  tokenHash: text("token_hash").primaryKey(),
  objectPath: text("object_path").notNull(),
  name: text("name").notNull(),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  claimedBy: text("claimed_by"),
});

export const insertQuoteSchema = createInsertSchema(quotesTable).omit({ createdAt: true });
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotesTable.$inferSelect;
