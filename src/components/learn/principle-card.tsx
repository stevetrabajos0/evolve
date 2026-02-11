"use client";

import { DisciplineBadge } from "./discipline-badge";
import type { GeneratedPrinciple } from "@/types";

interface PrincipleCardProps {
  principle: GeneratedPrinciple;
  compact?: boolean;
}

export function PrincipleCard({ principle, compact }: PrincipleCardProps) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium">{principle.title}</h3>
        <DisciplineBadge discipline={principle.discipline} />
      </div>
      {!compact && (
        <>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {principle.content}
          </p>
          {principle.reflectionQuestions.length > 0 && (
            <div className="mt-4 space-y-2 border-t pt-3">
              <p className="text-xs font-medium text-muted-foreground">
                Para reflexionar:
              </p>
              {principle.reflectionQuestions.map((q, i) => (
                <p key={i} className="text-sm italic text-muted-foreground">
                  {q}
                </p>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
