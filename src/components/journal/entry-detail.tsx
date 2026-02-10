"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2, X, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { JournalEditor } from "@/components/editor/journal-editor";
import { EntryTypeBadge } from "./entry-type-badge";
import { AiInsightsPanel } from "./ai-insights-panel";
import { updateEntry, deleteEntry, toggleAnchor } from "@/lib/actions/entries";
import { stripHtml } from "@/lib/utils";
import type { JournalEntry, JournalAiInsights } from "@/types";

interface EntryDetailProps {
  entry: JournalEntry;
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function EntryDetail({ entry }: EntryDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(entry.content);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isAnchored, setIsAnchored] = useState(entry.isAnchor);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSave() {
    if (!editContent?.trim() || editContent === entry.content) {
      setIsEditing(false);
      return;
    }
    startTransition(async () => {
      await updateEntry(entry.id, editContent);
      setIsEditing(false);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      await deleteEntry(entry.id);
      router.push("/escribir");
    });
  }

  function handleToggleAnchor() {
    startTransition(async () => {
      await toggleAnchor(entry.id);
      setIsAnchored((prev) => !prev);
    });
  }

  function startEditing() {
    setEditContent(entry.content);
    setIsEditing(true);
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/escribir">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                  disabled={isPending}
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancelar
                </Button>
                <Button size="sm" onClick={handleSave} disabled={isPending}>
                  <Check className="mr-2 h-4 w-4" />
                  {isPending ? "Guardando..." : "Guardar"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleAnchor}
                  disabled={isPending}
                  title={isAnchored ? "Quitar ancla" : "Marcar como ancla"}
                >
                  <Star
                    className={`h-4 w-4 ${isAnchored ? "fill-amber-400 text-amber-400" : ""}`}
                  />
                </Button>
                <Button variant="ghost" size="sm" onClick={startEditing}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Metadata */}
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted-foreground">
            {formatFullDate(new Date(entry.createdAt))}
          </p>
          <EntryTypeBadge type={entry.type} />
        </div>

        {/* Content */}
        <div className="rounded-lg border p-6">
          <JournalEditor
            content={isEditing ? editContent : entry.content}
            editable={isEditing}
            onChange={setEditContent}
            autoFocus={isEditing}
          />
        </div>

        {/* AI Insights */}
        {!isEditing && (
          <AiInsightsPanel
            entryId={entry.id}
            entryContent={stripHtml(entry.content)}
            existingInsights={
              (entry.aiInsights as JournalAiInsights | null) ?? null
            }
          />
        )}
      </div>

      {/* Delete dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar entrada</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Esta acción no se puede deshacer. ¿Estás seguro de que quieres
            eliminar esta entrada?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
