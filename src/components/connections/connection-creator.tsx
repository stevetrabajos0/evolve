"use client";

import { useState, useTransition } from "react";
import { Link2, Sparkles, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EntityTypeBadge } from "./entity-type-badge";
import { createConnection } from "@/lib/actions/principles";
import type { ConnectableEntities } from "@/types";

type ConnectionSuggestion = {
  targetType: string;
  targetId: string;
  targetName: string;
  reason: string;
};

interface ConnectionCreatorProps {
  sourceType: "principle" | "goal" | "declaration" | "entry";
  sourceId: string;
  entities: ConnectableEntities;
  suggestions?: ConnectionSuggestion[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

export function ConnectionCreator({
  sourceType,
  sourceId,
  entities,
  suggestions = [],
  open,
  onOpenChange,
  onCreated,
}: ConnectionCreatorProps) {
  const [synthesis, setSynthesis] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleCreate(
    targetType: "principle" | "goal" | "declaration" | "entry",
    targetId: string
  ) {
    startTransition(async () => {
      await createConnection({
        sourceType,
        sourceId,
        targetType,
        targetId,
        synthesis: synthesis.trim() || undefined,
      });
      setSynthesis("");
      setSearchQuery("");
      onOpenChange(false);
      onCreated?.();
    });
  }

  function filterEntities(items: { id: string; name: string }[]) {
    // Exclude self
    const filtered = items.filter((item) => item.id !== sourceId);
    if (!searchQuery.trim()) return filtered;
    const q = searchQuery.toLowerCase();
    return filtered.filter((item) => item.name.toLowerCase().includes(q));
  }

  const hasSuggestions = suggestions.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-4 w-4" />
            Crear conexión
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Synthesis input */}
          <div>
            <label className="text-xs font-medium text-muted-foreground">
              Síntesis (opcional)
            </label>
            <Textarea
              value={synthesis}
              onChange={(e) => setSynthesis(e.target.value)}
              placeholder="¿Qué conecta estas dos ideas?"
              rows={2}
              className="mt-1"
            />
          </div>

          {/* AI Suggestions */}
          {hasSuggestions && (
            <div>
              <div className="mb-2 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                <span className="text-xs font-medium text-muted-foreground">
                  Sugerencias de IA
                </span>
              </div>
              <div className="space-y-2">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() =>
                      handleCreate(
                        s.targetType as "principle" | "goal" | "declaration" | "entry",
                        s.targetId
                      )
                    }
                    disabled={isPending}
                    className="w-full rounded-lg border p-3 text-left transition-colors hover:bg-muted/30 disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2">
                      <EntityTypeBadge type={s.targetType} />
                      <span className="text-sm font-medium">
                        {s.targetName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {s.reason}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Manual selection */}
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              {hasSuggestions ? "O selecciona manualmente" : "Selecciona entidad"}
            </span>

            <div className="relative mt-2">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar..."
                className="pl-9"
              />
            </div>

            <Tabs defaultValue="principles" className="mt-2">
              <TabsList className="w-full">
                <TabsTrigger value="principles" className="flex-1 text-xs">
                  Principios
                </TabsTrigger>
                <TabsTrigger value="goals" className="flex-1 text-xs">
                  Objetivos
                </TabsTrigger>
                <TabsTrigger value="declarations" className="flex-1 text-xs">
                  Declaraciones
                </TabsTrigger>
                <TabsTrigger value="entries" className="flex-1 text-xs">
                  Entradas
                </TabsTrigger>
              </TabsList>

              <TabsContent value="principles" className="mt-2 max-h-48 overflow-y-auto">
                <EntityList
                  items={filterEntities(entities.principles)}
                  type="principle"
                  onSelect={handleCreate}
                  isPending={isPending}
                />
              </TabsContent>

              <TabsContent value="goals" className="mt-2 max-h-48 overflow-y-auto">
                <EntityList
                  items={filterEntities(entities.goals)}
                  type="goal"
                  onSelect={handleCreate}
                  isPending={isPending}
                />
              </TabsContent>

              <TabsContent value="declarations" className="mt-2 max-h-48 overflow-y-auto">
                <EntityList
                  items={filterEntities(entities.declarations)}
                  type="declaration"
                  onSelect={handleCreate}
                  isPending={isPending}
                />
              </TabsContent>

              <TabsContent value="entries" className="mt-2 max-h-48 overflow-y-auto">
                <EntityList
                  items={filterEntities(entities.entries)}
                  type="entry"
                  onSelect={handleCreate}
                  isPending={isPending}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EntityList({
  items,
  type,
  onSelect,
  isPending,
}: {
  items: { id: string; name: string }[];
  type: "principle" | "goal" | "declaration" | "entry";
  onSelect: (type: "principle" | "goal" | "declaration" | "entry", id: string) => void;
  isPending: boolean;
}) {
  if (items.length === 0) {
    return (
      <p className="py-3 text-center text-xs text-muted-foreground italic">
        Sin resultados
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(type, item.id)}
          disabled={isPending}
          className="w-full rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-muted/50 disabled:opacity-50"
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}
