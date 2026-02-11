"use client";

import { useState } from "react";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NuclearDeclaration } from "./nuclear-declaration";
import { DeclarationsList } from "./declarations-list";
import { AddDeclarationForm } from "./add-declaration-form";
import { ContextSummary } from "./context-summary";
import { AiInsight } from "./ai-insight";
import { ProactiveInsights } from "./proactive-insights";
import { GoalsPreview } from "./goals-preview";
import { PrinciplesPreview } from "./principles-preview";
import { LeaksSection } from "./leaks-section";
import { MorningRoutine } from "./morning-routine";
import { NightRoutine } from "./night-routine";
import type { SelfPortraitData } from "@/types";

type RoutineMode = "none" | "morning" | "night";

interface SelfPortraitProps {
  data: SelfPortraitData;
}

export function SelfPortrait({ data }: SelfPortraitProps) {
  const [showNuclearForm, setShowNuclearForm] = useState(false);
  const [routineMode, setRoutineMode] = useState<RoutineMode>("none");

  const allDeclarations = data.declarations;
  const nonNuclearDeclarations = allDeclarations.filter(
    (d) => d.type !== "nuclear"
  );

  // Routine modes show a focused view
  if (routineMode === "morning") {
    return (
      <MorningRoutine
        declarations={allDeclarations}
        onDone={() => setRoutineMode("none")}
      />
    );
  }

  if (routineMode === "night") {
    return (
      <NightRoutine
        declarations={allDeclarations}
        onDone={() => setRoutineMode("none")}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Routine Buttons */}
      <section className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setRoutineMode("morning")}
          className="gap-1.5"
        >
          <Sun className="h-4 w-4 text-amber-500" />
          Rutina matutina
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setRoutineMode("night")}
          className="gap-1.5"
        >
          <Moon className="h-4 w-4 text-indigo-400" />
          Rutina nocturna
        </Button>
      </section>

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

      {/* Proactive Insights */}
      <section>
        <ProactiveInsights totalEntries={data.context.totalEntries} />
      </section>

      {/* Goals Preview */}
      <section>
        <GoalsPreview goals={data.goals} hasWaitlist={data.hasWaitlist} />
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
