import "server-only";

import {
  getUserProfile,
  getActiveDeclarationsWithVotes,
  getActiveGoals,
  getRecentPrinciples,
  getActiveLeaks,
  getUserContext,
} from "@/lib/data/self";
import { db } from "@/db";
import { journalEntries } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { stripHtml } from "@/lib/utils";

export function estimateTokens(text: string): number {
  // Rough estimate: ~4 chars per token for Spanish text
  return Math.ceil(text.length / 4);
}

export async function assembleSelfContext(userId: string): Promise<string> {
  const todayDate = new Date().toLocaleDateString("en-CA");

  const [user, declarations, activeGoals, recentPrinciples, activeLeaks, context] =
    await Promise.all([
      getUserProfile(userId),
      getActiveDeclarationsWithVotes(userId, todayDate),
      getActiveGoals(userId),
      getRecentPrinciples(userId, 5),
      getActiveLeaks(userId),
      getUserContext(userId),
    ]);

  if (!user) return "";

  // Recent journal entries (last 3, truncated)
  const recentEntries = await db
    .select({
      content: journalEntries.content,
      type: journalEntries.type,
      createdAt: journalEntries.createdAt,
    })
    .from(journalEntries)
    .where(eq(journalEntries.userId, userId))
    .orderBy(desc(journalEntries.createdAt))
    .limit(3);

  const sections: string[] = [];

  // Identity
  const nuclear = declarations.find((d) => d.type === "nuclear");
  const character = declarations.filter((d) => d.type === "character");
  const behavior = declarations.filter((d) => d.type === "behavior");

  if (nuclear || character.length > 0 || behavior.length > 0) {
    const identityLines: string[] = ["## Identidad"];
    if (nuclear) {
      const voted = nuclear.todayVote?.voted ? "✅ votada hoy" : "❌ no votada hoy";
      identityLines.push(`Nuclear: "${nuclear.text}" (racha: ${nuclear.streak} días, ${voted})`);
    }
    if (character.length > 0) {
      identityLines.push("Carácter:");
      character.forEach((d) => {
        const voted = d.todayVote?.voted ? "✅" : "❌";
        identityLines.push(`- "${d.text}" ${voted} (racha: ${d.streak})`);
      });
    }
    if (behavior.length > 0) {
      identityLines.push("Comportamiento:");
      behavior.forEach((d) => {
        const voted = d.todayVote?.voted ? "✅" : "❌";
        identityLines.push(`- "${d.text}" ${voted} (racha: ${d.streak})`);
      });
    }
    sections.push(identityLines.join("\n"));
  }

  // Goals
  if (activeGoals.length > 0) {
    const goalLines: string[] = ["## Objetivos activos"];
    activeGoals.forEach((g) => {
      if (g.type === "linear") {
        const progress = g.currentMetric && g.targetMetric
          ? ` | progreso: ${g.currentMetric} → ${g.targetMetric}`
          : "";
        const lever = g.mainLever ? ` | palanca: ${g.mainLever}` : "";
        goalLines.push(`- Linear: ${g.destination} (meta: ${g.targetDate ?? "sin fecha"}${progress}${lever})`);
      } else {
        const commitment = g.commitmentPeriod ? ` | compromiso: ${g.commitmentPeriod}` : "";
        const signal = g.signalToObserve ? ` | señal: ${g.signalToObserve}` : "";
        goalLines.push(`- Exponencial: ${g.field} (${g.seedsLaunched} semillas${commitment}${signal})`);
      }
    });
    sections.push(goalLines.join("\n"));
  }

  // Principles
  if (recentPrinciples.length > 0) {
    const principleLines: string[] = ["## Principios recientes"];
    recentPrinciples.forEach((p) => {
      principleLines.push(`- "${p.title}" (${p.discipline}) — ${p.connectionCount} conexiones`);
    });
    sections.push(principleLines.join("\n"));
  }

  // Leaks
  if (activeLeaks.length > 0) {
    const leakLines: string[] = ["## Fugas activas"];
    activeLeaks.forEach((l) => {
      leakLines.push(`- ${l.description}${l.friction ? ` (fricción: ${l.friction})` : ""}`);
    });
    sections.push(leakLines.join("\n"));
  }

  // Context summary
  const contextLines: string[] = ["## Contexto"];
  contextLines.push(`Racha de votos: ${context.voteStreak} días`);
  contextLines.push(`Última revisión semanal: ${context.lastWeeklyRitualDate ?? "ninguna"}`);
  contextLines.push(`Última revisión mensual: ${context.lastMonthlyRitualDate ?? "ninguna"}`);
  contextLines.push(`Principios totales: ${context.totalPrinciples}`);
  contextLines.push(`Entradas de journal: ${context.totalEntries}`);
  sections.push(contextLines.join("\n"));

  // Recent entries (truncated to ~200 chars each)
  if (recentEntries.length > 0) {
    const entryLines: string[] = ["## Escritura reciente"];
    recentEntries.forEach((e) => {
      const plainText = stripHtml(e.content);
      const truncated =
        plainText.length > 200 ? plainText.slice(0, 200) + "..." : plainText;
      const type = e.type ?? "libre";
      entryLines.push(`- [${type}] ${truncated}`);
    });
    sections.push(entryLines.join("\n"));
  }

  const assembled = `# self.md — ${user.name || user.email}\nFecha: ${todayDate}\n\n${sections.join("\n\n")}`;

  // Token budget check (~2000 tokens max)
  const tokens = estimateTokens(assembled);
  if (tokens > 2000) {
    // Truncate entries section if over budget
    const withoutEntries = sections.slice(0, -1);
    return `# self.md — ${user.name || user.email}\nFecha: ${todayDate}\n\n${withoutEntries.join("\n\n")}`;
  }

  return assembled;
}
