"use server";

import { db } from "@/db";
import { goals } from "@/db/schema";
import { eq, and, gt, asc, sql } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { GoalFormData } from "@/types";

async function getAuthUserId(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
}

export async function createGoal(data: GoalFormData): Promise<string> {
  const userId = await getAuthUserId();

  // Check if active slot is taken for this type
  const activeOfType = await db
    .select({ id: goals.id })
    .from(goals)
    .where(
      and(
        eq(goals.userId, userId),
        eq(goals.type, data.type),
        eq(goals.isActive, true),
        eq(goals.position, 0)
      )
    )
    .limit(1);

  let position = 0;
  if (activeOfType.length > 0) {
    // Slot taken — assign to waitlist
    const [maxPos] = await db
      .select({ max: sql<number>`coalesce(max(${goals.position}), 0)` })
      .from(goals)
      .where(
        and(
          eq(goals.userId, userId),
          eq(goals.type, data.type),
          eq(goals.isActive, true)
        )
      );
    position = (maxPos?.max ?? 0) + 1;
  }

  const [goal] = await db
    .insert(goals)
    .values({
      userId,
      type: data.type,
      declarationId: data.declarationId ?? null,
      position,
      // Linear fields
      destination: data.destination ?? null,
      targetDate: data.targetDate ?? null,
      mainLever: data.mainLever ?? null,
      currentMetric: data.currentMetric ?? null,
      targetMetric: data.targetMetric ?? null,
      // Exponential fields
      field: data.field ?? null,
      seedDescription: data.seedDescription ?? null,
      volumeTarget: data.volumeTarget ?? null,
      commitmentPeriod: data.commitmentPeriod ?? null,
      commitmentStart: data.commitmentStart ?? null,
      signalToObserve: data.signalToObserve ?? null,
    })
    .returning({ id: goals.id });

  revalidatePath("/objetivos");
  revalidatePath("/");
  return goal.id;
}

export async function updateGoal(
  id: string,
  data: Partial<GoalFormData>
): Promise<void> {
  const userId = await getAuthUserId();

  const [goal] = await db
    .select()
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) throw new Error("Goal not found");

  await db
    .update(goals)
    .set({
      declarationId: data.declarationId !== undefined ? (data.declarationId ?? null) : undefined,
      destination: data.destination !== undefined ? (data.destination ?? null) : undefined,
      targetDate: data.targetDate !== undefined ? (data.targetDate ?? null) : undefined,
      mainLever: data.mainLever !== undefined ? (data.mainLever ?? null) : undefined,
      currentMetric: data.currentMetric !== undefined ? (data.currentMetric ?? null) : undefined,
      targetMetric: data.targetMetric !== undefined ? (data.targetMetric ?? null) : undefined,
      field: data.field !== undefined ? (data.field ?? null) : undefined,
      seedDescription: data.seedDescription !== undefined ? (data.seedDescription ?? null) : undefined,
      volumeTarget: data.volumeTarget !== undefined ? (data.volumeTarget ?? null) : undefined,
      commitmentPeriod: data.commitmentPeriod !== undefined ? (data.commitmentPeriod ?? null) : undefined,
      commitmentStart: data.commitmentStart !== undefined ? (data.commitmentStart ?? null) : undefined,
      signalToObserve: data.signalToObserve !== undefined ? (data.signalToObserve ?? null) : undefined,
    })
    .where(eq(goals.id, id));

  revalidatePath("/objetivos");
  revalidatePath("/");
}

export async function updateGoalMetric(
  id: string,
  currentMetric: string
): Promise<void> {
  const userId = await getAuthUserId();

  const [goal] = await db
    .select()
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) throw new Error("Goal not found");

  await db
    .update(goals)
    .set({ currentMetric })
    .where(eq(goals.id, id));

  revalidatePath("/objetivos");
  revalidatePath("/");
}

export async function incrementSeedsLaunched(id: string): Promise<void> {
  const userId = await getAuthUserId();

  const [goal] = await db
    .select()
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) throw new Error("Goal not found");

  await db
    .update(goals)
    .set({ seedsLaunched: (goal.seedsLaunched ?? 0) + 1 })
    .where(eq(goals.id, id));

  revalidatePath("/objetivos");
  revalidatePath("/");
}

async function promoteNextInWaitlist(
  userId: string,
  goalType: "linear" | "exponential"
): Promise<void> {
  const [next] = await db
    .select()
    .from(goals)
    .where(
      and(
        eq(goals.userId, userId),
        eq(goals.type, goalType),
        eq(goals.isActive, true),
        gt(goals.position, 0)
      )
    )
    .orderBy(asc(goals.position))
    .limit(1);

  if (!next) return;

  // Promote to active (position 0)
  await db
    .update(goals)
    .set({ position: 0 })
    .where(eq(goals.id, next.id));
}

export async function completeGoal(
  id: string,
  learning: string
): Promise<void> {
  const userId = await getAuthUserId();

  const [goal] = await db
    .select()
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) throw new Error("Goal not found");

  await db
    .update(goals)
    .set({
      completedAt: new Date(),
      completionLearning: learning,
      isActive: false,
      position: -1,
    })
    .where(eq(goals.id, id));

  await promoteNextInWaitlist(userId, goal.type);

  revalidatePath("/objetivos");
  revalidatePath("/");
}

export async function abandonGoal(
  id: string,
  reason: string
): Promise<void> {
  const userId = await getAuthUserId();

  const [goal] = await db
    .select()
    .from(goals)
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .limit(1);

  if (!goal) throw new Error("Goal not found");

  await db
    .update(goals)
    .set({
      abandonedAt: new Date(),
      abandonmentReason: reason,
      isActive: false,
      position: -1,
    })
    .where(eq(goals.id, id));

  await promoteNextInWaitlist(userId, goal.type);

  revalidatePath("/objetivos");
  revalidatePath("/");
}

export async function reorderWaitlist(goalIds: string[]): Promise<void> {
  const userId = await getAuthUserId();

  for (let i = 0; i < goalIds.length; i++) {
    const [goal] = await db
      .select({ id: goals.id })
      .from(goals)
      .where(and(eq(goals.id, goalIds[i]), eq(goals.userId, userId)))
      .limit(1);

    if (!goal) throw new Error("Goal not found");

    await db
      .update(goals)
      .set({ position: i + 1 })
      .where(eq(goals.id, goalIds[i]));
  }

  revalidatePath("/objetivos");
}
