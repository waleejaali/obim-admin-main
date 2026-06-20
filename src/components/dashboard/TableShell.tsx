import { ChevronDown, Search } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  rightAction?: ReactNode;
  search: string;
  onSearch: (v: string) => void;
  entries: number;
  onEntries: (n: number) => void;
}

export function TableShell({ children, rightAction, search, onSearch, entries, onEntries }: Props) {
  return (
    <div className="rounded-2xl bg-[#1f1330] p-5 sm:p-7 shadow-[0_4px_30px_rgba(0,0,0,0.25)]">
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm text-white/80">
            <span>Show</span>
            <div className="relative">
              <select
                value={entries}
                onChange={(e) => onEntries(Number(e.target.value))}
                className="appearance-none rounded-md bg-[#2a1a3d] px-3 py-1.5 pr-7 text-sm text-white outline-none"
              >
                {[10, 25, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/60" />
            </div>
            <span>entries</span>
          </div>
          <div className="relative w-full sm:max-w-md sm:flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
            <input
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search"
              className="w-full rounded-full bg-[#2a1a3d] py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-white/50 outline-none"
            />
          </div>
        </div>
        {rightAction}
      </div>

      <div className="mt-6 overflow-x-auto">{children}</div>

      <div className="mt-6 flex items-center justify-end gap-2 text-sm">
        <button className="text-white/70 hover:text-white">Previous</button>
        {[1, 2, 3].map((p) => (
          <button
            key={p}
            className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-semibold ${
              p === 1
                ? "bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] text-white"
                : "bg-[#2a1a3d] text-white/80 hover:bg-[#37224d]"
            }`}
          >
            {p}
          </button>
        ))}
        <button className="text-white/70 hover:text-white">Next</button>
      </div>
    </div>
  );
}

export function SortHeader({ label }: { label: string }) {
  return (
    <div className="inline-flex cursor-pointer items-center gap-1.5 text-white/80 hover:text-white">
      {label}
      <ChevronDown className="h-3.5 w-3.5 opacity-60" />
    </div>
  );
}

export function CoinBadge({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] text-[10px] font-bold text-white">
        $
      </span>
      {value}
    </span>
  );
}

export function RowActions({ onDelete }: { onDelete?: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <button className="text-white/80 hover:text-white" aria-label="Edit" type="button">
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="m18.5 2.5 3 3L12 15l-4 1 1-4z" />
        </svg>
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="text-[#ef4f6b] hover:brightness-110 disabled:opacity-40"
        aria-label="Delete"
        disabled={!onDelete}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 6h18" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        </svg>
      </button>
    </div>
  );
}
