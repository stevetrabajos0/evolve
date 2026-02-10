"use client";

import { useState, useTransition } from "react";
import { ChevronDown, ChevronRight, Droplets, Plus, Eye, EyeOff, Pencil, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { createLeak, updateLeak, toggleLeakActive } from "@/lib/actions/leaks";
import type { Leak } from "@/types";

interface LeaksSectionProps {
  leaks: Leak[];
}

export function LeaksSection({ leaks }: LeaksSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <button className="flex w-full items-center gap-2 rounded-lg p-2 text-left transition-colors hover:bg-muted/50">
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
          <Droplets className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">
            Fugas activas
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {leaks.length}
          </span>
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 space-y-2 pl-2">
          {leaks.length === 0 && !showAddForm && (
            <p className="py-2 text-center text-xs text-muted-foreground">
              No tienes fugas activas. Eso es bueno.
            </p>
          )}
          {leaks.map((leak) => (
            <LeakCard key={leak.id} leak={leak} />
          ))}
          {showAddForm ? (
            <AddLeakForm onClose={() => setShowAddForm(false)} />
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs"
              onClick={() => setShowAddForm(true)}
            >
              <Plus className="mr-1 h-3 w-3" />
              Agregar fuga
            </Button>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function LeakCard({ leak }: { leak: Leak }) {
  const [isEditing, setIsEditing] = useState(false);
  const [description, setDescription] = useState(leak.description);
  const [friction, setFriction] = useState(leak.friction ?? "");
  const [effectiveness, setEffectiveness] = useState(leak.effectiveness ?? "");
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      await updateLeak(leak.id, {
        description: description.trim(),
        friction: friction.trim(),
        effectiveness: effectiveness.trim(),
      });
      setIsEditing(false);
    });
  }

  function handleCancel() {
    setDescription(leak.description);
    setFriction(leak.friction ?? "");
    setEffectiveness(leak.effectiveness ?? "");
    setIsEditing(false);
  }

  function handleToggleActive() {
    startTransition(async () => {
      await toggleLeakActive(leak.id);
    });
  }

  if (isEditing) {
    return (
      <div className="space-y-2 rounded-lg border p-3">
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descripción de la fuga"
          className="w-full border-b border-muted-foreground/20 bg-transparent text-sm outline-none focus:border-muted-foreground/50"
        />
        <input
          type="text"
          value={friction}
          onChange={(e) => setFriction(e.target.value)}
          placeholder="Fricción diseñada"
          className="w-full border-b border-muted-foreground/20 bg-transparent text-xs outline-none focus:border-muted-foreground/50"
        />
        <input
          type="text"
          value={effectiveness}
          onChange={(e) => setEffectiveness(e.target.value)}
          placeholder="Efectividad"
          className="w-full border-b border-muted-foreground/20 bg-transparent text-xs outline-none focus:border-muted-foreground/50"
        />
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="h-7 px-2 text-xs"
          >
            <X className="mr-1 h-3 w-3" />
            Cancelar
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isPending || !description.trim()}
            className="h-7 px-2 text-xs"
          >
            <Check className="mr-1 h-3 w-3" />
            Guardar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-2 rounded-lg border p-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm">{leak.description}</p>
        {leak.friction && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            Fricción: {leak.friction}
          </p>
        )}
        {leak.effectiveness && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            Efectividad: {leak.effectiveness}
          </p>
        )}
      </div>
      <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={() => setIsEditing(true)}
          className="rounded p-1 text-muted-foreground hover:bg-muted"
          aria-label="Editar"
        >
          <Pencil className="h-3 w-3" />
        </button>
        <button
          onClick={handleToggleActive}
          className="rounded p-1 text-muted-foreground hover:bg-muted"
          aria-label={leak.isActive ? "Desactivar" : "Activar"}
        >
          {leak.isActive ? (
            <EyeOff className="h-3 w-3" />
          ) : (
            <Eye className="h-3 w-3" />
          )}
        </button>
      </div>
    </div>
  );
}

function AddLeakForm({ onClose }: { onClose: () => void }) {
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    const description = formData.get("description") as string;
    if (!description?.trim()) return;
    startTransition(async () => {
      await createLeak(formData);
      onClose();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-2 rounded-lg border p-3">
      <input
        name="description"
        type="text"
        placeholder="¿Qué te sabotea?"
        autoFocus
        className="w-full border-b border-muted-foreground/20 bg-transparent text-sm outline-none focus:border-muted-foreground/50"
      />
      <input
        name="friction"
        type="text"
        placeholder="Fricción diseñada (opcional)"
        className="w-full border-b border-muted-foreground/20 bg-transparent text-xs outline-none focus:border-muted-foreground/50"
      />
      <div className="flex justify-end gap-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-7 px-2 text-xs"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isPending}
          className="h-7 px-2 text-xs"
        >
          {isPending ? "Guardando..." : "Agregar"}
        </Button>
      </div>
    </form>
  );
}
