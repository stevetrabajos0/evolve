"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { JournalEditor } from "@/components/editor/journal-editor";
import { createEntry } from "@/lib/actions/entries";

export function NewEntryForm() {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (content && content !== "<p></p>") {
        e.preventDefault();
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [content]);

  function handleSave() {
    if (!content || content === "<p></p>") return;
    startTransition(async () => {
      const id = await createEntry(content);
      router.push(`/escribir/${id}?new=true`);
    });
  }

  return (
    <div className="space-y-4">
      <JournalEditor onChange={setContent} autoFocus />
      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" onClick={() => router.push("/escribir")}>
          Cancelar
        </Button>
        <Button
          onClick={handleSave}
          disabled={isPending || !content || content === "<p></p>"}
        >
          {isPending ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </div>
  );
}
