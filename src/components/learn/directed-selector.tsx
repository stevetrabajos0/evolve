"use client";

import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ConnectableEntity } from "@/types";

interface DirectedSelectorProps {
  entities: ConnectableEntity[];
  onSelect: (entityType: string, entityId: string, entityText: string) => void;
  onBack: () => void;
}

export function DirectedSelector({
  entities,
  onSelect,
  onBack,
}: DirectedSelectorProps) {
  const goals = entities.filter((e) => e.type === "goal");
  const declarations = entities.filter((e) => e.type === "declaration");

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
        <ArrowLeft className="mr-1 h-4 w-4" />
        Cambiar modo
      </Button>

      {goals.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            Objetivos activos
          </h3>
          <div className="space-y-2">
            {goals.map((g) => (
              <button
                key={g.id}
                onClick={() => onSelect("goal", g.id, g.name)}
                className="w-full rounded-lg border p-4 text-left transition-colors hover:bg-muted/30"
              >
                <p className="text-sm">{g.name}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {declarations.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            Declaraciones
          </h3>
          <div className="space-y-2">
            {declarations.map((d) => (
              <button
                key={d.id}
                onClick={() => onSelect("declaration", d.id, d.name)}
                className="w-full rounded-lg border p-4 text-left transition-colors hover:bg-muted/30"
              >
                <p className="text-sm">{d.name}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {goals.length === 0 && declarations.length === 0 && (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Aún no tienes objetivos ni declaraciones. Crea algunos en Self para
            usar el modo dirigido.
          </p>
          <Button variant="ghost" size="sm" onClick={onBack} className="mt-3">
            Volver al modo libre
          </Button>
        </div>
      )}
    </div>
  );
}
