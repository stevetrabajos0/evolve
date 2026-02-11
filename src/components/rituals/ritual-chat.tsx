"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PeriodSummary } from "./period-summary";
import {
  startRitual,
  saveRitualConversation,
  markRitualComplete,
} from "@/lib/actions/rituals";
import { buildRitualContextPrompt } from "@/lib/ai/prompts/goals";
import type { WeeklyPeriodData, MonthlyPeriodData } from "@/types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface RitualChatProps {
  ritualType: "weekly" | "monthly";
  periodData: WeeklyPeriodData | MonthlyPeriodData;
  onComplete: () => void;
  onClose: () => void;
}

function formatPeriodDataForPrompt(
  type: "weekly" | "monthly",
  data: WeeklyPeriodData | MonthlyPeriodData
): string {
  if (type === "weekly") {
    const d = data as WeeklyPeriodData;
    const parts: string[] = [];

    if (d.votesPerDeclaration.length > 0) {
      parts.push("### Votos (últimos 7 días)");
      d.votesPerDeclaration.forEach((v) => {
        parts.push(`- "${v.text}": ${v.votedDays}/${v.totalDays} días`);
      });
    }

    if (d.goalMetricDeltas.length > 0) {
      parts.push("\n### Objetivos activos");
      d.goalMetricDeltas.forEach((g) => {
        parts.push(`- ${g.name} (${g.type}): ${g.delta}`);
      });
    }

    if (d.seedsLaunched > 0) {
      parts.push(`\n### Semillas: ${d.seedsLaunched} lanzadas`);
    }

    if (d.activeLeaks.length > 0) {
      parts.push("\n### Fugas activas");
      d.activeLeaks.forEach((l) => parts.push(`- ${l}`));
    }

    parts.push(`\n### Journal: ${d.entriesCount} entradas esta semana`);

    return parts.join("\n");
  }

  const d = data as MonthlyPeriodData;
  const parts: string[] = [];

  parts.push(`### Consistencia de votos: ${d.voteConsistencyPercent}%`);

  if (d.goalMilestones.length > 0) {
    parts.push("\n### Hitos del mes");
    d.goalMilestones.forEach((m) => parts.push(`- ${m}`));
  }

  parts.push(`\n### Actividad del mes`);
  parts.push(`- ${d.principlesCount} principios aprendidos`);
  parts.push(`- ${d.entriesCount} entradas de journal`);

  if (d.leaksOverview.length > 0) {
    const active = d.leaksOverview.filter((l) => l.isActive);
    parts.push(
      `\n### Fugas: ${active.length} activas de ${d.leaksOverview.length} total`
    );
    active.forEach((l) => parts.push(`- ${l.description}`));
  }

  return parts.join("\n");
}

export function RitualChat({
  ritualType,
  periodData,
  onComplete,
  onClose,
}: RitualChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [ritualId, setRitualId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasStarted = useRef(false);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingText, scrollToBottom]);

  // Auto-start ritual conversation
  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    async function init() {
      const id = await startRitual(ritualType);
      setRitualId(id);

      const periodLabel =
        ritualType === "weekly" ? "semanal" : "mensual";
      const initialMessages: ChatMessage[] = [
        {
          role: "user",
          content: `Quiero hacer mi revisión ${periodLabel}.`,
        },
      ];

      streamResponse(initialMessages);
    }

    init();
  }, [ritualType]);

  const ritualContextRef = useRef(
    buildRitualContextPrompt(
      ritualType,
      formatPeriodDataForPrompt(ritualType, periodData)
    )
  );

  async function streamResponse(chatMessages: ChatMessage[]) {
    setIsStreaming(true);
    setStreamingText("");

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatMessages,
          role: "facilitador",
          ritualContext: ritualContextRef.current,
        }),
      });

      if (!res.ok || !res.body) {
        setIsStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setStreamingText(accumulated);
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: accumulated },
      ]);
      setStreamingText("");
    } catch {
      // Silently handle stream errors
    } finally {
      setIsStreaming(false);
    }
  }

  function handleSend() {
    const text = input.trim();
    if (!text || isStreaming) return;

    const userMessage: ChatMessage = { role: "user", content: text };
    const updated = [...messages, userMessage];
    setMessages(updated);
    setInput("");
    streamResponse(updated);
  }

  async function handleComplete() {
    if (!ritualId) return;

    const conversation = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    await saveRitualConversation(ritualId, conversation);
    await markRitualComplete(ritualId);
    onComplete();
  }

  const periodLabel = ritualType === "weekly" ? "semanal" : "mensual";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">
          Revisión {periodLabel} con el Facilitador
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-3 w-3" />
        </Button>
      </div>

      <PeriodSummary type={ritualType} data={periodData} />

      <div className="max-h-96 space-y-3 overflow-y-auto rounded-lg border p-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={
              msg.role === "assistant" ? "text-sm" : "text-sm text-right"
            }
          >
            {msg.role === "assistant" ? (
              <p className="text-muted-foreground whitespace-pre-wrap">
                {msg.content}
              </p>
            ) : (
              <p className="inline-block rounded-lg bg-muted px-3 py-2">
                {msg.content}
              </p>
            )}
          </div>
        ))}
        {isStreaming && streamingText && (
          <div className="text-sm">
            <p className="text-muted-foreground whitespace-pre-wrap">
              {streamingText}
            </p>
          </div>
        )}
        {isStreaming && !streamingText && (
          <div className="text-sm text-muted-foreground">Pensando...</div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex gap-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu respuesta..."
          className="min-h-[44px] resize-none"
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <Button
          size="icon"
          onClick={handleSend}
          disabled={!input.trim() || isStreaming}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>

      {messages.length >= 4 && !isStreaming && (
        <Button
          variant="outline"
          className="w-full"
          onClick={handleComplete}
        >
          <Check className="mr-2 h-4 w-4" />
          Completar revisión {periodLabel}
        </Button>
      )}
    </div>
  );
}
