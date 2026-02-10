"use client";

import { useRef, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createDeclaration } from "@/lib/actions/declarations";

interface AddDeclarationFormProps {
  onClose: () => void;
  defaultType?: "nuclear" | "character" | "behavior";
}

export function AddDeclarationForm({
  onClose,
  defaultType,
}: AddDeclarationFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await createDeclaration(formData);
      formRef.current?.reset();
      onClose();
    });
  }

  return (
    <form ref={formRef} action={handleSubmit} className="space-y-3 rounded-lg border p-4">
      <Input
        name="text"
        placeholder="Ej: Soy disciplinado con mi cuerpo"
        required
        autoFocus
      />

      {!defaultType && (
        <div className="flex gap-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm has-[:checked]:border-blue-500 has-[:checked]:bg-blue-500/10">
            <input
              type="radio"
              name="type"
              value="character"
              defaultChecked
              className="sr-only"
            />
            Carácter
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm has-[:checked]:border-green-500 has-[:checked]:bg-green-500/10">
            <input
              type="radio"
              name="type"
              value="behavior"
              className="sr-only"
            />
            Conducta
          </label>
        </div>
      )}

      {defaultType && <input type="hidden" name="type" value={defaultType} />}

      <Input
        name="minimumVote"
        placeholder="Voto mínimo: qué cuenta como cumplir (opcional)"
      />

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
