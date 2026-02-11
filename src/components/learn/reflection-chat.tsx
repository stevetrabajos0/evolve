"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { GeneratedPrinciple } from "@/types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ReflectionChatProps {
  principle: GeneratedPrinciple;
  onSaveReflection: (reflection: string) => void;
  onClose: () => void;
}

export function ReflectionChat({
  principle,
  onSaveReflection,
  onClose,
}: ReflectionChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasStarted = useRef(false);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingText, scrollToBottom]);

  // Auto-start reflection conversation
  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const initialMessages: ChatMessage[] = [
      {
        role: "user",
        content: `Quiero reflexionar sobre este principio:\n\n**${principle.title}** (${principle.discipline})\n${principle.content}`,
      },
    ];

    streamResponse(initialMessages);
  }, [principle]);

  async function streamResponse(chatMessages: ChatMessage[]) {
    setIsStreaming(true);
    setStreamingText("");

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: chatMessages, role: "maestro" }),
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

  function handleSave() {
    const assistantMessages = messages
      .filter((m) => m.role === "assistant")
      .map((m) => m.content);
    const userMessages = messages
      .filter((m) => m.role === "user")
      .slice(1) // skip the initial auto-message
      .map((m) => m.content);

    const reflection = [
      ...assistantMessages.map((m) => `Maestro: ${m}`),
      ...userMessages.map((m) => `Yo: ${m}`),
    ].join("\n\n");

    onSaveReflection(reflection);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Reflexión con el Maestro</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleSave}>
            <Save className="mr-1 h-3 w-3" />
            Guardar reflexión
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="max-h-80 space-y-3 overflow-y-auto rounded-lg border p-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={
              msg.role === "assistant" ? "text-sm" : "text-sm text-right"
            }
          >
            {msg.role === "assistant" ? (
              <p className="text-muted-foreground">{msg.content}</p>
            ) : (
              <p className="inline-block rounded-lg bg-muted px-3 py-2">
                {msg.content}
              </p>
            )}
          </div>
        ))}
        {isStreaming && streamingText && (
          <div className="text-sm">
            <p className="text-muted-foreground">{streamingText}</p>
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
          placeholder="Escribe tu reflexión..."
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
    </div>
  );
}
