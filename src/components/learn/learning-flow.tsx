"use client";

import { useState, useCallback } from "react";
import { BookOpen, RefreshCw, ArrowLeft, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModeSelector } from "./mode-selector";
import { DirectedSelector } from "./directed-selector";
import { PrincipleCard } from "./principle-card";
import { ReflectionChat } from "./reflection-chat";
import { ConnectionCreator } from "@/components/connections/connection-creator";
import { savePrinciple } from "@/lib/actions/principles";
import type { ConnectableEntity, ConnectableEntities, GeneratedPrinciple } from "@/types";

type FlowState =
  | "mode_select"
  | "directed_select"
  | "loading"
  | "viewing"
  | "reflecting"
  | "saved";

type ConnectionSuggestion = {
  targetType: string;
  targetId: string;
  targetName: string;
  reason: string;
};

interface LearningFlowProps {
  directedEntities: ConnectableEntity[];
  connectableEntities: ConnectableEntities;
}

export function LearningFlow({ directedEntities, connectableEntities }: LearningFlowProps) {
  const [state, setState] = useState<FlowState>("mode_select");
  const [mode, setMode] = useState<"free" | "directed">("free");
  const [principle, setPrinciple] = useState<GeneratedPrinciple | null>(null);
  const [excludeDisciplines, setExcludeDisciplines] = useState<string[]>([]);
  const [directedContext, setDirectedContext] = useState<{
    entityType: string;
    entityText: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedPrincipleId, setSavedPrincipleId] = useState<string | null>(null);
  const [connectionSuggestions, setConnectionSuggestions] = useState<ConnectionSuggestion[]>([]);
  const [showConnectionCreator, setShowConnectionCreator] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const fetchPrinciple = useCallback(
    async (
      fetchMode: "free" | "directed",
      entityType?: string,
      entityText?: string
    ) => {
      setState("loading");
      setError(null);

      try {
        const res = await fetch("/api/ai/principle", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: fetchMode,
            directedEntityType: entityType,
            directedEntityText: entityText,
            excludeDisciplines,
          }),
        });

        if (!res.ok) {
          setError("No se pudo generar el principio. Intenta de nuevo.");
          setState("mode_select");
          return;
        }

        const data: GeneratedPrinciple = await res.json();
        setPrinciple(data);
        setState("viewing");
      } catch {
        setError("Error de conexión. Intenta de nuevo.");
        setState("mode_select");
      }
    },
    [excludeDisciplines]
  );

  function handleSelectFree() {
    setMode("free");
    setDirectedContext(null);
    fetchPrinciple("free");
  }

  function handleSelectDirected() {
    setMode("directed");
    setState("directed_select");
  }

  function handleDirectedSelect(
    entityType: string,
    _entityId: string,
    entityText: string
  ) {
    setDirectedContext({ entityType, entityText });
    fetchPrinciple("directed", entityType, entityText);
  }

  async function fetchSuggestions(principleId: string) {
    setLoadingSuggestions(true);
    try {
      const res = await fetch("/api/ai/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ principleId }),
      });
      if (res.ok) {
        const data = await res.json();
        setConnectionSuggestions(data.suggestions ?? []);
      }
    } catch {
      // Suggestions are optional, don't block the flow
    } finally {
      setLoadingSuggestions(false);
    }
  }

  async function handleSave() {
    if (!principle) return;

    try {
      const id = await savePrinciple({
        title: principle.title,
        discipline: principle.discipline,
        content: principle.content,
        mode,
      });
      setSavedPrincipleId(id);
      setExcludeDisciplines((prev) => [...prev, principle.discipline]);
      setState("saved");
      fetchSuggestions(id);
    } catch {
      setError("No se pudo guardar el principio.");
    }
  }

  function handleReflect() {
    setState("reflecting");
  }

  async function handleSaveReflection(reflection: string) {
    if (!principle) return;

    try {
      const id = await savePrinciple({
        title: principle.title,
        discipline: principle.discipline,
        content: principle.content,
        reflection,
        mode,
      });
      setSavedPrincipleId(id);
      setExcludeDisciplines((prev) => [...prev, principle.discipline]);
      setState("saved");
      fetchSuggestions(id);
    } catch {
      setError("No se pudo guardar la reflexión.");
    }
  }

  function handleNext() {
    setPrinciple(null);
    setError(null);
    setSavedPrincipleId(null);
    setConnectionSuggestions([]);
    setShowConnectionCreator(false);

    if (mode === "directed" && directedContext) {
      fetchPrinciple(
        "directed",
        directedContext.entityType,
        directedContext.entityText
      );
    } else {
      fetchPrinciple("free");
    }
  }

  function handleChangeMode() {
    setPrinciple(null);
    setError(null);
    setDirectedContext(null);
    setSavedPrincipleId(null);
    setConnectionSuggestions([]);
    setShowConnectionCreator(false);
    setState("mode_select");
  }

  if (state === "mode_select") {
    return (
      <div className="space-y-4">
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
        <ModeSelector
          onSelectFree={handleSelectFree}
          onSelectDirected={handleSelectDirected}
        />
      </div>
    );
  }

  if (state === "directed_select") {
    return (
      <DirectedSelector
        entities={directedEntities}
        onSelect={handleDirectedSelect}
        onBack={handleChangeMode}
      />
    );
  }

  if (state === "loading") {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Buscando un principio para ti...
        </p>
      </div>
    );
  }

  if (state === "reflecting" && principle) {
    return (
      <div className="space-y-4">
        <PrincipleCard principle={principle} compact />
        <ReflectionChat
          principle={principle}
          onSaveReflection={handleSaveReflection}
          onClose={() => setState("viewing")}
        />
      </div>
    );
  }

  if (state === "saved" && principle) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4 text-center">
          <p className="text-sm font-medium text-green-600">
            Principio guardado en tu banco
          </p>
        </div>
        <PrincipleCard principle={principle} />

        {/* Connection suggestions */}
        {loadingSuggestions && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            Buscando conexiones...
          </div>
        )}
        {!loadingSuggestions && connectionSuggestions.length > 0 && (
          <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-4">
            <p className="mb-2 text-sm font-medium text-violet-600">
              Conexiones sugeridas
            </p>
            <div className="space-y-2">
              {connectionSuggestions.map((s, i) => (
                <p key={i} className="text-xs text-muted-foreground">
                  {s.targetName} — {s.reason}
                </p>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => setShowConnectionCreator(true)}
            >
              <Link2 className="mr-2 h-3.5 w-3.5" />
              Crear conexión
            </Button>
          </div>
        )}
        {!loadingSuggestions && connectionSuggestions.length === 0 && savedPrincipleId && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowConnectionCreator(true)}
          >
            <Link2 className="mr-2 h-3.5 w-3.5" />
            Conectar con algo
          </Button>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={handleNext} className="flex-1">
            <RefreshCw className="mr-2 h-4 w-4" />
            Siguiente principio
          </Button>
          <Button variant="ghost" onClick={handleChangeMode}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Cambiar modo
          </Button>
        </div>

        {savedPrincipleId && (
          <ConnectionCreator
            sourceType="principle"
            sourceId={savedPrincipleId}
            entities={connectableEntities}
            suggestions={connectionSuggestions}
            open={showConnectionCreator}
            onOpenChange={setShowConnectionCreator}
          />
        )}
      </div>
    );
  }

  // state === "viewing"
  if (principle) {
    return (
      <div className="space-y-4">
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
        <PrincipleCard principle={principle} />
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleSave}>
            <BookOpen className="mr-2 h-4 w-4" />
            Guardar
          </Button>
          <Button variant="outline" onClick={handleReflect}>
            Reflexionar
          </Button>
          <Button variant="ghost" onClick={handleNext}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Siguiente
          </Button>
          <Button variant="ghost" size="sm" onClick={handleChangeMode}>
            Cambiar modo
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
