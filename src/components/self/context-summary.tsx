import { Flame, Calendar, BookOpen, PenLine } from "lucide-react";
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
    key: "lastRitualDate" as const,
    label: "Último ritual",
    icon: Calendar,
    format: (v: string | null) => v ?? "Ninguno",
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
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
