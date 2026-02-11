import Link from "next/link";
import { BookOpen, Link2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "./empty-state";
import type { Principle } from "@/types";

interface PrinciplesPreviewProps {
  principles: (Principle & { connectionCount: number })[];
}

export function PrinciplesPreview({ principles }: PrinciplesPreviewProps) {
  if (principles.length === 0) {
    return (
      <div>
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">
          Principios recientes
        </h3>
        <EmptyState
          icon={<BookOpen className="h-8 w-8" />}
          message="Los principios son legos. Cuantos mas tengas, mas puedes construir."
        />
        <div className="mt-2 text-center">
          <Link
            href="/aprender"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Ir a Aprender
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-muted-foreground">
          Principios recientes
        </h3>
        <Link
          href="/aprender/banco"
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          Ver todos
        </Link>
      </div>
      <div className="space-y-2">
        {principles.map((p) => (
          <div key={p.id} className="rounded-lg border p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{p.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {p.discipline}
                </p>
              </div>
              {p.connectionCount > 0 && (
                <Badge
                  variant="secondary"
                  className="shrink-0 gap-1 text-xs"
                >
                  <Link2 className="h-3 w-3" />
                  {p.connectionCount}
                </Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
