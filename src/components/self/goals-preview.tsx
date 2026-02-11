import Link from "next/link";
import { Target, Sprout } from "lucide-react";
import { EmptyState } from "./empty-state";
import type { Goal } from "@/types";

interface GoalsPreviewProps {
  goals: Goal[];
  hasWaitlist: boolean;
}

export function GoalsPreview({ goals, hasWaitlist }: GoalsPreviewProps) {
  if (goals.length === 0) {
    return (
      <div>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          Objetivos activos
        </h3>
        <EmptyState
          icon={<Target className="h-8 w-8" />}
          message="Saber quien eres es el primer paso. El siguiente es decidir hacia donde vas."
        />
        <div className="mt-2 text-center">
          <Link
            href="/objetivos"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Ir a Objetivos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-muted-foreground">
        Objetivos activos
      </h3>
      <div className="space-y-3">
        {goals.map((goal) => (
          <Link key={goal.id} href="/objetivos" className="block">
            {goal.type === "linear" ? (
              <LinearGoalCard goal={goal} />
            ) : (
              <ExponentialGoalCard goal={goal} />
            )}
          </Link>
        ))}
      </div>
      {hasWaitlist && (
        <div className="mt-2 text-center">
          <Link
            href="/objetivos"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Ver todo (hay objetivos en cola)
          </Link>
        </div>
      )}
    </div>
  );
}

function LinearGoalCard({ goal }: { goal: Goal }) {
  const hasMetrics = goal.currentMetric && goal.targetMetric;

  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-start gap-2">
        <Target className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{goal.destination}</p>
          {goal.targetDate && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Meta: {goal.targetDate}
            </p>
          )}
          {hasMetrics && (
            <div className="mt-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{goal.currentMetric}</span>
                <span>{goal.targetMetric}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all"
                  style={{ width: `${getProgressPercent(goal.currentMetric, goal.targetMetric)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ExponentialGoalCard({ goal }: { goal: Goal }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-start gap-2">
        <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{goal.field}</p>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            <span>{goal.seedsLaunched} semillas</span>
            {goal.commitmentPeriod && <span>{goal.commitmentPeriod}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function getProgressPercent(
  current: string | null,
  target: string | null
): number {
  if (!current || !target) return 0;
  const currentNum = parseFloat(current.replace(/[^\d.]/g, ""));
  const targetNum = parseFloat(target.replace(/[^\d.]/g, ""));
  if (isNaN(currentNum) || isNaN(targetNum) || targetNum === 0) return 0;
  return Math.min(Math.round((currentNum / targetNum) * 100), 100);
}
