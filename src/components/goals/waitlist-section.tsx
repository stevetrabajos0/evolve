"use client";

import { Target, Sprout, ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reorderWaitlist } from "@/lib/actions/goals";
import type { Goal } from "@/types";

interface WaitlistSectionProps {
  goals: Goal[];
}

export function WaitlistSection({ goals }: WaitlistSectionProps) {
  if (goals.length === 0) return null;

  async function moveUp(index: number) {
    if (index === 0) return;
    const ids = goals.map((g) => g.id);
    [ids[index - 1], ids[index]] = [ids[index], ids[index - 1]];
    await reorderWaitlist(ids);
  }

  async function moveDown(index: number) {
    if (index === goals.length - 1) return;
    const ids = goals.map((g) => g.id);
    [ids[index], ids[index + 1]] = [ids[index + 1], ids[index]];
    await reorderWaitlist(ids);
  }

  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-muted-foreground">
        Cola de espera
      </h3>
      <div className="space-y-2">
        {goals.map((goal, i) => (
          <div
            key={goal.id}
            className="flex items-center gap-3 rounded-lg border p-3"
          >
            <span className="text-xs text-muted-foreground">{i + 1}</span>
            {goal.type === "linear" ? (
              <Target className="h-4 w-4 shrink-0 text-blue-500" />
            ) : (
              <Sprout className="h-4 w-4 shrink-0 text-green-500" />
            )}
            <span className="min-w-0 flex-1 truncate text-sm">
              {goal.type === "linear" ? goal.destination : goal.field}
            </span>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={i === 0}
                onClick={() => moveUp(i)}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={i === goals.length - 1}
                onClick={() => moveDown(i)}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
