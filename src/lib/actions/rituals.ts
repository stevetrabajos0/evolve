"use server";

import { db } from "@/db";
import { rituals } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { RitualConversation } from "@/types";

async function getAuthUserId(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
}

export async function startRitual(
  type: "weekly" | "monthly"
): Promise<string> {
  const userId = await getAuthUserId();
  const todayDate = new Date().toLocaleDateString("en-CA");

  const [ritual] = await db
    .insert(rituals)
    .values({
      userId,
      type,
      date: todayDate,
    })
    .returning({ id: rituals.id });

  return ritual.id;
}

export async function saveRitualConversation(
  id: string,
  conversation: RitualConversation,
  insights?: Record<string, unknown>
) {
  const userId = await getAuthUserId();

  const [ritual] = await db
    .select()
    .from(rituals)
    .where(and(eq(rituals.id, id), eq(rituals.userId, userId)))
    .limit(1);

  if (!ritual) throw new Error("Ritual not found");

  await db
    .update(rituals)
    .set({
      conversation,
      ...(insights ? { insights } : {}),
    })
    .where(eq(rituals.id, id));

  revalidatePath("/objetivos");
}

export async function markRitualComplete(id: string) {
  const userId = await getAuthUserId();

  const [ritual] = await db
    .select()
    .from(rituals)
    .where(and(eq(rituals.id, id), eq(rituals.userId, userId)))
    .limit(1);

  if (!ritual) throw new Error("Ritual not found");

  await db
    .update(rituals)
    .set({ completed: true })
    .where(eq(rituals.id, id));

  revalidatePath("/objetivos");
  revalidatePath("/");
}
