"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { EntryCard } from "./entry-card";
import { Button } from "@/components/ui/button";
import type { JournalEntry } from "@/types";

interface EntriesFeedProps {
  entries: JournalEntry[];
  totalCount: number;
  hasMore: boolean;
  currentOffset: number;
  pageSize: number;
}

export function EntriesFeed({
  entries,
  totalCount,
  hasMore,
  currentOffset,
  pageSize,
}: EntriesFeedProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function loadMore() {
    const params = new URLSearchParams(searchParams.toString());
    params.set("offset", String(currentOffset + pageSize));
    router.push(`/escribir?${params.toString()}`);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {totalCount} {totalCount === 1 ? "entrada" : "entradas"}
      </p>
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} />
      ))}
      {hasMore && (
        <div className="pt-2 text-center">
          <Button variant="outline" size="sm" onClick={loadMore}>
            Cargar más
          </Button>
        </div>
      )}
    </div>
  );
}
