import type { ReactNode } from "react";

interface StatCardProps {
  value: string;
  label: string;
  icon: ReactNode;
}

export function StatCard({ value, label, icon }: StatCardProps) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/5 bg-[#1f1330] px-6 py-7 shadow-[0_4px_20px_rgba(0,0,0,0.25)] transition hover:border-white/10">
      <div className="min-w-0">
        <p className="text-3xl font-extrabold leading-tight text-white sm:text-[34px]">{value}</p>
        <p className="mt-2 text-sm text-white/60">{label}</p>
      </div>
      <div className="ml-4 flex h-14 w-14 shrink-0 items-center justify-center">{icon}</div>
    </div>
  );
}
