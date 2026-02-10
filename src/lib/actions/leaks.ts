"use server";

import { db } from "@/db";
import { leaks } from "@/db/schema";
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

export async function createLeak(formData: FormData) {
  const userId = await getAuthUserId();
  const description = formData.get("description") as string;
  const friction = formData.get("friction") as string;

  if (!description?.trim()) throw new Error("Leak description is required");

  await db.insert(leaks).values({
    userId,
    description: description.trim(),
    friction: friction?.trim() || null,
  });

  revalidatePath("/");
}

export async function updateLeak(
  id: string,
  data: { description?: string; friction?: string; effectiveness?: string }
) {
  const userId = await getAuthUserId();

  const [leak] = await db
    .select()
    .from(leaks)
    .where(and(eq(leaks.id, id), eq(leaks.userId, userId)))
    .limit(1);

  if (!leak) throw new Error("Leak not found");

  await db
    .update(leaks)
    .set({
      ...(data.description !== undefined && {
        description: data.description.trim(),
      }),
      ...(data.friction !== undefined && {
        friction: data.friction.trim() || null,
      }),
      ...(data.effectiveness !== undefined && {
        effectiveness: data.effectiveness.trim() || null,
      }),
    })
    .where(eq(leaks.id, id));

  revalidatePath("/");
}

export async function toggleLeakActive(id: string) {
  const userId = await getAuthUserId();

  const [leak] = await db
    .select()
    .from(leaks)
    .where(and(eq(leaks.id, id), eq(leaks.userId, userId)))
    .limit(1);

  if (!leak) throw new Error("Leak not found");

  await db
    .update(leaks)
    .set({ isActive: !leak.isActive })
    .where(eq(leaks.id, id));

  revalidatePath("/");
}
