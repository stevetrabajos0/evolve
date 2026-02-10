"use client";

import { useState } from "react";
import { NuclearDeclaration } from "./nuclear-declaration";
import { DeclarationsList } from "./declarations-list";
import { AddDeclarationForm } from "./add-declaration-form";
import type { SelfPortraitData } from "@/types";

interface SelfPortraitProps {
  data: SelfPortraitData;
}

export function SelfPortrait({ data }: SelfPortraitProps) {
  const [showNuclearForm, setShowNuclearForm] = useState(false);

  const nonNuclearDeclarations = data.declarations.filter(
    (d) => d.type !== "nuclear"
  );

  return (
    <div className="space-y-8">
      {/* Nuclear Declaration */}
      <section>
        <NuclearDeclaration
          declaration={data.nuclearDeclaration}
          onCreateClick={() => setShowNuclearForm(true)}
        />
        {showNuclearForm && !data.nuclearDeclaration && (
          <div className="mt-4">
            <AddDeclarationForm
              onClose={() => setShowNuclearForm(false)}
              defaultType="nuclear"
            />
          </div>
        )}
      </section>

      {/* Declarations */}
      <section>
        <DeclarationsList declarations={nonNuclearDeclarations} />
      </section>

      {/* Placeholder sections for Phase 3+ */}
      <section className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        Contexto, objetivos, principios y fugas — próximas fases
      </section>
    </div>
  );
}
