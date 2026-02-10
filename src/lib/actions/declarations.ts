"use server";

import { db } from "@/db";
import { identityDeclarations } from "@/db/schema";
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

export async function createDeclaration(formData: FormData) {
  const userId = await getAuthUserId();
  const text = formData.get("text") as string;
  const type = formData.get("type") as "nuclear" | "character" | "behavior";
  const minimumVote = (formData.get("minimumVote") as string) || "";

  if (!text?.trim()) throw new Error("Declaration text is required");

  // Max 1 nuclear active
  if (type === "nuclear") {
    const existing = await db
      .select({ id: identityDeclarations.id })
      .from(identityDeclarations)
      .where(
        and(
          eq(identityDeclarations.userId, userId),
          eq(identityDeclarations.type, "nuclear"),
          eq(identityDeclarations.isActive, true)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      throw new Error(
        "Ya tienes una declaración nuclear activa. Retírala primero."
      );
    }
  }

  await db.insert(identityDeclarations).values({
    userId,
    type,
    text: text.trim(),
    minimumVote: minimumVote.trim(),
  });

  revalidatePath("/");
}

export async function updateDeclarationText(id: string, text: string) {
  const userId = await getAuthUserId();

  if (!text?.trim()) throw new Error("Declaration text is required");

  const [declaration] = await db
    .select()
    .from(identityDeclarations)
    .where(
      and(
        eq(identityDeclarations.id, id),
        eq(identityDeclarations.userId, userId)
      )
    )
    .limit(1);

  if (!declaration) throw new Error("Declaration not found");

  await db
    .update(identityDeclarations)
    .set({ text: text.trim() })
    .where(eq(identityDeclarations.id, id));

  revalidatePath("/");
}

export async function retireDeclaration(id: string, reason: string) {
  const userId = await getAuthUserId();

  const [declaration] = await db
    .select()
    .from(identityDeclarations)
    .where(
      and(
        eq(identityDeclarations.id, id),
        eq(identityDeclarations.userId, userId)
      )
    )
    .limit(1);

  if (!declaration) throw new Error("Declaration not found");

  await db
    .update(identityDeclarations)
    .set({
      isActive: false,
      retiredAt: new Date(),
      retirementReason: reason || null,
    })
    .where(eq(identityDeclarations.id, id));

  revalidatePath("/");
}
