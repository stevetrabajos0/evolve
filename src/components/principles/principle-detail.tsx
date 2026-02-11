"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trash2, Pencil, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { DisciplineBadge } from "@/components/learn/discipline-badge";
import { Badge } from "@/components/ui/badge";
import {
  updatePrincipleReflection,
  deletePrinciple,
  deleteConnection,
} from "@/lib/actions/principles";
import type {
  PrincipleWithConnections,
  ConnectionWithDetails,
} from "@/types";

interface PrincipleDetailProps {
  principle: PrincipleWithConnections;
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const ENTITY_TYPE_LABELS: Record<string, string> = {
  principle: "Principio",
  goal: "Objetivo",
  declaration: "Declaración",
  entry: "Entrada",
};

const ENTITY_TYPE_STYLES: Record<string, string> = {
  principle:
    "bg-violet-500/10 text-violet-600 border-violet-500/20",
  goal: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  declaration:
    "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  entry: "bg-amber-500/10 text-amber-600 border-amber-500/20",
};

export function PrincipleDetail({
  principle,
}: PrincipleDetailProps) {
  const [isEditingReflection, setIsEditingReflection] = useState(false);
  const [reflectionText, setReflectionText] = useState(
    principle.reflection ?? ""
  );
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSaveReflection() {
    startTransition(async () => {
      await updatePrincipleReflection(principle.id, reflectionText);
      setIsEditingReflection(false);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      await deletePrinciple(principle.id);
      router.push("/aprender/banco");
    });
  }

  function handleDeleteConnection(connectionId: string) {
    startTransition(async () => {
      await deleteConnection(connectionId);
      router.refresh();
    });
  }

  function startEditingReflection() {
    setReflectionText(principle.reflection ?? "");
    setIsEditingReflection(true);
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/aprender/banco">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Eliminar
          </Button>
        </div>

        {/* Title + metadata */}
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {principle.title}
          </h2>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {formatFullDate(new Date(principle.learnedAt))}
            </span>
            <DisciplineBadge discipline={principle.discipline} />
            <Badge variant="outline" className="text-xs">
              {principle.mode === "free" ? "Libre" : "Dirigido"}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="rounded-lg border p-6">
          <p className="whitespace-pre-wrap leading-relaxed">
            {principle.content}
          </p>
        </div>

        {/* Reflection */}
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">Reflexión</h3>
            {!isEditingReflection && (
              <Button
                variant="ghost"
                size="sm"
                onClick={startEditingReflection}
              >
                <Pencil className="mr-2 h-4 w-4" />
                {principle.reflection ? "Editar" : "Agregar"}
              </Button>
            )}
          </div>
          {isEditingReflection ? (
            <div className="mt-2 space-y-2">
              <Textarea
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Escribe tu reflexión sobre este principio..."
                rows={4}
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditingReflection(false)}
                  disabled={isPending}
                >
                  <X className="mr-1 h-4 w-4" />
                  Cancelar
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveReflection}
                  disabled={isPending}
                >
                  <Check className="mr-1 h-4 w-4" />
                  {isPending ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </div>
          ) : principle.reflection ? (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {principle.reflection}
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground italic">
              Sin reflexión aún.
            </p>
          )}
        </div>

        {/* Connections */}
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">
              Conexiones ({principle.connections.length})
            </h3>
          </div>
          {principle.connections.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground italic">
              Sin conexiones aún.
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              {principle.connections.map((conn) => (
                <ConnectionCard
                  key={conn.id}
                  connection={conn}
                  currentEntityId={principle.id}
                  onDelete={() => handleDeleteConnection(conn.id)}
                  isPending={isPending}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar principio</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Esta acción eliminará el principio y todas sus conexiones. ¿Estás
            seguro?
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

function ConnectionCard({
  connection,
  currentEntityId,
  onDelete,
  isPending,
}: {
  connection: ConnectionWithDetails;
  currentEntityId: string;
  onDelete: () => void;
  isPending: boolean;
}) {
  const isSource = connection.sourceId === currentEntityId;
  const otherType = isSource ? connection.targetType : connection.sourceType;
  const otherName = isSource ? connection.targetName : connection.sourceName;

  return (
    <div className="flex items-start justify-between rounded-lg border p-3">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <Badge
            variant="default"
            className={ENTITY_TYPE_STYLES[otherType] ?? ""}
          >
            {ENTITY_TYPE_LABELS[otherType] ?? otherType}
          </Badge>
          <span className="text-sm font-medium">{otherName}</span>
        </div>
        {connection.synthesis && (
          <p className="mt-1 text-xs text-muted-foreground">
            {connection.synthesis}
          </p>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={onDelete}
        disabled={isPending}
        className="ml-2 shrink-0"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
