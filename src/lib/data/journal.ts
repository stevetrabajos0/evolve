import "server-only";

import { db } from "@/db";
import { journalEntries } from "@/db/schema";
import { eq, and, desc, count } from "drizzle-orm";
import type { JournalEntry } from "@/types";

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

export async function getJournalEntryCount(
  userId: string
): Promise<number> {
  const [result] = await db
    .select({ count: count() })
    .from(journalEntries)
    .where(eq(journalEntries.userId, userId));
  return result.count;
}
