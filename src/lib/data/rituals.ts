import "server-only";

import { db } from "@/db";
import {
  votes,
  identityDeclarations,
  goals,
  principles,
  journalEntries,
  leaks,
  rituals,
} from "@/db/schema";
import { eq, and, desc, gte, count } from "drizzle-orm";
import type { WeeklyPeriodData, MonthlyPeriodData, Ritual } from "@/types";

export async function getWeeklyPeriodData(
  userId: string
): Promise<WeeklyPeriodData> {
  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = weekAgo.toLocaleDateString("en-CA");

  // Votes per declaration (last 7 days)
  const activeDeclarations = await db
    .select({ id: identityDeclarations.id, text: identityDeclarations.text })
    .from(identityDeclarations)
    .where(
      and(
        eq(identityDeclarations.userId, userId),
        eq(identityDeclarations.isActive, true)
      )
    );

  const votesPerDeclaration = await Promise.all(
    activeDeclarations.map(async (decl) => {
      const [result] = await db
        .select({ count: count() })
        .from(votes)
        .where(
          and(
            eq(votes.declarationId, decl.id),
            eq(votes.voted, true),
            gte(votes.date, weekAgoStr)
          )
        );
      return {
        text: decl.text,
        votedDays: result.count,
        totalDays: 7,
      };
    })
  );

  // Goal metric deltas (active goals)
  const activeGoals = await db
    .select()
    .from(goals)
    .where(
      and(
        eq(goals.userId, userId),
        eq(goals.isActive, true),
        eq(goals.position, 0)
      )
    );

  const goalMetricDeltas = activeGoals.map((g) => {
    if (g.type === "linear") {
      return {
        name: g.destination ?? "Objetivo linear",
        type: "linear" as const,
        delta: `${g.currentMetric ?? "?"} → ${g.targetMetric ?? "?"}`,
      };
    }
    return {
      name: g.field ?? "Objetivo exponencial",
      type: "exponential" as const,
      delta: `${g.seedsLaunched} semillas lanzadas`,
    };
  });

  // Total seeds launched across all active exponential goals
  const seedsLaunched = activeGoals
    .filter((g) => g.type === "exponential")
    .reduce((sum, g) => sum + g.seedsLaunched, 0);

  // Active leaks
  const activeLeaksList = await db
    .select({ description: leaks.description })
    .from(leaks)
    .where(and(eq(leaks.userId, userId), eq(leaks.isActive, true)));

  // Entries count last 7 days
  const [entriesResult] = await db
    .select({ count: count() })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.userId, userId),
        gte(journalEntries.createdAt, weekAgo)
      )
    );

  return {
    votesPerDeclaration,
    goalMetricDeltas,
    seedsLaunched,
    activeLeaks: activeLeaksList.map((l) => l.description),
    entriesCount: entriesResult.count,
  };
}

export async function getMonthlyPeriodData(
  userId: string
): Promise<MonthlyPeriodData> {
  const today = new Date();
  const monthAgo = new Date(today);
  monthAgo.setDate(monthAgo.getDate() - 30);
  // Vote consistency: % of days where all declarations were voted
  const activeDeclarations = await db
    .select({ id: identityDeclarations.id })
    .from(identityDeclarations)
    .where(
      and(
        eq(identityDeclarations.userId, userId),
        eq(identityDeclarations.isActive, true)
      )
    );

  let voteConsistencyPercent = 0;
  if (activeDeclarations.length > 0) {
    let daysVoted = 0;
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toLocaleDateString("en-CA");

      const dayVotes = await db
        .select()
        .from(votes)
        .where(
          and(
            eq(votes.userId, userId),
            eq(votes.date, dateStr),
            eq(votes.voted, true)
          )
        );

      const allVoted = activeDeclarations.every((decl) =>
        dayVotes.some((v) => v.declarationId === decl.id)
      );
      if (allVoted) daysVoted++;
    }
    voteConsistencyPercent = Math.round((daysVoted / 30) * 100);
  }

  // Goal milestones (completed goals in period)
  const completedGoals = await db
    .select({ destination: goals.destination, field: goals.field, type: goals.type })
    .from(goals)
    .where(
      and(
        eq(goals.userId, userId),
        gte(goals.completedAt, monthAgo)
      )
    );

  const goalMilestones = completedGoals.map((g) =>
    g.type === "linear"
      ? `Completó: ${g.destination ?? "Objetivo"}`
      : `Completó: ${g.field ?? "Objetivo exponencial"}`
  );

  // Principles count in period
  const [principlesResult] = await db
    .select({ count: count() })
    .from(principles)
    .where(
      and(
        eq(principles.userId, userId),
        gte(principles.learnedAt, monthAgo)
      )
    );

  // Entries count in period
  const [entriesResult] = await db
    .select({ count: count() })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.userId, userId),
        gte(journalEntries.createdAt, monthAgo)
      )
    );

  // Leaks overview
  const allLeaks = await db
    .select({
      description: leaks.description,
      isActive: leaks.isActive,
    })
    .from(leaks)
    .where(eq(leaks.userId, userId));

  return {
    voteConsistencyPercent,
    goalMilestones,
    principlesCount: principlesResult.count,
    entriesCount: entriesResult.count,
    leaksOverview: allLeaks,
  };
}

export async function getLastRitualByType(
  userId: string,
  type: "weekly" | "monthly"
): Promise<Ritual | null> {
  const result = await db
    .select()
    .from(rituals)
    .where(
      and(
        eq(rituals.userId, userId),
        eq(rituals.type, type),
        eq(rituals.completed, true)
      )
    )
    .orderBy(desc(rituals.date))
    .limit(1);

  return result[0] ?? null;
}
