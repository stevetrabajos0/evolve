"use client";

import { useState } from "react";
import { Plus, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoalCardDetail } from "./goal-card-detail";
import { CreateGoalForm } from "./create-goal-form";
import { WaitlistSection } from "./waitlist-section";
import { CompleteGoalDialog } from "./complete-goal-dialog";
import { AbandonGoalDialog } from "./abandon-goal-dialog";
import { RitualTrigger } from "@/components/rituals/ritual-trigger";
import { RitualChat } from "@/components/rituals/ritual-chat";
import type { Goal, WeeklyPeriodData, MonthlyPeriodData } from "@/types";

interface ObjetivosViewProps {
  activeGoals: Goal[];
  waitlistGoals: Goal[];
  declarations: { id: string; text: string }[];
  lastWeeklyDate: string | null;
  lastMonthlyDate: string | null;
  weeklyPeriodData: WeeklyPeriodData;
  monthlyPeriodData: MonthlyPeriodData;
}

export function ObjetivosView({
  activeGoals,
  waitlistGoals,
  declarations,
  lastWeeklyDate,
  lastMonthlyDate,
  weeklyPeriodData,
  monthlyPeriodData,
}: ObjetivosViewProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [completeGoal, setCompleteGoal] = useState<Goal | null>(null);
  const [abandonGoal, setAbandonGoal] = useState<Goal | null>(null);
  const [activeRitual, setActiveRitual] = useState<"weekly" | "monthly" | null>(
    null
  );

  const declarationMap = new Map(declarations.map((d) => [d.id, d.text]));
  const hasGoals = activeGoals.length > 0 || waitlistGoals.length > 0;

  function hasWaitlistOfType(type: "linear" | "exponential") {
    return waitlistGoals.some((g) => g.type === type);
  }

  const ritualSection = activeRitual ? (
    <RitualChat
      ritualType={activeRitual}
      periodData={
        activeRitual === "weekly" ? weeklyPeriodData : monthlyPeriodData
      }
      onComplete={() => setActiveRitual(null)}
      onClose={() => setActiveRitual(null)}
    />
  ) : (
    <RitualTrigger
      lastWeeklyDate={lastWeeklyDate}
      lastMonthlyDate={lastMonthlyDate}
      onStartWeekly={() => setActiveRitual("weekly")}
      onStartMonthly={() => setActiveRitual("monthly")}
    />
  );

  if (!hasGoals) {
    return (
      <div className="space-y-6">
        {ritualSection}

        <div className="rounded-lg border border-dashed p-8 text-center">
          <Target className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">Aún no tienes objetivos</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Crea tu primer objetivo anclado a quién declaras ser.
          </p>
          <Button className="mt-4" onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Crear objetivo
          </Button>
        </div>

        <CreateGoalForm
          open={createOpen}
          onOpenChange={setCreateOpen}
          declarations={declarations}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {ritualSection}

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-medium text-muted-foreground">
            Objetivos activos
          </h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="mr-1 h-4 w-4" />
            Crear
          </Button>
        </div>
        <div className="space-y-3">
          {activeGoals.map((goal) => (
            <GoalCardDetail
              key={goal.id}
              goal={goal}
              declarationText={
                goal.declarationId
                  ? declarationMap.get(goal.declarationId)
                  : null
              }
              onComplete={() => setCompleteGoal(goal)}
              onAbandon={() => setAbandonGoal(goal)}
            />
          ))}
        </div>
      </div>

      <WaitlistSection goals={waitlistGoals} />

      <CreateGoalForm
        open={createOpen}
        onOpenChange={setCreateOpen}
        declarations={declarations}
      />

      {completeGoal && (
        <CompleteGoalDialog
          goal={completeGoal}
          open={!!completeGoal}
          onOpenChange={(open) => !open && setCompleteGoal(null)}
          hasWaitlistOfType={hasWaitlistOfType(completeGoal.type)}
        />
      )}

      {abandonGoal && (
        <AbandonGoalDialog
          goal={abandonGoal}
          open={!!abandonGoal}
          onOpenChange={(open) => !open && setAbandonGoal(null)}
          hasWaitlistOfType={hasWaitlistOfType(abandonGoal.type)}
        />
      )}
    </div>
  );
}
