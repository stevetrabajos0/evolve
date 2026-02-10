import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  getFilteredJournalEntries,
  getFilteredJournalEntryCount,
} from "@/lib/data/journal";
import { EntriesFeed } from "@/components/journal/entries-feed";
import { EntryFilters } from "@/components/journal/entry-filters";
import { FeedSkeleton } from "@/components/journal/journal-skeleton";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { JournalFilters } from "@/types";

const PAGE_SIZE = 20;

type PageProps = {
  searchParams: Promise<{
    search?: string;
    type?: string;
    anchors?: string;
    offset?: string;
  }>;
};

export default async function EscribirPage({ searchParams }: PageProps) {
  const params = await searchParams;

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
      <EntryFilters />
      <div className="mt-4">
        <Suspense fallback={<FeedSkeleton />}>
          <EntriesFeedContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function EntriesFeedContent({
  params,
}: {
  params: {
    search?: string;
    type?: string;
    anchors?: string;
    offset?: string;
  };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const offset = Math.max(0, parseInt(params.offset ?? "0", 10) || 0);

  const filters: JournalFilters = {};
  if (params.search) filters.search = params.search;
  if (
    params.type &&
    ["reflection", "idea", "vent", "essay", "question"].includes(params.type)
  ) {
    filters.type = params.type as JournalFilters["type"];
  }
  if (params.anchors === "true") filters.anchorsOnly = true;

  const [entries, totalCount] = await Promise.all([
    getFilteredJournalEntries(user.id, filters, PAGE_SIZE, offset),
    getFilteredJournalEntryCount(user.id, filters),
  ]);

  const hasMore = offset + entries.length < totalCount;
  const hasActiveFilters = !!(
    filters.search ||
    filters.type ||
    filters.anchorsOnly
  );

  if (totalCount === 0 && !hasActiveFilters) {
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

  if (totalCount === 0 && hasActiveFilters) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">
          No se encontraron entradas con estos filtros.
        </p>
      </div>
    );
  }

  return (
    <EntriesFeed
      entries={entries}
      totalCount={totalCount}
      hasMore={hasMore}
      currentOffset={offset}
      pageSize={PAGE_SIZE}
    />
  );
}
