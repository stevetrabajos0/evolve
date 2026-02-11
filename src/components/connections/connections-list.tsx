"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EntityTypeBadge } from "./entity-type-badge";
import type { ConnectionWithDetails } from "@/types";

interface ConnectionsListProps {
  connections: ConnectionWithDetails[];
  currentEntityId: string;
  onDelete: (connectionId: string) => void;
  isPending?: boolean;
}

export function ConnectionsList({
  connections,
  currentEntityId,
  onDelete,
  isPending = false,
}: ConnectionsListProps) {
  if (connections.length === 0) {
    return (
      <p className="text-sm text-muted-foreground italic">
        Sin conexiones aún.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {connections.map((conn) => {
        const isSource = conn.sourceId === currentEntityId;
        const otherType = isSource ? conn.targetType : conn.sourceType;
        const otherName = isSource ? conn.targetName : conn.sourceName;

        return (
          <div
            key={conn.id}
            className="flex items-start justify-between rounded-lg border p-3"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <EntityTypeBadge type={otherType} />
                <span className="text-sm font-medium">{otherName}</span>
              </div>
              {conn.synthesis && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {conn.synthesis}
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(conn.id)}
              disabled={isPending}
              className="ml-2 shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
