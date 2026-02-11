"use server";

import { db } from "@/db";
import {
  principles,
  connections,
  goals,
  identityDeclarations,
  journalEntries,
} from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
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

export async function savePrinciple(data: {
  title: string;
  discipline: string;
  content: string;
  reflection?: string;
  mode: "free" | "directed";
}): Promise<string> {
  const userId = await getAuthUserId();

  if (!data.title?.trim()) throw new Error("Title is required");
  if (!data.content?.trim()) throw new Error("Content is required");

  const [principle] = await db
    .insert(principles)
    .values({
      userId,
      title: data.title.trim(),
      discipline: data.discipline.trim(),
      content: data.content.trim(),
      reflection: data.reflection?.trim() || null,
      mode: data.mode,
    })
    .returning({ id: principles.id });

  revalidatePath("/aprender");
  revalidatePath("/");
  return principle.id;
}

export async function updatePrincipleReflection(
  id: string,
  reflection: string
) {
  const userId = await getAuthUserId();

  const [principle] = await db
    .select()
    .from(principles)
    .where(and(eq(principles.id, id), eq(principles.userId, userId)))
    .limit(1);

  if (!principle) throw new Error("Principle not found");

  await db
    .update(principles)
    .set({ reflection: reflection.trim() })
    .where(eq(principles.id, id));

  revalidatePath("/aprender");
  revalidatePath(`/aprender/banco/${id}`);
}

export async function deletePrinciple(id: string) {
  const userId = await getAuthUserId();

  const [principle] = await db
    .select()
    .from(principles)
    .where(and(eq(principles.id, id), eq(principles.userId, userId)))
    .limit(1);

  if (!principle) throw new Error("Principle not found");

  // Cascade delete connections
  await db.delete(connections).where(
    sql`(${connections.sourceType} = 'principle' AND ${connections.sourceId} = ${id})
    OR (${connections.targetType} = 'principle' AND ${connections.targetId} = ${id})`
  );

  await db.delete(principles).where(eq(principles.id, id));

  revalidatePath("/aprender");
  revalidatePath("/aprender/banco");
}

export async function createConnection(data: {
  sourceType: "principle" | "goal" | "declaration" | "entry";
  sourceId: string;
  targetType: "principle" | "goal" | "declaration" | "entry";
  targetId: string;
  synthesis?: string;
}): Promise<string> {
  const userId = await getAuthUserId();

  // Validate both entities belong to user
  const sourceExists = await validateEntityOwnership(
    userId,
    data.sourceType,
    data.sourceId
  );
  if (!sourceExists) throw new Error("Source entity not found");

  const targetExists = await validateEntityOwnership(
    userId,
    data.targetType,
    data.targetId
  );
  if (!targetExists) throw new Error("Target entity not found");

  const [connection] = await db
    .insert(connections)
    .values({
      userId,
      sourceType: data.sourceType,
      sourceId: data.sourceId,
      targetType: data.targetType,
      targetId: data.targetId,
      synthesis: data.synthesis?.trim() || null,
    })
    .returning({ id: connections.id });

  revalidatePath("/aprender");
  revalidatePath("/");
  return connection.id;
}

export async function updateConnectionSynthesis(
  id: string,
  synthesis: string
) {
  const userId = await getAuthUserId();

  const [connection] = await db
    .select()
    .from(connections)
    .where(and(eq(connections.id, id), eq(connections.userId, userId)))
    .limit(1);

  if (!connection) throw new Error("Connection not found");

  await db
    .update(connections)
    .set({ synthesis: synthesis.trim() })
    .where(eq(connections.id, id));

  revalidatePath("/aprender");
}

export async function deleteConnection(id: string) {
  const userId = await getAuthUserId();

  const [connection] = await db
    .select()
    .from(connections)
    .where(and(eq(connections.id, id), eq(connections.userId, userId)))
    .limit(1);

  if (!connection) throw new Error("Connection not found");

  await db.delete(connections).where(eq(connections.id, id));

  revalidatePath("/aprender");
}

async function validateEntityOwnership(
  userId: string,
  entityType: string,
  entityId: string
): Promise<boolean> {
  switch (entityType) {
    case "principle": {
      const [r] = await db
        .select({ id: principles.id })
        .from(principles)
        .where(and(eq(principles.id, entityId), eq(principles.userId, userId)))
        .limit(1);
      return !!r;
    }
    case "goal": {
      const [r] = await db
        .select({ id: goals.id })
        .from(goals)
        .where(and(eq(goals.id, entityId), eq(goals.userId, userId)))
        .limit(1);
      return !!r;
    }
    case "declaration": {
      const [r] = await db
        .select({ id: identityDeclarations.id })
        .from(identityDeclarations)
        .where(
          and(
            eq(identityDeclarations.id, entityId),
            eq(identityDeclarations.userId, userId)
          )
        )
        .limit(1);
      return !!r;
    }
    case "entry": {
      const [r] = await db
        .select({ id: journalEntries.id })
        .from(journalEntries)
        .where(
          and(
            eq(journalEntries.id, entityId),
            eq(journalEntries.userId, userId)
          )
        )
        .limit(1);
      return !!r;
    }
    default:
      return false;
  }
}
