"use server";

import { db } from "@/db";
import { journalEntries } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function getAuthUserId(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
}

export async function createEntry(content: string): Promise<string> {
  const userId = await getAuthUserId();

  if (!content?.trim()) throw new Error("Entry content is required");

  const [entry] = await db
    .insert(journalEntries)
    .values({
      userId,
      content: content.trim(),
    })
    .returning({ id: journalEntries.id });

  revalidatePath("/escribir");
  return entry.id;
}

export async function updateEntry(id: string, content: string) {
  const userId = await getAuthUserId();

  if (!content?.trim()) throw new Error("Entry content is required");

  const [entry] = await db
    .select()
    .from(journalEntries)
    .where(
      and(eq(journalEntries.id, id), eq(journalEntries.userId, userId))
    )
    .limit(1);

  if (!entry) throw new Error("Entry not found");

  await db
    .update(journalEntries)
    .set({ content: content.trim(), updatedAt: new Date() })
    .where(eq(journalEntries.id, id));

  revalidatePath("/escribir");
  revalidatePath(`/escribir/${id}`);
}

export async function deleteEntry(id: string) {
  const userId = await getAuthUserId();

  const [entry] = await db
    .select()
    .from(journalEntries)
    .where(
      and(eq(journalEntries.id, id), eq(journalEntries.userId, userId))
    )
    .limit(1);

  if (!entry) throw new Error("Entry not found");

  await db.delete(journalEntries).where(eq(journalEntries.id, id));

  revalidatePath("/escribir");
}
