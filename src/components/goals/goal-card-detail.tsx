"use client";

import { useState } from "react";
import {
  Target,
  Sprout,
  Plus,
  Check,
  X,
  Pencil,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  updateGoalMetric,
  incrementSeedsLaunched,
} from "@/lib/actions/goals";
import type { Goal } from "@/types";

interface GoalCardDetailProps {
  goal: Goal;
  declarationText?: string | null;
  onComplete: () => void;
  onAbandon: () => void;
}

export function GoalCardDetail({
  goal,
  declarationText,
  onComplete,
  onAbandon,
}: GoalCardDetailProps) {
  if (goal.type === "linear") {
    return (
      <LinearGoalCardDetail
        goal={goal}
        declarationText={declarationText}
        onComplete={onComplete}
        onAbandon={onAbandon}
      />
    );
  }

  return (
    <ExponentialGoalCardDetail
      goal={goal}
      declarationText={declarationText}
      onComplete={onComplete}
      onAbandon={onAbandon}
    />
  );
}

function GoalActions({
  onComplete,
  onAbandon,
}: {
  onComplete: () => void;
  onAbandon: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onComplete}>
          <Check className="mr-2 h-4 w-4" />
          Completar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onAbandon} className="text-destructive">
          <X className="mr-2 h-4 w-4" />
          Abandonar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LinearGoalCardDetail({
  goal,
  declarationText,
  onComplete,
  onAbandon,
}: GoalCardDetailProps) {
  const [editing, setEditing] = useState(false);
  const [metric, setMetric] = useState(goal.currentMetric ?? "");
  const [saving, setSaving] = useState(false);
  const hasMetrics = goal.currentMetric && goal.targetMetric;

  async function saveMetric() {
    setSaving(true);
    try {
      await updateGoalMetric(goal.id, metric);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Target className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" />
          <div>
            <p className="font-medium">{goal.destination}</p>
            {goal.targetDate && (
              <p className="mt-0.5 text-sm text-muted-foreground">
                Meta: {goal.targetDate}
              </p>
            )}
          </div>
        </div>
        <GoalActions onComplete={onComplete} onAbandon={onAbandon} />
      </div>

      {goal.mainLever && (
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-medium">Palanca:</span> {goal.mainLever}
        </p>
      )}

      {hasMetrics && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            {editing ? (
              <div className="flex items-center gap-2">
                <Input
                  className="h-7 w-24 text-xs"
                  value={metric}
                  onChange={(e) => setMetric(e.target.value)}
                  autoFocus
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={saveMetric}
                  disabled={saving}
                >
                  <Check className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => {
                    setEditing(false);
                    setMetric(goal.currentMetric ?? "");
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <button
                className="flex items-center gap-1 hover:text-foreground"
                onClick={() => setEditing(true)}
              >
                <span>{goal.currentMetric}</span>
                <Pencil className="h-3 w-3" />
              </button>
            )}
            <span>{goal.targetMetric}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{
                width: `${getProgressPercent(goal.currentMetric, goal.targetMetric)}%`,
              }}
            />
          </div>
        </div>
      )}

      {declarationText && (
        <div className="mt-3">
          <Badge variant="secondary" className="text-xs">
            {declarationText}
          </Badge>
        </div>
      )}
    </div>
  );
}

function ExponentialGoalCardDetail({
  goal,
  declarationText,
  onComplete,
  onAbandon,
}: GoalCardDetailProps) {
  const [incrementing, setIncrementing] = useState(false);

  async function handleIncrement() {
    setIncrementing(true);
    try {
      await incrementSeedsLaunched(goal.id);
    } finally {
      setIncrementing(false);
    }
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Sprout className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
          <div>
            <p className="font-medium">{goal.field}</p>
            {goal.seedDescription && (
              <p className="mt-0.5 text-sm text-muted-foreground">
                {goal.seedDescription}
              </p>
            )}
          </div>
        </div>
        <GoalActions onComplete={onComplete} onAbandon={onAbandon} />
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold">{goal.seedsLaunched}</span>
          {goal.volumeTarget && (
            <span className="text-sm text-muted-foreground">
              / {goal.volumeTarget}
            </span>
          )}
          <span className="text-sm text-muted-foreground">semillas</span>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={handleIncrement}
          disabled={incrementing}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {goal.volumeTarget && (
        <div className="mt-2 h-2 rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{
              width: `${Math.min(Math.round((goal.seedsLaunched / goal.volumeTarget) * 100), 100)}%`,
            }}
          />
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {goal.commitmentPeriod && <span>{goal.commitmentPeriod}</span>}
        {goal.signalToObserve && (
          <span>
            <span className="font-medium">Señal:</span> {goal.signalToObserve}
          </span>
        )}
      </div>

      {declarationText && (
        <div className="mt-3">
          <Badge variant="secondary" className="text-xs">
            {declarationText}
          </Badge>
        </div>
      )}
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
