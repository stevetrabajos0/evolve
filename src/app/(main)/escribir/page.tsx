import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getJournalEntries } from "@/lib/data/journal";
import { EntriesFeed } from "@/components/journal/entries-feed";
import { FeedSkeleton } from "@/components/journal/journal-skeleton";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function EscribirPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Escribir</h2>
          <p className="mt-2 text-muted-foreground">
            Tu espacio sagrado — piensa primero, categoriza después.
          </p>
        </div>
        <Button asChild>
          <Link href="/escribir/nueva">
            <Plus className="mr-2 h-4 w-4" />
            Nueva entrada
          </Link>
        </Button>
      </div>
      <Separator className="my-6" />
      <Suspense fallback={<FeedSkeleton />}>
        <EntriesFeedContent />
      </Suspense>
    </div>
  );
}

async function EntriesFeedContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const entries = await getJournalEntries(user.id);

  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Aún no tienes entradas. Escribe tu primera reflexión.
        </p>
        <Button asChild className="mt-4">
          <Link href="/escribir/nueva">
            <Plus className="mr-2 h-4 w-4" />
            Nueva entrada
          </Link>
        </Button>
      </div>
    );
  }

  return <EntriesFeed entries={entries} />;
}
