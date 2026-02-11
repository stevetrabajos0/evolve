"use client";

import { useState } from "react";
import { Target, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { createGoal } from "@/lib/actions/goals";
import type { GoalFormData } from "@/types";

interface CreateGoalFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  declarations: { id: string; text: string }[];
}

export function CreateGoalForm({
  open,
  onOpenChange,
  declarations,
}: CreateGoalFormProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [type, setType] = useState<"linear" | "exponential" | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<GoalFormData>>({});

  function reset() {
    setStep(1);
    setType(null);
    setFormData({});
  }

  function handleOpenChange(open: boolean) {
    if (!open) reset();
    onOpenChange(open);
  }

  function selectType(t: "linear" | "exponential") {
    setType(t);
    setFormData({ type: t });
    setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!type) return;
    setLoading(true);
    try {
      await createGoal({ ...formData, type } as GoalFormData);
      reset();
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear objetivo</DialogTitle>
          <DialogDescription>
            {step === 1
              ? "¿Qué tipo de objetivo quieres crear?"
              : type === "linear"
                ? "Define tu destino concreto"
                : "Define tu campo de exploración"}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => selectType("linear")}
              className="flex flex-col items-center gap-2 rounded-lg border p-4 text-center transition-colors hover:bg-accent"
            >
              <Target className="h-8 w-8 text-blue-500" />
              <span className="text-sm font-medium">Lineal</span>
              <span className="text-xs text-muted-foreground">
                Destino concreto con métrica y fecha
              </span>
            </button>
            <button
              onClick={() => selectType("exponential")}
              className="flex flex-col items-center gap-2 rounded-lg border p-4 text-center transition-colors hover:bg-accent"
            >
              <Sprout className="h-8 w-8 text-green-500" />
              <span className="text-sm font-medium">Exponencial</span>
              <span className="text-xs text-muted-foreground">
                Campo de exploración con semillas
              </span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {type === "linear" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="destination">Destino</Label>
                  <Input
                    id="destination"
                    placeholder="¿A dónde quieres llegar?"
                    value={formData.destination ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, destination: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="targetDate">Fecha meta</Label>
                    <Input
                      id="targetDate"
                      type="date"
                      value={formData.targetDate ?? ""}
                      onChange={(e) =>
                        setFormData({ ...formData, targetDate: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mainLever">Palanca principal</Label>
                    <Input
                      id="mainLever"
                      placeholder="Tu acción clave"
                      value={formData.mainLever ?? ""}
                      onChange={(e) =>
                        setFormData({ ...formData, mainLever: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="currentMetric">Métrica actual</Label>
                    <Input
                      id="currentMetric"
                      placeholder="Ej: 70kg"
                      value={formData.currentMetric ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          currentMetric: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="targetMetric">Métrica meta</Label>
                    <Input
                      id="targetMetric"
                      placeholder="Ej: 65kg"
                      value={formData.targetMetric ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          targetMetric: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="field">Campo</Label>
                  <Input
                    id="field"
                    placeholder="¿Qué campo quieres explorar?"
                    value={formData.field ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, field: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="seedDescription">
                    Descripción de la semilla
                  </Label>
                  <Textarea
                    id="seedDescription"
                    placeholder="¿Qué tipo de semillas vas a lanzar?"
                    value={formData.seedDescription ?? ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        seedDescription: e.target.value,
                      })
                    }
                    rows={2}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="volumeTarget">Meta de semillas</Label>
                    <Input
                      id="volumeTarget"
                      type="number"
                      min={1}
                      placeholder="Ej: 100"
                      value={formData.volumeTarget ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          volumeTarget: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="commitmentPeriod">
                      Periodo de compromiso
                    </Label>
                    <Input
                      id="commitmentPeriod"
                      placeholder="Ej: 6 meses"
                      value={formData.commitmentPeriod ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          commitmentPeriod: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signalToObserve">Señal a observar</Label>
                  <Input
                    id="signalToObserve"
                    placeholder="¿Qué indicaría que algo crece?"
                    value={formData.signalToObserve ?? ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        signalToObserve: e.target.value,
                      })
                    }
                  />
                </div>
              </>
            )}

            {declarations.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="declarationId">
                  Anclar a declaración (opcional)
                </Label>
                <select
                  id="declarationId"
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  value={formData.declarationId ?? ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      declarationId: e.target.value || null,
                    })
                  }
                >
                  <option value="">Sin ancla</option>
                  {declarations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.text}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
              >
                Atrás
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creando..." : "Crear objetivo"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
