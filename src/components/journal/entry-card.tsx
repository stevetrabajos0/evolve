import Link from "next/link";
import { stripHtml, truncate } from "@/lib/utils";
import type { JournalEntry } from "@/types";

interface EntryCardProps {
  entry: JournalEntry;
}

function formatRelativeDate(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const entryDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor(
    (today.getTime() - entryDay.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: now.getFullYear() !== date.getFullYear() ? "numeric" : undefined,
  });
}

export function EntryCard({ entry }: EntryCardProps) {
  const preview = truncate(stripHtml(entry.content), 150);

  return (
    <Link
      href={`/escribir/${entry.id}`}
      className="block rounded-lg border p-4 transition-colors hover:bg-muted/30"
    >
      <p className="text-sm leading-relaxed">{preview}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        {formatRelativeDate(new Date(entry.createdAt))}
      </p>
    </Link>
  );
}
