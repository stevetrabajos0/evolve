"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { MoreHorizontal, Pencil, Archive, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  updateDeclarationText,
  retireDeclaration,
} from "@/lib/actions/declarations";
import { VoteToggle } from "./vote-toggle";
import type { DeclarationWithVote } from "@/types";

interface DeclarationCardProps {
  declaration: DeclarationWithVote;
}

const typeBadgeConfig = {
  character: { label: "Carácter", variant: "default" as const, className: "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-500/20" },
  behavior: { label: "Conducta", variant: "default" as const, className: "bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20" },
  nuclear: { label: "Nuclear", variant: "default" as const, className: "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20" },
};

export function DeclarationCard({ declaration }: DeclarationCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState("");
  const [showRetireDialog, setShowRetireDialog] = useState(false);
  const [retireReason, setRetireReason] = useState("");
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  function startEditing() {
    setText(declaration.text);
    setIsEditing(true);
  }

  function handleSave() {
    if (!text.trim() || text.trim() === declaration.text) {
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

  function handleRetire() {
    startTransition(async () => {
      await retireDeclaration(declaration.id, retireReason);
      setShowRetireDialog(false);
      setRetireReason("");
    });
  }

  const badgeConfig = typeBadgeConfig[declaration.type];

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/30">
        {/* Vote toggle */}
        <VoteToggle
          declarationId={declaration.id}
          todayVote={declaration.todayVote}
        />

        {/* Content */}
        <div className="min-w-0 flex-1">
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              disabled={isPending}
              className="w-full border-b border-foreground/20 bg-transparent text-sm outline-none focus:border-foreground/50"
            />
          ) : (
            <button
              onClick={startEditing}
              className="cursor-text text-left text-sm transition-colors hover:text-foreground/70"
            >
              {declaration.text}
            </button>
          )}
          <div className="mt-1.5 flex items-center gap-2">
            <Badge variant={badgeConfig.variant} className={badgeConfig.className}>
              {badgeConfig.label}
            </Badge>
            {declaration.streak > 0 && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Flame className="h-3 w-3" />
                {declaration.streak}
              </span>
            )}
          </div>
        </div>

        {/* Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={startEditing}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowRetireDialog(true)}>
              <Archive className="mr-2 h-4 w-4" />
              Retirar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Retire dialog */}
      <Dialog open={showRetireDialog} onOpenChange={setShowRetireDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Retirar declaración</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            &ldquo;{declaration.text}&rdquo; dejará de estar activa.
          </p>
          <Textarea
            placeholder="Razón del retiro (opcional)"
            value={retireReason}
            onChange={(e) => setRetireReason(e.target.value)}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRetireDialog(false)}
            >
              Cancelar
            </Button>
            <Button onClick={handleRetire} disabled={isPending}>
              {isPending ? "Retirando..." : "Retirar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
