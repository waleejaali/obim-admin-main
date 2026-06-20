import type { ReactNode } from "react";

export function QueryState({
  loading,
  error,
  isEmpty,
  emptyMessage = "No data found.",
  children,
}: {
  loading: boolean;
  error: Error | null;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: ReactNode;
}) {
  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-sm text-white/60">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-500/10 px-4 py-6 text-center text-sm text-red-200">
        {error.message || "Failed to load data."}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-sm text-white/60">
        {emptyMessage}
      </div>
    );
  }

  return children;
}
