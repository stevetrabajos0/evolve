"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Star, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ENTRY_TYPES = [
  { value: "", label: "Todos los tipos" },
  { value: "reflection", label: "Reflexión" },
  { value: "idea", label: "Idea" },
  { value: "vent", label: "Desahogo" },
  { value: "essay", label: "Ensayo" },
  { value: "question", label: "Pregunta" },
] as const;

export function EntryFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") ?? "";
  const currentType = searchParams.get("type") ?? "";
  const currentAnchors = searchParams.get("anchors") === "true";

  const [searchValue, setSearchValue] = useState(currentSearch);

  // Sync local search state with URL
  useEffect(() => {
    setSearchValue(currentSearch);
  }, [currentSearch]);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      // Always reset offset when filters change
      params.delete("offset");

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }

      const qs = params.toString();
      router.push(qs ? `/escribir?${qs}` : "/escribir");
    },
    [router, searchParams]
  );

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== currentSearch) {
        updateParams({ search: searchValue || null });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchValue, currentSearch, updateParams]);

  const hasActiveFilters = currentSearch || currentType || currentAnchors;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar en entradas..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Type filter */}
      <select
        value={currentType}
        onChange={(e) => updateParams({ type: e.target.value || null })}
        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none"
      >
        {ENTRY_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      {/* Anchors toggle */}
      <Button
        variant={currentAnchors ? "default" : "outline"}
        size="sm"
        onClick={() =>
          updateParams({ anchors: currentAnchors ? null : "true" })
        }
        className={cn(
          "gap-1.5",
          currentAnchors && "bg-amber-500 hover:bg-amber-600 text-white"
        )}
      >
        <Star className={cn("h-4 w-4", currentAnchors && "fill-white")} />
        Anclas
      </Button>

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            updateParams({ search: null, type: null, anchors: null })
          }
        >
          <X className="mr-1 h-4 w-4" />
          Limpiar
        </Button>
      )}
    </div>
  );
}
