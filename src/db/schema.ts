import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Append-only history of generated audit dossiers and Workspace exports (no DELETE/overwrite)
export const auditExports = pgTable('audit_exports', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  exportType: text('export_type').notNull(),
  title: text('title').notNull(),
  registryCodeCount: integer('registry_code_count').notNull(),
  unverifiedImpactPct: text('unverified_impact_pct').notNull(),
  externalResourceId: text('external_resource_id'),
  externalUrl: text('external_url'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Append-only researcher notes attached to immutable registry codes (never alters registry figures)
export const auditAnnotations = pgTable('audit_annotations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  registryCode: text('registry_code').notNull(),
  note: text('note').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  auditExports: many(auditExports),
  auditAnnotations: many(auditAnnotations),
}));

export const auditExportsRelations = relations(auditExports, ({ one }) => ({
  author: one(users, {
    fields: [auditExports.userId],
    references: [users.id],
  }),
}));

export const auditAnnotationsRelations = relations(auditAnnotations, ({ one }) => ({
  author: one(users, {
    fields: [auditAnnotations.userId],
    references: [users.id],
  }),
}));
