"use client";

import { useState, useTransition, useRef, useEffect, useCallback } from "react";
import { Check, Circle, Plus, X } from "lucide-react";
import { toggleVote, updateVoteNote } from "@/lib/actions/votes";
import type { Vote } from "@/types";

interface VoteToggleProps {
  declarationId: string;
  todayVote: Vote | null;
}

export function VoteToggle({ declarationId, todayVote }: VoteToggleProps) {
  const serverVoted = todayVote?.voted ?? false;
  const serverNote = todayVote?.note ?? "";

  // Track only the optimistic override (null = use server state)
  const [optimisticOverride, setOptimisticOverride] = useState<boolean | null>(null);
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState(serverNote);
  const [isPending, startTransition] = useTransition();
  const noteRef = useRef<HTMLInputElement>(null);

  // When server state updates, clear the optimistic override and sync note
  const voted = optimisticOverride ?? serverVoted;

  // Reset note when server note changes (after revalidation)
  const prevServerNoteRef = useRef(serverNote);
  if (prevServerNoteRef.current !== serverNote) {
    prevServerNoteRef.current = serverNote;
    if (!showNote) {
      setNote(serverNote);
    }
  }

  // Clear optimistic override when server catches up
  const prevServerVotedRef = useRef(serverVoted);
  if (prevServerVotedRef.current !== serverVoted) {
    prevServerVotedRef.current = serverVoted;
    setOptimisticOverride(null);
  }

  useEffect(() => {
    if (showNote && noteRef.current) {
      noteRef.current.focus();
    }
  }, [showNote]);

  const handleToggle = useCallback(() => {
    const newVoted = !voted;
    setOptimisticOverride(newVoted);

    const date = new Date().toLocaleDateString("en-CA");
    startTransition(async () => {
      try {
        await toggleVote(declarationId, date, newVoted);
      } catch {
        setOptimisticOverride(!newVoted);
      }
    });
  }, [voted, declarationId, startTransition]);

  function handleNoteSave() {
    if (!todayVote?.id) return;
    const trimmed = note.trim();
    if (trimmed === (todayVote.note ?? "")) {
      setShowNote(false);
      return;
    }
    startTransition(async () => {
      await updateVoteNote(todayVote.id, trimmed);
      setShowNote(false);
    });
  }

  function handleNoteKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleNoteSave();
    if (e.key === "Escape") {
      setNote(serverNote);
      setShowNote(false);
    }
  }

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        onClick={handleToggle}
        disabled={isPending}
        className="flex h-6 w-6 items-center justify-center rounded-full transition-all active:scale-90"
        aria-label={voted ? "Quitar voto" : "Votar"}
      >
        {voted ? (
          <Check className="h-5 w-5 text-green-500 transition-transform duration-200 ease-out" />
        ) : (
          <Circle className="h-5 w-5 text-muted-foreground/30 transition-colors hover:text-muted-foreground/60" />
        )}
      </button>

      {/* Note toggle - only show when voted */}
      {voted && !showNote && (
        <button
          onClick={() => setShowNote(true)}
          className="flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground/40 transition-colors hover:text-muted-foreground"
          aria-label="Agregar nota"
        >
          {todayVote?.note ? (
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60" />
          ) : (
            <Plus className="h-3 w-3" />
          )}
        </button>
      )}

      {/* Inline note input */}
      {showNote && (
        <div className="flex items-center gap-1">
          <input
            ref={noteRef}
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={handleNoteSave}
            onKeyDown={handleNoteKeyDown}
            placeholder="Nota breve..."
            className="w-32 border-b border-muted-foreground/20 bg-transparent text-xs outline-none focus:border-muted-foreground/50"
          />
          <button
            onClick={() => {
              setNote(serverNote);
              setShowNote(false);
            }}
            className="text-muted-foreground/40 hover:text-muted-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
