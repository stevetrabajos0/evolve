"use client";

import { useCallback, useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProactiveInsight } from "@/types";

interface ProactiveInsightsProps {
  totalEntries: number;
}

export function ProactiveInsights({ totalEntries }: ProactiveInsightsProps) {
  const [insights, setInsights] = useState<ProactiveInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [error, setError] = useState(false);

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/ai/insights", { method: "POST" });
      if (!res.ok) {
        setError(true);
        return;
      }
      const data = await res.json();
      setInsights(data.insights ?? []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (totalEntries > 5) {
      fetchInsights();
    }
  }, [totalEntries, fetchInsights]);

  // Don't render if not enough entries, dismissed, error, or empty
  if (totalEntries <= 5 || dismissed || error) {
    return null;
  }

  if (loading) {
    return (
      <Card className="border-amber-500/20 bg-amber-500/5">
        <CardContent className="flex items-start gap-3 px-4 py-4">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (insights.length === 0) {
    return null;
  }

  return (
    <Card className="border-amber-500/20 bg-amber-500/5">
      <CardContent className="flex items-start gap-3 px-4 py-4">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <div className="flex-1 space-y-2">
          <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
            He notado algo...
          </p>
          {insights.map((insight, i) => (
            <p key={i} className="text-sm leading-relaxed text-muted-foreground">
              {insight.content}
            </p>
          ))}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={() => setDismissed(true)}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </CardContent>
    </Card>
  );
}
