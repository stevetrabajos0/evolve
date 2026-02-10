import "server-only";

import { db } from "@/db";
import { journalEntries } from "@/db/schema";
import { eq, and, desc, count, ilike, gte, lte, type SQL } from "drizzle-orm";
import type { JournalEntry, JournalFilters } from "@/types";

export async function getJournalEntries(
  userId: string,
  limit = 20,
  offset = 0
): Promise<JournalEntry[]> {
  return db
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.userId, userId))
    .orderBy(desc(journalEntries.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getJournalEntry(
  userId: string,
  entryId: string
): Promise<JournalEntry | null> {
  const result = await db
    .select()
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.id, entryId),
        eq(journalEntries.userId, userId)
      )
    )
    .limit(1);
  return result[0] ?? null;
}

export async function getFilteredJournalEntries(
  userId: string,
  filters: JournalFilters,
  limit = 20,
  offset = 0
): Promise<JournalEntry[]> {
  const conditions: SQL[] = [eq(journalEntries.userId, userId)];

  if (filters.search) {
    conditions.push(ilike(journalEntries.content, `%${filters.search}%`));
  }
  if (filters.type) {
    conditions.push(eq(journalEntries.type, filters.type));
  }
  if (filters.dateFrom) {
    conditions.push(gte(journalEntries.createdAt, new Date(filters.dateFrom)));
  }
  if (filters.dateTo) {
    const endOfDay = new Date(filters.dateTo);
    endOfDay.setHours(23, 59, 59, 999);
    conditions.push(lte(journalEntries.createdAt, endOfDay));
  }
  if (filters.anchorsOnly) {
    conditions.push(eq(journalEntries.isAnchor, true));
  }

  return db
    .select()
    .from(journalEntries)
    .where(and(...conditions))
    .orderBy(desc(journalEntries.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getFilteredJournalEntryCount(
  userId: string,
  filters: JournalFilters
): Promise<number> {
  const conditions: SQL[] = [eq(journalEntries.userId, userId)];

  if (filters.search) {
    conditions.push(ilike(journalEntries.content, `%${filters.search}%`));
  }
  if (filters.type) {
    conditions.push(eq(journalEntries.type, filters.type));
  }
  if (filters.dateFrom) {
    conditions.push(gte(journalEntries.createdAt, new Date(filters.dateFrom)));
  }
  if (filters.dateTo) {
    const endOfDay = new Date(filters.dateTo);
    endOfDay.setHours(23, 59, 59, 999);
    conditions.push(lte(journalEntries.createdAt, endOfDay));
  }
  if (filters.anchorsOnly) {
    conditions.push(eq(journalEntries.isAnchor, true));
  }

  const [result] = await db
    .select({ count: count() })
    .from(journalEntries)
    .where(and(...conditions));
  return result.count;
}

export async function getJournalEntryCount(
  userId: string
): Promise<number> {
  const [result] = await db
    .select({ count: count() })
    .from(journalEntries)
    .where(eq(journalEntries.userId, userId));
  return result.count;
}
