import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPrinciple, getConnectableEntities } from "@/lib/data/principles";
import { PrincipleDetail } from "@/components/principles/principle-detail";
import { PrincipleDetailSkeleton } from "@/components/principles/banco-skeleton";

interface PrinciplePageProps {
  params: Promise<{ id: string }>;
}

export default async function PrinciplePage({ params }: PrinciplePageProps) {
  const { id } = await params;

  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<PrincipleDetailSkeleton />}>
        <PrincipleDetailContent id={id} />
      </Suspense>
    </div>
  );
}

async function PrincipleDetailContent({ id }: { id: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [principle, connectableEntities] = await Promise.all([
    getPrinciple(user.id, id),
    getConnectableEntities(user.id),
  ]);

  if (!principle) notFound();

  return (
    <PrincipleDetail
      principle={principle}
      connectableEntities={connectableEntities}
    />
  );
}
