"use client";

import { useState } from "react";
import { Shield, Zap } from "lucide-react";
import { DeclarationCard } from "./declaration-card";
import { AddDeclarationForm } from "./add-declaration-form";
import { EmptyState } from "./empty-state";
import { Button } from "@/components/ui/button";
import type { DeclarationWithVote } from "@/types";

interface DeclarationsListProps {
  declarations: DeclarationWithVote[];
}

export function DeclarationsList({ declarations }: DeclarationsListProps) {
  const [showForm, setShowForm] = useState(false);

  const characterDecls = declarations.filter((d) => d.type === "character");
  const behaviorDecls = declarations.filter((d) => d.type === "behavior");
  const hasDeclarations = characterDecls.length > 0 || behaviorDecls.length > 0;

  if (!hasDeclarations && !showForm) {
    return (
      <EmptyState
        icon={<Shield className="h-8 w-8" />}
        message="Agrega declaraciones de carácter y conducta para definir quién eres."
        actionLabel="Agregar declaración"
        onAction={() => setShowForm(true)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {characterDecls.length > 0 && (
        <div className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Shield className="h-4 w-4" />
            Carácter
          </h3>
          {characterDecls.map((d) => (
            <DeclarationCard key={d.id} declaration={d} />
          ))}
        </div>
      )}

      {behaviorDecls.length > 0 && (
        <div className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Zap className="h-4 w-4" />
            Conducta
          </h3>
          {behaviorDecls.map((d) => (
            <DeclarationCard key={d.id} declaration={d} />
          ))}
        </div>
      )}

      {showForm ? (
        <AddDeclarationForm onClose={() => setShowForm(false)} />
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => setShowForm(true)}
        >
          + Agregar declaración
        </Button>
      )}
    </div>
  );
}
