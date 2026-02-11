"use client";

import { CalendarCheck, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RitualTriggerProps {
  lastWeeklyDate: string | null;
  lastMonthlyDate: string | null;
  onStartWeekly: () => void;
  onStartMonthly: () => void;
}

function daysSince(dateStr: string | null): number | null {
  if (!dateStr) return null;
  const then = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - then.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function shouldShowWeekly(lastDate: string | null): boolean {
  if (!lastDate) return true;
  const days = daysSince(lastDate);
  return days !== null && days >= 5;
}

function shouldShowMonthly(lastDate: string | null): boolean {
  if (!lastDate) return true;
  const days = daysSince(lastDate);
  return days !== null && days >= 25;
}

export function RitualTrigger({
  lastWeeklyDate,
  lastMonthlyDate,
  onStartWeekly,
  onStartMonthly,
}: RitualTriggerProps) {
  const showWeekly = shouldShowWeekly(lastWeeklyDate);
  const showMonthly = shouldShowMonthly(lastMonthlyDate);

  if (!showWeekly && !showMonthly) return null;

  return (
    <div className="rounded-lg border border-dashed p-4">
      <p className="mb-3 text-xs font-medium text-muted-foreground">
        Revisiones disponibles
      </p>
      <div className="flex flex-wrap gap-2">
        {showWeekly && (
          <Button variant="outline" size="sm" onClick={onStartWeekly}>
            <CalendarCheck className="mr-1.5 h-4 w-4" />
            Revisión semanal
          </Button>
        )}
        {showMonthly && (
          <Button variant="outline" size="sm" onClick={onStartMonthly}>
            <CalendarDays className="mr-1.5 h-4 w-4" />
            Revisión mensual
          </Button>
        )}
      </div>
      {!lastWeeklyDate && !lastMonthlyDate && (
        <p className="mt-2 text-xs text-muted-foreground">
          Tu primera revisión — el Facilitador te guía con tus datos reales.
        </p>
      )}
    </div>
  );
}
