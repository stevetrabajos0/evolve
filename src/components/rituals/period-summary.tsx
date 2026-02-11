"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Vote, Target, Sprout, AlertTriangle, FileText } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { WeeklyPeriodData, MonthlyPeriodData } from "@/types";

interface PeriodSummaryProps {
  type: "weekly" | "monthly";
  data: WeeklyPeriodData | MonthlyPeriodData;
}

export function PeriodSummary({ type, data }: PeriodSummaryProps) {
  const [open, setOpen] = useState(true);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex w-full items-center justify-between rounded-lg border bg-muted/50 px-4 py-3 text-left text-sm font-medium hover:bg-muted/80">
        <span>
          {type === "weekly" ? "Resumen semanal" : "Resumen mensual"}
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 space-y-3 rounded-lg border p-4">
        {type === "weekly" ? (
          <WeeklySummary data={data as WeeklyPeriodData} />
        ) : (
          <MonthlySummary data={data as MonthlyPeriodData} />
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

function WeeklySummary({ data }: { data: WeeklyPeriodData }) {
  return (
    <>
      {data.votesPerDeclaration.length > 0 && (
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Vote className="h-3 w-3" />
            Votos (últimos 7 días)
          </div>
          <div className="space-y-1">
            {data.votesPerDeclaration.map((v, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="truncate pr-2">{v.text}</span>
                <span className="shrink-0 font-mono text-xs">
                  {v.votedDays}/{v.totalDays}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.goalMetricDeltas.length > 0 && (
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Target className="h-3 w-3" />
            Objetivos activos
          </div>
          <div className="space-y-1">
            {data.goalMetricDeltas.map((g, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="truncate pr-2">{g.name}</span>
                <span className="shrink-0 font-mono text-xs">{g.delta}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.seedsLaunched > 0 && (
        <div className="flex items-center gap-1.5 text-sm">
          <Sprout className="h-3 w-3 text-muted-foreground" />
          <span>{data.seedsLaunched} semillas lanzadas</span>
        </div>
      )}

      {data.activeLeaks.length > 0 && (
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <AlertTriangle className="h-3 w-3" />
            Fugas activas
          </div>
          <ul className="space-y-0.5 text-sm text-muted-foreground">
            {data.activeLeaks.map((leak, i) => (
              <li key={i}>• {leak}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <FileText className="h-3 w-3" />
        {data.entriesCount} entradas de journal
      </div>
    </>
  );
}

function MonthlySummary({ data }: { data: MonthlyPeriodData }) {
  return (
    <>
      <div className="flex items-center gap-1.5 text-sm">
        <Vote className="h-3 w-3 text-muted-foreground" />
        Consistencia de votos: <strong>{data.voteConsistencyPercent}%</strong>
      </div>

      {data.goalMilestones.length > 0 && (
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Target className="h-3 w-3" />
            Hitos del mes
          </div>
          <ul className="space-y-0.5 text-sm">
            {data.goalMilestones.map((m, i) => (
              <li key={i}>• {m}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span>{data.principlesCount} principios aprendidos</span>
        <span>{data.entriesCount} entradas de journal</span>
      </div>

      {data.leaksOverview.length > 0 && (
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <AlertTriangle className="h-3 w-3" />
            Fugas ({data.leaksOverview.filter((l) => l.isActive).length} activas)
          </div>
          <ul className="space-y-0.5 text-sm text-muted-foreground">
            {data.leaksOverview
              .filter((l) => l.isActive)
              .map((leak, i) => (
                <li key={i}>• {leak.description}</li>
              ))}
          </ul>
        </div>
      )}
    </>
  );
}
