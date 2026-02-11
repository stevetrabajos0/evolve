"use client";

import { Compass, Target } from "lucide-react";

interface ModeSelectorProps {
  onSelectFree: () => void;
  onSelectDirected: () => void;
}

export function ModeSelector({
  onSelectFree,
  onSelectDirected,
}: ModeSelectorProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <button
        onClick={onSelectFree}
        className="flex flex-col items-start gap-3 rounded-lg border p-6 text-left transition-colors hover:bg-muted/30"
      >
        <Compass className="h-6 w-6 text-muted-foreground" />
        <div>
          <p className="font-medium">Explorar algo nuevo</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Descubre un principio de una disciplina inesperada
          </p>
        </div>
      </button>
      <button
        onClick={onSelectDirected}
        className="flex flex-col items-start gap-3 rounded-lg border p-6 text-left transition-colors hover:bg-muted/30"
      >
        <Target className="h-6 w-6 text-muted-foreground" />
        <div>
          <p className="font-medium">Pensar sobre algo que construyo</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Un principio conectado a tus objetivos o declaraciones
          </p>
        </div>
      </button>
    </div>
  );
}
