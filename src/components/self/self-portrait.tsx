"use client";

import { useState } from "react";
import { NuclearDeclaration } from "./nuclear-declaration";
import { DeclarationsList } from "./declarations-list";
import { AddDeclarationForm } from "./add-declaration-form";
import { ContextSummary } from "./context-summary";
import { AiInsight } from "./ai-insight";
import { GoalsPreview } from "./goals-preview";
import { PrinciplesPreview } from "./principles-preview";
import { LeaksSection } from "./leaks-section";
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

      {/* Declarations with vote toggles */}
      <section>
        <DeclarationsList declarations={nonNuclearDeclarations} />
      </section>

      {/* Context Summary */}
      <section>
        <ContextSummary context={data.context} />
      </section>

      {/* AI Insight */}
      <section>
        <AiInsight />
      </section>

      {/* Goals Preview */}
      <section>
        <GoalsPreview goals={data.goals} />
      </section>

      {/* Principles Preview */}
      <section>
        <PrinciplesPreview principles={data.recentPrinciples} />
      </section>

      {/* Leaks */}
      <section>
        <LeaksSection leaks={data.leaks} />
      </section>
    </div>
  );
}
