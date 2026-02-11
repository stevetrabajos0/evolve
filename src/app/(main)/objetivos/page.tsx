import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/db";
import { identityDeclarations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllGoalsForPage } from "@/lib/data/goals";
import { getLastRitualByType, getWeeklyPeriodData, getMonthlyPeriodData } from "@/lib/data/rituals";
import { ObjetivosView } from "@/components/goals/objetivos-view";

export default function ObjetivosPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-2xl font-bold tracking-tight">Objetivos</h2>
      <p className="mt-2 text-muted-foreground">
        Lo que construyes — objetivos anclados a quién declaras ser.
      </p>
      <Separator className="my-6" />
      <Suspense fallback={<ObjetivosSkeleton />}>
        <ObjetivosContent />
      </Suspense>
    </div>
  );
}

async function ObjetivosContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [goalsData, declarations, lastWeekly, lastMonthly, weeklyData, monthlyData] =
    await Promise.all([
      getAllGoalsForPage(user.id),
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
      getLastRitualByType(user.id, "weekly"),
      getLastRitualByType(user.id, "monthly"),
      getWeeklyPeriodData(user.id),
      getMonthlyPeriodData(user.id),
    ]);

  return (
    <ObjetivosView
      activeGoals={goalsData.active}
      waitlistGoals={goalsData.waitlist}
      declarations={declarations}
      lastWeeklyDate={lastWeekly?.date ?? null}
      lastMonthlyDate={lastMonthly?.date ?? null}
      weeklyPeriodData={weeklyData}
      monthlyPeriodData={monthlyData}
    />
  );
}

function ObjetivosSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-20" />
      </div>
      <Skeleton className="h-32 w-full rounded-lg" />
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  );
}
