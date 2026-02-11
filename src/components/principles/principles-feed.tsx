"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { PrincipleFeedCard } from "./principle-feed-card";
import { Button } from "@/components/ui/button";
import type { Principle } from "@/types";

interface PrinciplesFeedProps {
  principles: (Principle & { connectionCount: number })[];
  totalCount: number;
  hasMore: boolean;
  currentOffset: number;
  pageSize: number;
}

export function PrinciplesFeed({
  principles,
  totalCount,
  hasMore,
  currentOffset,
  pageSize,
}: PrinciplesFeedProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function loadMore() {
    const params = new URLSearchParams(searchParams.toString());
    params.set("offset", String(currentOffset + pageSize));
    router.push(`/aprender/banco?${params.toString()}`);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {totalCount} {totalCount === 1 ? "principio" : "principios"}
      </p>
      {principles.map((principle) => (
        <PrincipleFeedCard key={principle.id} principle={principle} />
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
