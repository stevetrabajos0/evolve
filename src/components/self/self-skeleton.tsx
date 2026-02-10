import { Skeleton } from "@/components/ui/skeleton";

export function SelfSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      {/* Nuclear declaration */}
      <div className="flex flex-col items-center gap-2 py-6">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
      </div>

      {/* Declarations list */}
      <div className="space-y-3">
        <Skeleton className="h-5 w-32" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border p-4">
            <Skeleton className="h-6 w-6 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/4" />
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder sections */}
      <div className="space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </div>
    </div>
  );
}
