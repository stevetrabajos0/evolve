import "server-only";

import { db } from "@/db";
import {
  users,
  identityDeclarations,
  votes,
  goals,
  principles,
  connections,
  leaks,
  rituals,
  journalEntries,
} from "@/db/schema";
import { eq, and, desc, gt, count, sql } from "drizzle-orm";
import type {
  User,
  DeclarationWithVote,
  Goal,
  Principle,
  Leak,
  UserContext,
  SelfPortraitData,
} from "@/types";

export async function getUserProfile(userId: string): Promise<User | null> {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return result[0] ?? null;
}

export async function getActiveDeclarationsWithVotes(
  userId: string,
  date: string
): Promise<DeclarationWithVote[]> {
  const activeDeclarations = await db
    .select()
    .from(identityDeclarations)
    .where(
      and(
        eq(identityDeclarations.userId, userId),
        eq(identityDeclarations.isActive, true)
      )
    )
    .orderBy(identityDeclarations.createdAt);

  const declarationsWithVotes: DeclarationWithVote[] = await Promise.all(
    activeDeclarations.map(async (declaration) => {
      // Get today's vote
      const todayVoteResult = await db
        .select()
        .from(votes)
        .where(
          and(
            eq(votes.declarationId, declaration.id),
            eq(votes.date, date)
          )
        )
        .limit(1);

      // Calculate streak: consecutive days backwards where voted=true
      const streak = await calculateStreak(declaration.id);

      return {
        ...declaration,
        todayVote: todayVoteResult[0] ?? null,
        streak,
      };
    })
  );

  return declarationsWithVotes;
}

async function calculateStreak(declarationId: string): Promise<number> {
  // Get votes ordered by date descending
  const recentVotes = await db
    .select({ date: votes.date, voted: votes.voted })
    .from(votes)
    .where(eq(votes.declarationId, declarationId))
    .orderBy(desc(votes.date))
    .limit(90);

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < recentVotes.length; i++) {
    const vote = recentVotes[i];
    if (!vote.voted) break;

    // Check if the date is consecutive
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    const expectedDateStr = expectedDate.toLocaleDateString("en-CA");

    if (vote.date !== expectedDateStr) break;
    streak++;
  }

  return streak;
}

export async function getActiveGoals(userId: string): Promise<Goal[]> {
  return db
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
}

export async function getRecentPrinciples(
  userId: string,
  limit = 5
): Promise<(Principle & { connectionCount: number })[]> {
  const recentPrinciples = await db
    .select()
    .from(principles)
    .where(eq(principles.userId, userId))
    .orderBy(desc(principles.learnedAt))
    .limit(limit);

  return Promise.all(
    recentPrinciples.map(async (principle) => {
      const [result] = await db
        .select({ count: count() })
        .from(connections)
        .where(
          sql`(${connections.sourceType} = 'principle' AND ${connections.sourceId} = ${principle.id})
          OR (${connections.targetType} = 'principle' AND ${connections.targetId} = ${principle.id})`
        );
      return { ...principle, connectionCount: result.count };
    })
  );
}

export async function getActiveLeaks(userId: string): Promise<Leak[]> {
  return db
    .select()
    .from(leaks)
    .where(and(eq(leaks.userId, userId), eq(leaks.isActive, true)))
    .orderBy(leaks.createdAt);
}

export async function getUserContext(userId: string): Promise<UserContext> {
  // Vote streak: consecutive days backwards where ALL active declarations were voted
  const activeDecls = await db
    .select({ id: identityDeclarations.id })
    .from(identityDeclarations)
    .where(
      and(
        eq(identityDeclarations.userId, userId),
        eq(identityDeclarations.isActive, true)
      )
    );

  let voteStreak = 0;
  if (activeDecls.length > 0) {
    const today = new Date();
    for (let dayOffset = 0; dayOffset < 90; dayOffset++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - dayOffset);
      const dateStr = checkDate.toLocaleDateString("en-CA");

      const votesForDay = await db
        .select()
        .from(votes)
        .where(
          and(
            eq(votes.userId, userId),
            eq(votes.date, dateStr),
            eq(votes.voted, true)
          )
        );

      const allVoted = activeDecls.every((decl) =>
        votesForDay.some((v) => v.declarationId === decl.id)
      );

      if (!allVoted) break;
      voteStreak++;
    }
  }

  // Last ritual (overall + per type)
  const lastRitual = await db
    .select({ date: rituals.date })
    .from(rituals)
    .where(and(eq(rituals.userId, userId), eq(rituals.completed, true)))
    .orderBy(desc(rituals.date))
    .limit(1);

  const lastWeeklyRitual = await db
    .select({ date: rituals.date })
    .from(rituals)
    .where(
      and(
        eq(rituals.userId, userId),
        eq(rituals.type, "weekly"),
        eq(rituals.completed, true)
      )
    )
    .orderBy(desc(rituals.date))
    .limit(1);

  const lastMonthlyRitual = await db
    .select({ date: rituals.date })
    .from(rituals)
    .where(
      and(
        eq(rituals.userId, userId),
        eq(rituals.type, "monthly"),
        eq(rituals.completed, true)
      )
    )
    .orderBy(desc(rituals.date))
    .limit(1);

  // Total principles
  const [principleCount] = await db
    .select({ count: count() })
    .from(principles)
    .where(eq(principles.userId, userId));

  // Total journal entries
  const [entryCount] = await db
    .select({ count: count() })
    .from(journalEntries)
    .where(eq(journalEntries.userId, userId));

  return {
    voteStreak,
    lastRitualDate: lastRitual[0]?.date ?? null,
    lastWeeklyRitualDate: lastWeeklyRitual[0]?.date ?? null,
    lastMonthlyRitualDate: lastMonthlyRitual[0]?.date ?? null,
    totalPrinciples: principleCount.count,
    totalEntries: entryCount.count,
  };
}

export async function getSelfPortraitData(
  userId: string,
  todayDate: string
): Promise<SelfPortraitData | null> {
  const user = await getUserProfile(userId);
  if (!user) return null;

  const [declarations, activeGoals, recentPrinciples, activeLeaks, context, waitlistGoals] =
    await Promise.all([
      getActiveDeclarationsWithVotes(userId, todayDate),
      getActiveGoals(userId),
      getRecentPrinciples(userId),
      getActiveLeaks(userId),
      getUserContext(userId),
      db
        .select({ count: count() })
        .from(goals)
        .where(
          and(
            eq(goals.userId, userId),
            eq(goals.isActive, true),
            gt(goals.position, 0)
          )
        ),
    ]);

  const nuclearDeclaration =
    declarations.find((d) => d.type === "nuclear") ?? null;

  return {
    user,
    declarations,
    nuclearDeclaration,
    goals: activeGoals,
    hasWaitlist: waitlistGoals[0].count > 0,
    recentPrinciples,
    leaks: activeLeaks,
    context,
  };
}
