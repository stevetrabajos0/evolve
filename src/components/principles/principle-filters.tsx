"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Link2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MODE_OPTIONS = [
  { value: "", label: "Todos los modos" },
  { value: "free", label: "Libre" },
  { value: "directed", label: "Dirigido" },
] as const;

interface PrincipleFiltersProps {
  disciplines: string[];
}

export function PrincipleFilters({ disciplines }: PrincipleFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") ?? "";
  const currentDiscipline = searchParams.get("discipline") ?? "";
  const currentMode = searchParams.get("mode") ?? "";
  const currentConnections = searchParams.get("connections") === "true";

  const [searchValue, setSearchValue] = useState(currentSearch);

  useEffect(() => {
    setSearchValue(currentSearch);
  }, [currentSearch]);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      params.delete("offset");

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }

      const qs = params.toString();
      router.push(qs ? `/aprender/banco?${qs}` : "/aprender/banco");
    },
    [router, searchParams]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== currentSearch) {
        updateParams({ search: searchValue || null });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue, currentSearch, updateParams]);

  const hasActiveFilters =
    currentSearch || currentDiscipline || currentMode || currentConnections;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative min-w-[200px] flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar principios..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Discipline filter */}
      <select
        value={currentDiscipline}
        onChange={(e) => updateParams({ discipline: e.target.value || null })}
        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <option value="">Todas las disciplinas</option>
        {disciplines.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>

      {/* Mode filter */}
      <select
        value={currentMode}
        onChange={(e) => updateParams({ mode: e.target.value || null })}
        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {MODE_OPTIONS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>

      {/* Connections toggle */}
      <Button
        variant={currentConnections ? "default" : "outline"}
        size="sm"
        onClick={() =>
          updateParams({ connections: currentConnections ? null : "true" })
        }
        className={cn(
          "gap-1.5",
          currentConnections &&
            "bg-violet-500 text-white hover:bg-violet-600"
        )}
      >
        <Link2 className="h-4 w-4" />
        Con conexiones
      </Button>

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            updateParams({
              search: null,
              discipline: null,
              mode: null,
              connections: null,
            })
          }
        >
          <X className="mr-1 h-4 w-4" />
          Limpiar
        </Button>
      )}
    </div>
  );
}
