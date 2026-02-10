import { EntryCard } from "./entry-card";
import type { JournalEntry } from "@/types";

interface EntriesFeedProps {
  entries: JournalEntry[];
}

export function EntriesFeed({ entries }: EntriesFeedProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {entries.length} {entries.length === 1 ? "entrada" : "entradas"}
      </p>
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
