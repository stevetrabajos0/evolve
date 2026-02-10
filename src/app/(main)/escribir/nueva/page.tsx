import { NewEntryForm } from "@/components/journal/new-entry-form";

export default function NuevaEntradaPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-2xl font-bold tracking-tight">Nueva entrada</h2>
      <p className="mt-2 text-muted-foreground">
        Escribe lo que necesites — piensa primero, categoriza después.
      </p>
      <div className="mt-6">
        <NewEntryForm />
      </div>
    </div>
  );
}
