import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  getPrinciples,
  getPrincipleCount,
  getUserDisciplines,
} from "@/lib/data/principles";
import { PrinciplesFeed } from "@/components/principles/principles-feed";
import { PrincipleFilters } from "@/components/principles/principle-filters";
import { BancoSkeleton } from "@/components/principles/banco-skeleton";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { PrincipleFilters as PrincipleFiltersType } from "@/types";

const PAGE_SIZE = 20;

type PageProps = {
  searchParams: Promise<{
    search?: string;
    discipline?: string;
    mode?: string;
    connections?: string;
    offset?: string;
  }>;
};

export default async function BancoPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Banco de Principios
          </h2>
          <p className="mt-2 text-muted-foreground">
            Tu colección personal de principios aprendidos.
          </p>
        </div>
        <Button asChild>
          <Link href="/aprender">Aprender nuevo</Link>
        </Button>
      </div>
      <Separator className="my-6" />
      <Suspense fallback={<BancoSkeleton />}>
        <BancoContent params={params} />
      </Suspense>
    </div>
  );
}

async function BancoContent({
  params,
}: {
  params: {
    search?: string;
    discipline?: string;
    mode?: string;
    connections?: string;
    offset?: string;
  };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const offset = Math.max(0, parseInt(params.offset ?? "0", 10) || 0);

  const filters: PrincipleFiltersType = {};
  if (params.search) filters.search = params.search;
  if (params.discipline) filters.discipline = params.discipline;
  if (params.mode && ["free", "directed"].includes(params.mode)) {
    filters.mode = params.mode as PrincipleFiltersType["mode"];
  }
  if (params.connections === "true") filters.hasConnections = true;

  const [principlesData, totalCount, disciplines] = await Promise.all([
    getPrinciples(user.id, filters, PAGE_SIZE, offset),
    getPrincipleCount(user.id, filters),
    getUserDisciplines(user.id),
  ]);

  const hasMore = offset + principlesData.length < totalCount;
  const hasActiveFilters = !!(
    filters.search ||
    filters.discipline ||
    filters.mode ||
    filters.hasConnections
  );

  return (
    <>
      <PrincipleFilters disciplines={disciplines} />
      <div className="mt-4">
        {totalCount === 0 && !hasActiveFilters && (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Aún no tienes principios guardados. Aprende tu primero.
            </p>
            <Button asChild className="mt-4">
              <Link href="/aprender">Aprender nuevo</Link>
            </Button>
          </div>
        )}

        {totalCount === 0 && hasActiveFilters && (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No se encontraron principios con estos filtros.
            </p>
          </div>
        )}

        {totalCount > 0 && (
          <PrinciplesFeed
            principles={principlesData}
            totalCount={totalCount}
            hasMore={hasMore}
            currentOffset={offset}
            pageSize={PAGE_SIZE}
          />
        )}
      </div>
    </>
  );
}
