"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { updateDeclarationText } from "@/lib/actions/declarations";
import type { DeclarationWithVote } from "@/types";

interface NuclearDeclarationProps {
  declaration: DeclarationWithVote | null;
  onCreateClick: () => void;
}

export function NuclearDeclaration({
  declaration,
  onCreateClick,
}: NuclearDeclarationProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState("");
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  function startEditing() {
    setText(declaration?.text ?? "");
    setIsEditing(true);
  }

  function handleSave() {
    if (!declaration || !text.trim() || text.trim() === declaration.text) {
      setIsEditing(false);
      return;
    }
    startTransition(async () => {
      await updateDeclarationText(declaration.id, text.trim());
      setIsEditing(false);
    });
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") setIsEditing(false);
  }

  if (!declaration) {
    return (
      <button
        onClick={onCreateClick}
        className="group flex w-full flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-center transition-colors hover:border-foreground/30 hover:bg-muted/50"
      >
        <Sparkles className="h-6 w-6 text-muted-foreground transition-colors group-hover:text-foreground/60" />
        <span className="text-sm text-muted-foreground transition-colors group-hover:text-foreground/60">
          ¿Quien eres? Definelo en una frase.
        </span>
      </button>
    );
  }

  if (isEditing) {
    return (
      <div className="flex flex-col items-center py-6">
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          disabled={isPending}
          className="w-full max-w-lg border-b-2 border-foreground/20 bg-transparent text-center text-2xl font-bold tracking-tight outline-none focus:border-foreground/50"
        />
        <span className="mt-2 text-xs text-muted-foreground">
          Enter para guardar, Escape para cancelar
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-6">
      <button
        onClick={startEditing}
        className="cursor-text text-2xl font-bold tracking-tight transition-colors hover:text-foreground/70"
      >
        {declaration.text}
      </button>
      {declaration.streak > 0 && (
        <span className="mt-2 text-sm text-muted-foreground">
          {declaration.streak} día{declaration.streak !== 1 ? "s" : ""} de racha
        </span>
      )}
    </div>
  );
}
