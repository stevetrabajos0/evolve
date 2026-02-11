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
import { abandonGoal } from "@/lib/actions/goals";
import type { Goal } from "@/types";

interface AbandonGoalDialogProps {
  goal: Goal;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasWaitlistOfType: boolean;
}

export function AbandonGoalDialog({
  goal,
  open,
  onOpenChange,
  hasWaitlistOfType,
}: AbandonGoalDialogProps) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await abandonGoal(goal.id, reason);
      setReason("");
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Abandonar objetivo</DialogTitle>
          <DialogDescription>
            {goal.type === "linear" ? goal.destination : goal.field}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="¿Por qué abandonas este objetivo?"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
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
            variant="destructive"
            onClick={handleSubmit}
            disabled={loading || !reason.trim()}
          >
            {loading ? "Abandonando..." : "Abandonar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
