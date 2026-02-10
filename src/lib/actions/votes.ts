"use server";

import { db } from "@/db";
import { votes, identityDeclarations } from "@/db/schema";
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

export async function toggleVote(
  declarationId: string,
  date: string,
  voted: boolean
) {
  const userId = await getAuthUserId();

  // Verify declaration belongs to user
  const [declaration] = await db
    .select({ id: identityDeclarations.id })
    .from(identityDeclarations)
    .where(
      and(
        eq(identityDeclarations.id, declarationId),
        eq(identityDeclarations.userId, userId)
      )
    )
    .limit(1);

  if (!declaration) throw new Error("Declaration not found");

  // Check if vote exists for this date
  const [existing] = await db
    .select()
    .from(votes)
    .where(
      and(
        eq(votes.declarationId, declarationId),
        eq(votes.date, date)
      )
    )
    .limit(1);

  if (existing) {
    await db
      .update(votes)
      .set({ voted })
      .where(eq(votes.id, existing.id));
  } else {
    await db.insert(votes).values({
      userId,
      declarationId,
      date,
      voted,
    });
  }

  revalidatePath("/");
}

export async function updateVoteNote(voteId: string, note: string) {
  const userId = await getAuthUserId();

  const [vote] = await db
    .select()
    .from(votes)
    .where(and(eq(votes.id, voteId), eq(votes.userId, userId)))
    .limit(1);

  if (!vote) throw new Error("Vote not found");

  await db
    .update(votes)
    .set({ note: note.trim() || null })
    .where(eq(votes.id, voteId));

  revalidatePath("/");
}
