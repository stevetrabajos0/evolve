"use client";

import { Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VoteToggle } from "./vote-toggle";
import type { DeclarationWithVote } from "@/types";

interface MorningRoutineProps {
  declarations: DeclarationWithVote[];
  onDone: () => void;
}

export function MorningRoutine({ declarations, onDone }: MorningRoutineProps) {
  const votedCount = declarations.filter((d) => d.todayVote?.voted).length;
  const totalCount = declarations.length;
  const allVoted = votedCount === totalCount && totalCount > 0;

  return (
    <Card className="border-amber-500/20 bg-amber-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sun className="h-5 w-5 text-amber-500" />
          Rutina matutina
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {allVoted
            ? "Todas votadas. Buen comienzo."
            : "Vota por quién quieres ser hoy."}
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        {declarations.map((d) => (
          <MorningVoteRow key={d.id} declaration={d} />
        ))}

        {declarations.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No tienes declaraciones activas. Crea una para empezar.
          </p>
        )}

        <div className="flex items-center justify-between pt-3">
          <span className="text-xs text-muted-foreground">
            {votedCount}/{totalCount} votadas
          </span>
          <Button size="sm" onClick={onDone}>
            {allVoted ? "Listo" : "Continuar"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function MorningVoteRow({ declaration }: { declaration: DeclarationWithVote }) {
  const voted = declaration.todayVote?.voted ?? false;

  return (
    <div className="flex items-center gap-3 rounded-lg border px-4 py-3 transition-colors">
      <VoteToggle
        declarationId={declaration.id}
        todayVote={declaration.todayVote}
      />
      <span
        className={`text-sm transition-colors ${voted ? "text-muted-foreground line-through" : ""}`}
      >
        {declaration.text}
      </span>
    </div>
  );
}
