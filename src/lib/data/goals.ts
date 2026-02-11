import "server-only";

import { db } from "@/db";
import { goals, identityDeclarations } from "@/db/schema";
import { eq, and, asc, gt } from "drizzle-orm";
import type { Goal, GoalWithDeclaration } from "@/types";

export async function getGoalById(
  userId: string,
  goalId: string
): Promise<Goal | null> {
  const result = await db
    .select()
    .from(goals)
    .where(and(eq(goals.id, goalId), eq(goals.userId, userId)))
    .limit(1);
  return result[0] ?? null;
}

export async function getAllGoalsForPage(
  userId: string
): Promise<{ active: Goal[]; waitlist: Goal[] }> {
  const active = await db
    .select()
    .from(goals)
    .where(
      and(
        eq(goals.userId, userId),
        eq(goals.isActive, true),
        eq(goals.position, 0)
      )
    )
    .orderBy(goals.createdAt);

  const waitlist = await db
    .select()
    .from(goals)
    .where(
      and(
        eq(goals.userId, userId),
        eq(goals.isActive, true),
        gt(goals.position, 0)
      )
    )
    .orderBy(asc(goals.position));

  return { active, waitlist };
}

export async function getGoalWithDeclaration(
  userId: string,
  goalId: string
): Promise<GoalWithDeclaration | null> {
  const result = await db
    .select({
      goal: goals,
      declarationText: identityDeclarations.text,
    })
    .from(goals)
    .leftJoin(
      identityDeclarations,
      eq(goals.declarationId, identityDeclarations.id)
    )
    .where(and(eq(goals.id, goalId), eq(goals.userId, userId)))
    .limit(1);

  if (!result[0]) return null;

  return {
    ...result[0].goal,
    declarationText: result[0].declarationText,
  };
}
