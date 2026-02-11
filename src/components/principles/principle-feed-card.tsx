import Link from "next/link";
import { Link2 } from "lucide-react";
import { truncate } from "@/lib/utils";
import { DisciplineBadge } from "@/components/learn/discipline-badge";
import { Badge } from "@/components/ui/badge";
import type { Principle } from "@/types";

interface PrincipleFeedCardProps {
  principle: Principle & { connectionCount: number };
}

function formatRelativeDate(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const principleDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const diffDays = Math.floor(
    (today.getTime() - principleDay.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: now.getFullYear() !== date.getFullYear() ? "numeric" : undefined,
  });
}

export function PrincipleFeedCard({ principle }: PrincipleFeedCardProps) {
  const preview = truncate(principle.content, 150);

  return (
    <Link
      href={`/aprender/banco/${principle.id}`}
      className="block rounded-lg border p-4 transition-colors hover:bg-muted/30"
    >
      <p className="font-medium">{principle.title}</p>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {preview}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          {formatRelativeDate(new Date(principle.learnedAt))}
        </span>
        <DisciplineBadge discipline={principle.discipline} />
        <Badge variant="outline" className="text-xs">
          {principle.mode === "free" ? "Libre" : "Dirigido"}
        </Badge>
        {principle.connectionCount > 0 && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Link2 className="h-3 w-3" />
            {principle.connectionCount}
          </span>
        )}
      </div>
    </Link>
  );
}
