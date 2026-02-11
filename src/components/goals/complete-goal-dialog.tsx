"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { completeGoal } from "@/lib/actions/goals";
import type { Goal } from "@/types";

interface CompleteGoalDialogProps {
  goal: Goal;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasWaitlistOfType: boolean;
}

export function CompleteGoalDialog({
  goal,
  open,
  onOpenChange,
  hasWaitlistOfType,
}: CompleteGoalDialogProps) {
  const [learning, setLearning] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await completeGoal(goal.id, learning);
      setLearning("");
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Completar objetivo</DialogTitle>
          <DialogDescription>
            {goal.type === "linear" ? goal.destination : goal.field}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="¿Qué aprendiste?"
          value={learning}
          onChange={(e) => setLearning(e.target.value)}
          rows={3}
        />
        {hasWaitlistOfType && (
          <p className="text-xs text-muted-foreground">
            El siguiente objetivo en la cola de espera será promovido
            automáticamente.
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || !learning.trim()}
          >
            {loading ? "Completando..." : "Completar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
