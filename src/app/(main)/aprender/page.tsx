import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/db";
import { goals, identityDeclarations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { LearningFlow } from "@/components/learn/learning-flow";
import { LearningSkeleton } from "@/components/learn/learning-skeleton";
import { getConnectableEntities } from "@/lib/data/principles";
import type { ConnectableEntity } from "@/types";

export default function AprenderPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Aprender</h2>
          <p className="mt-2 text-muted-foreground">
            Principios esenciales de múltiples disciplinas — conecta,
            reflexiona, integra.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/aprender/banco">Mi banco</Link>
        </Button>
      </div>
      <Separator className="my-6" />
      <Suspense fallback={<LearningSkeleton />}>
        <LearningFlowContent />
      </Suspense>
    </div>
  );
}

async function LearningFlowContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [activeGoals, activeDeclarations, connectableEntities] = await Promise.all([
    db
      .select({ id: goals.id, destination: goals.destination, field: goals.field })
      .from(goals)
      .where(and(eq(goals.userId, user.id), eq(goals.isActive, true)))
      .orderBy(goals.createdAt),
    db
      .select({ id: identityDeclarations.id, text: identityDeclarations.text })
      .from(identityDeclarations)
      .where(
        and(
          eq(identityDeclarations.userId, user.id),
          eq(identityDeclarations.isActive, true)
        )
      )
      .orderBy(identityDeclarations.createdAt),
    getConnectableEntities(user.id),
  ]);

  const directedEntities: ConnectableEntity[] = [
    ...activeGoals.map((g) => ({
      id: g.id,
      type: "goal" as const,
      name: g.destination ?? g.field ?? "Objetivo",
    })),
    ...activeDeclarations.map((d) => ({
      id: d.id,
      type: "declaration" as const,
      name: d.text,
    })),
  ];

  return (
    <LearningFlow
      directedEntities={directedEntities}
      connectableEntities={connectableEntities}
    />
  );
}
