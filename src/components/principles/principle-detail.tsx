"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trash2, Pencil, Check, X, Link2 } from "lucide-react";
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
import { ConnectionsList } from "@/components/connections/connections-list";
import { ConnectionCreator } from "@/components/connections/connection-creator";
import {
  updatePrincipleReflection,
  deletePrinciple,
  deleteConnection,
} from "@/lib/actions/principles";
import type {
  PrincipleWithConnections,
  ConnectableEntities,
} from "@/types";

interface PrincipleDetailProps {
  principle: PrincipleWithConnections;
  connectableEntities: ConnectableEntities;
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}


export function PrincipleDetail({
  principle,
  connectableEntities,
}: PrincipleDetailProps) {
  const [isEditingReflection, setIsEditingReflection] = useState(false);
  const [reflectionText, setReflectionText] = useState(
    principle.reflection ?? ""
  );
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showConnectionCreator, setShowConnectionCreator] = useState(false);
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowConnectionCreator(true)}
            >
              <Link2 className="mr-2 h-4 w-4" />
              Agregar
            </Button>
          </div>
          <div className="mt-2">
            <ConnectionsList
              connections={principle.connections}
              currentEntityId={principle.id}
              onDelete={handleDeleteConnection}
              isPending={isPending}
            />
          </div>
        </div>
      </div>

      {/* Connection creator */}
      <ConnectionCreator
        sourceType="principle"
        sourceId={principle.id}
        entities={connectableEntities}
        open={showConnectionCreator}
        onOpenChange={setShowConnectionCreator}
        onCreated={() => router.refresh()}
      />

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

