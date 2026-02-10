"use client";

import { useState, useTransition } from "react";
import { Moon, Check, X, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateVoteNote } from "@/lib/actions/votes";
import type { DeclarationWithVote } from "@/types";

interface NightRoutineProps {
  declarations: DeclarationWithVote[];
  onDone: () => void;
}

export function NightRoutine({ declarations, onDone }: NightRoutineProps) {
  const voted = declarations.filter((d) => d.todayVote?.voted);
  const notVoted = declarations.filter((d) => !d.todayVote?.voted);

  return (
    <Card className="border-indigo-500/20 bg-indigo-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Moon className="h-5 w-5 text-indigo-400" />
          Rutina nocturna
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {notVoted.length === 0
            ? "Cumpliste con todas. Descansa bien."
            : "Revisa tu dia. Sin juicio."}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Voted declarations */}
        {voted.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              Votadas ({voted.length})
            </p>
            {voted.map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
              >
                <Check className="h-4 w-4 shrink-0 text-green-500" />
                <span className="text-muted-foreground">{d.text}</span>
              </div>
            ))}
          </div>
        )}

        {/* Unvoted declarations with optional note */}
        {notVoted.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              Sin votar ({notVoted.length})
            </p>
            {notVoted.map((d) => (
              <NightNoteRow key={d.id} declaration={d} />
            ))}
          </div>
        )}

        {declarations.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No tienes declaraciones activas todavia.
          </p>
        )}

        <div className="flex items-center justify-between border-t pt-3">
          <Button variant="ghost" size="sm" className="text-xs" disabled>
            <MessageCircle className="mr-1.5 h-3.5 w-3.5" />
            Profundizar con IA
          </Button>
          <Button size="sm" onClick={onDone}>
            Listo
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function NightNoteRow({
  declaration,
}: {
  declaration: DeclarationWithVote;
}) {
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSaveNote() {
    if (!declaration.todayVote?.id || !note.trim()) {
      setShowNote(false);
      return;
    }
    startTransition(async () => {
      await updateVoteNote(declaration.todayVote!.id, note.trim());
      setShowNote(false);
    });
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm">
        <X className="h-4 w-4 shrink-0 text-muted-foreground/40" />
        <span>{declaration.text}</span>
        {!showNote && declaration.todayVote && (
          <button
            onClick={() => setShowNote(true)}
            className="ml-auto shrink-0 text-xs text-muted-foreground/60 transition-colors hover:text-muted-foreground"
          >
            + nota
          </button>
        )}
      </div>
      {showNote && (
        <div className="flex items-center gap-1.5 pl-9">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveNote();
              if (e.key === "Escape") setShowNote(false);
            }}
            placeholder="¿Que paso?"
            autoFocus
            className="flex-1 border-b border-muted-foreground/20 bg-transparent text-xs outline-none focus:border-muted-foreground/50"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSaveNote}
            disabled={isPending}
            className="h-6 px-2 text-xs"
          >
            {isPending ? "..." : "OK"}
          </Button>
        </div>
      )}
    </div>
  );
}
