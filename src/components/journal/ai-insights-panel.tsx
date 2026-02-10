"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  TrendingUp,
  Link2,
  HelpCircle,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EntryTypeBadge } from "./entry-type-badge";
import {
  updateEntryType,
  updateEntryInsights,
} from "@/lib/actions/entries";
import type {
  JournalAiInsights,
  JournalInsight,
  JournalInsightType,
} from "@/types";

interface AiInsightsPanelProps {
  entryId: string;
  entryContent: string;
  existingInsights: JournalAiInsights | null;
}

const insightIcons: Record<JournalInsightType, typeof TrendingUp> = {
  pattern: TrendingUp,
  connection: Link2,
  question: HelpCircle,
};

const insightLabels: Record<JournalInsightType, string> = {
  pattern: "Patrón",
  connection: "Conexión",
  question: "Pregunta",
};

function InsightItem({ insight }: { insight: JournalInsight }) {
  const Icon = insightIcons[insight.type];
  const label = insightLabels[insight.type];

  return (
    <div className="flex gap-3 rounded-lg border p-3">
      <div className="mt-0.5 shrink-0">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-sm">{insight.content}</p>
      </div>
    </div>
  );
}

export function AiInsightsPanel({
  entryId,
  entryContent,
  existingInsights,
}: AiInsightsPanelProps) {
  const searchParams = useSearchParams();
  const isNewEntry = searchParams.get("new") === "true";

  const [insights, setInsights] = useState<JournalAiInsights | null>(
    existingInsights
  );
  const [isLoading, setIsLoading] = useState(false);
  const [typeHandled, setTypeHandled] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function handleReflect() {
    setIsLoading(true);
    try {
      const res = await fetch("/api/ai/post-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryContent }),
      });

      if (!res.ok) throw new Error("Failed to fetch insights");

      const data: JournalAiInsights = await res.json();
      setInsights(data);

      startTransition(async () => {
        await updateEntryInsights(entryId, data);
      });
    } catch {
      console.error("Failed to generate insights");
    } finally {
      setIsLoading(false);
    }
  }

  function handleAcceptType() {
    if (!insights?.suggestedType) return;
    startTransition(async () => {
      await updateEntryType(entryId, insights.suggestedType!);
      setTypeHandled(true);
    });
  }

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-3 rounded-lg border border-dashed p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Reflexionando...
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  // Show insights (existing or just fetched)
  if (insights && insights.insights.length > 0) {
    return (
      <div className="space-y-3 rounded-lg border border-dashed p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Sparkles className="h-4 w-4" />
          Reflexión de la IA
        </div>

        <div className="space-y-2">
          {insights.insights.map((insight, i) => (
            <InsightItem key={i} insight={insight} />
          ))}
        </div>

        {/* Type suggestion */}
        {insights.suggestedType && !typeHandled && (
          <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
            <div className="flex items-center gap-2 text-sm">
              <EntryTypeBadge type={insights.suggestedType} />
              <span className="text-muted-foreground">
                {insights.suggestedTypeReason}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleAcceptType}
                disabled={isPending}
              >
                <Check className="mr-1 h-3 w-3" />
                Aceptar
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setTypeHandled(true)}
              >
                <X className="mr-1 h-3 w-3" />
                Ignorar
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // CTA to reflect
  return (
    <div className="rounded-lg border border-dashed p-4">
      {isNewEntry ? (
        <div className="flex flex-col items-center gap-3 py-2">
          <p className="text-sm text-muted-foreground">
            Acabas de escribir. ¿Quieres reflexionar?
          </p>
          <Button variant="outline" size="sm" onClick={handleReflect}>
            <Sparkles className="mr-2 h-4 w-4" />
            Reflexionar con IA
          </Button>
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="w-full"
          onClick={handleReflect}
        >
          <Sparkles className="mr-2 h-4 w-4" />
          Reflexionar con IA
        </Button>
      )}
    </div>
  );
}
