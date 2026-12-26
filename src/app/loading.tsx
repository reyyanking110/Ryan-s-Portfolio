import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-[min(1120px,calc(100%-2rem))] space-y-8 py-16" aria-busy="true">
      <span className="sr-only">Loading page…</span>
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-16 w-2/3 max-w-xl" />
      <Skeleton className="h-6 w-1/3" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
