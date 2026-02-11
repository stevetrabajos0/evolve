import { Flame, CalendarCheck, CalendarDays, BookOpen, PenLine } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { UserContext } from "@/types";

interface ContextSummaryProps {
  context: UserContext;
}

const stats = [
  {
    key: "voteStreak" as const,
    label: "Racha de votos",
    icon: Flame,
    format: (v: number) => (v > 0 ? `${v} día${v !== 1 ? "s" : ""}` : "—"),
  },
  {
    key: "lastWeeklyRitualDate" as const,
    label: "Revisión semanal",
    icon: CalendarCheck,
    format: (v: string | null) => v ?? "Ninguna",
  },
  {
    key: "lastMonthlyRitualDate" as const,
    label: "Revisión mensual",
    icon: CalendarDays,
    format: (v: string | null) => v ?? "Ninguna",
  },
  {
    key: "totalPrinciples" as const,
    label: "Principios",
    icon: BookOpen,
    format: (v: number) => String(v),
  },
  {
    key: "totalEntries" as const,
    label: "Entradas",
    icon: PenLine,
    format: (v: number) => String(v),
  },
] as const;

export function ContextSummary({ context }: ContextSummaryProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <Card key={stat.key} className="py-3">
          <CardContent className="flex flex-col items-center gap-1 px-3 text-center">
            <stat.icon className="h-4 w-4 text-muted-foreground" />
            <span className="text-lg font-semibold">
              {stat.format(context[stat.key] as never)}
            </span>
            <span className="text-xs text-muted-foreground">{stat.label}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
