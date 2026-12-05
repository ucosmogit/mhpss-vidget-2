import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { auditAnnotations, auditExports, users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string | null) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName ?? null,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to upsert user:', error);
    throw new Error('Unable to synchronize user profile.', { cause: error });
  }
}

export interface CreateAuditExportInput {
  uid: string;
  email: string;
  displayName?: string | null;
  exportType: string;
  title: string;
  registryCodeCount: number;
  unverifiedImpactPct: string;
  externalResourceId?: string | null;
  externalUrl?: string | null;
}

export async function createAuditExportRecord(input: CreateAuditExportInput) {
  try {
    const user = await getOrCreateUser(input.uid, input.email, input.displayName);
    const inserted = await db
      .insert(auditExports)
      .values({
        userId: user.id,
        exportType: input.exportType,
        title: input.title,
        registryCodeCount: input.registryCodeCount,
        unverifiedImpactPct: input.unverifiedImpactPct,
        externalResourceId: input.externalResourceId ?? null,
        externalUrl: input.externalUrl ?? null,
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to record audit export:', error);
    throw new Error('Unable to save audit export history.', { cause: error });
  }
}

export async function listAuditExportsByUid(uid: string) {
  try {
    return await db
      .select({
        id: auditExports.id,
        exportType: auditExports.exportType,
        title: auditExports.title,
        registryCodeCount: auditExports.registryCodeCount,
        unverifiedImpactPct: auditExports.unverifiedImpactPct,
        externalResourceId: auditExports.externalResourceId,
        externalUrl: auditExports.externalUrl,
        createdAt: auditExports.createdAt,
      })
      .from(auditExports)
      .innerJoin(users, eq(auditExports.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(auditExports.createdAt))
      .limit(50);
  } catch (error) {
    console.error('Failed to list audit exports:', error);
    throw new Error('Unable to load audit export history.', { cause: error });
  }
}

export interface CreateAuditAnnotationInput {
  uid: string;
  email: string;
  displayName?: string | null;
  registryCode: string;
  note: string;
}

export async function createAuditAnnotationRecord(input: CreateAuditAnnotationInput) {
  try {
    const user = await getOrCreateUser(input.uid, input.email, input.displayName);
    const inserted = await db
      .insert(auditAnnotations)
      .values({
        userId: user.id,
        registryCode: input.registryCode,
        note: input.note,
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to save audit annotation:', error);
    throw new Error('Unable to save verification note.', { cause: error });
  }
}

export async function listAuditAnnotationsByUid(uid: string) {
  try {
    return await db
      .select({
        id: auditAnnotations.id,
        registryCode: auditAnnotations.registryCode,
        note: auditAnnotations.note,
        createdAt: auditAnnotations.createdAt,
      })
      .from(auditAnnotations)
      .innerJoin(users, eq(auditAnnotations.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(auditAnnotations.createdAt))
      .limit(100);
  } catch (error) {
    console.error('Failed to list audit annotations:', error);
    throw new Error('Unable to load verification notes.', { cause: error });
  }
}
