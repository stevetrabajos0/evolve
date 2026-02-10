import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getJournalEntry } from "@/lib/data/journal";
import { EntryDetail } from "@/components/journal/entry-detail";
import { EntryDetailSkeleton } from "@/components/journal/journal-skeleton";

interface EntryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EntryPage({ params }: EntryPageProps) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<EntryDetailSkeleton />}>
        <EntryDetailContent id={id} />
      </Suspense>
    </div>
  );
}

async function EntryDetailContent({ id }: { id: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const entry = await getJournalEntry(user.id, id);
  if (!entry) notFound();

  return <EntryDetail entry={entry} />;
}
