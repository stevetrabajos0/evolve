import "server-only";

import { db } from "@/db";
import {
  principles,
  connections,
  goals,
  identityDeclarations,
  journalEntries,
} from "@/db/schema";
import {
  eq,
  and,
  desc,
  count,
  sql,
  ilike,
  type SQL,
} from "drizzle-orm";
import type {
  PrincipleFilters,
  PrincipleWithConnections,
  ConnectionWithDetails,
  ConnectableEntities,
} from "@/types";

export async function getPrinciples(
  userId: string,
  filters: PrincipleFilters,
  limit = 20,
  offset = 0
): Promise<(typeof principles.$inferSelect & { connectionCount: number })[]> {
  const conditions: SQL[] = [eq(principles.userId, userId)];

  if (filters.search) {
    conditions.push(
      sql`(${ilike(principles.title, `%${filters.search}%`)} OR ${ilike(principles.content, `%${filters.search}%`)})`
    );
  }
  if (filters.discipline) {
    conditions.push(eq(principles.discipline, filters.discipline));
  }
  if (filters.mode) {
    conditions.push(eq(principles.mode, filters.mode));
  }

  const results = await db
    .select()
    .from(principles)
    .where(and(...conditions))
    .orderBy(desc(principles.learnedAt))
    .limit(limit)
    .offset(offset);

  const withCounts = await Promise.all(
    results.map(async (principle) => {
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

  if (filters.hasConnections) {
    return withCounts.filter((p) => p.connectionCount > 0);
  }

  return withCounts;
}

export async function getPrincipleCount(
  userId: string,
  filters: PrincipleFilters
): Promise<number> {
  const conditions: SQL[] = [eq(principles.userId, userId)];

  if (filters.search) {
    conditions.push(
      sql`(${ilike(principles.title, `%${filters.search}%`)} OR ${ilike(principles.content, `%${filters.search}%`)})`
    );
  }
  if (filters.discipline) {
    conditions.push(eq(principles.discipline, filters.discipline));
  }
  if (filters.mode) {
    conditions.push(eq(principles.mode, filters.mode));
  }

  const [result] = await db
    .select({ count: count() })
    .from(principles)
    .where(and(...conditions));

  return result.count;
}

export async function getPrinciple(
  userId: string,
  principleId: string
): Promise<PrincipleWithConnections | null> {
  const [principle] = await db
    .select()
    .from(principles)
    .where(
      and(eq(principles.id, principleId), eq(principles.userId, userId))
    )
    .limit(1);

  if (!principle) return null;

  const principleConnections = await getConnectionsForEntity(
    userId,
    "principle",
    principleId
  );

  return { ...principle, connections: principleConnections };
}

export async function getUserDisciplines(userId: string): Promise<string[]> {
  const results = await db
    .selectDistinct({ discipline: principles.discipline })
    .from(principles)
    .where(eq(principles.userId, userId))
    .orderBy(principles.discipline);

  return results.map((r) => r.discipline);
}

export async function getConnectionsForEntity(
  userId: string,
  entityType: string,
  entityId: string
): Promise<ConnectionWithDetails[]> {
  const entityConnections = await db
    .select()
    .from(connections)
    .where(
      and(
        eq(connections.userId, userId),
        sql`(
          (${connections.sourceType} = ${entityType} AND ${connections.sourceId} = ${entityId})
          OR (${connections.targetType} = ${entityType} AND ${connections.targetId} = ${entityId})
        )`
      )
    )
    .orderBy(desc(connections.createdAt));

  return Promise.all(
    entityConnections.map(async (conn) => {
      const sourceName = await resolveEntityName(conn.sourceType, conn.sourceId);
      const targetName = await resolveEntityName(conn.targetType, conn.targetId);
      return { ...conn, sourceName, targetName };
    })
  );
}

async function resolveEntityName(
  entityType: string,
  entityId: string
): Promise<string> {
  switch (entityType) {
    case "principle": {
      const [p] = await db
        .select({ title: principles.title })
        .from(principles)
        .where(eq(principles.id, entityId))
        .limit(1);
      return p?.title ?? "Principio eliminado";
    }
    case "goal": {
      const [g] = await db
        .select({ destination: goals.destination, field: goals.field })
        .from(goals)
        .where(eq(goals.id, entityId))
        .limit(1);
      return g?.destination ?? g?.field ?? "Objetivo eliminado";
    }
    case "declaration": {
      const [d] = await db
        .select({ text: identityDeclarations.text })
        .from(identityDeclarations)
        .where(eq(identityDeclarations.id, entityId))
        .limit(1);
      return d?.text ?? "Declaración eliminada";
    }
    case "entry": {
      const [e] = await db
        .select({ content: journalEntries.content })
        .from(journalEntries)
        .where(eq(journalEntries.id, entityId))
        .limit(1);
      const text = e?.content ?? "Entrada eliminada";
      return text.length > 60 ? text.slice(0, 60) + "..." : text;
    }
    default:
      return "Entidad desconocida";
  }
}

export async function getConnectableEntities(
  userId: string
): Promise<ConnectableEntities> {
  const [userPrinciples, userGoals, userDeclarations, userEntries] =
    await Promise.all([
      db
        .select({ id: principles.id, title: principles.title })
        .from(principles)
        .where(eq(principles.userId, userId))
        .orderBy(desc(principles.learnedAt))
        .limit(50),
      db
        .select({
          id: goals.id,
          destination: goals.destination,
          field: goals.field,
        })
        .from(goals)
        .where(and(eq(goals.userId, userId), eq(goals.isActive, true)))
        .orderBy(goals.createdAt),
      db
        .select({ id: identityDeclarations.id, text: identityDeclarations.text })
        .from(identityDeclarations)
        .where(
          and(
            eq(identityDeclarations.userId, userId),
            eq(identityDeclarations.isActive, true)
          )
        )
        .orderBy(identityDeclarations.createdAt),
      db
        .select({ id: journalEntries.id, content: journalEntries.content })
        .from(journalEntries)
        .where(eq(journalEntries.userId, userId))
        .orderBy(desc(journalEntries.createdAt))
        .limit(20),
    ]);

  return {
    principles: userPrinciples.map((p) => ({
      id: p.id,
      type: "principle" as const,
      name: p.title,
    })),
    goals: userGoals.map((g) => ({
      id: g.id,
      type: "goal" as const,
      name: g.destination ?? g.field ?? "Objetivo",
    })),
    declarations: userDeclarations.map((d) => ({
      id: d.id,
      type: "declaration" as const,
      name: d.text,
    })),
    entries: userEntries.map((e) => ({
      id: e.id,
      type: "entry" as const,
      name: e.content.length > 60 ? e.content.slice(0, 60) + "..." : e.content,
    })),
  };
}
