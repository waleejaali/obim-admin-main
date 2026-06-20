import { useState } from "react";
import { Check, X } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader } from "@/components/dashboard/TableShell";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { Flag } from "@/components/dashboard/Flag";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import type { Payout, PayoutStatus } from "@/lib/types";
import { useCollection, useDeleteDocument, useUpdateDocument } from "@/hooks/useFirestore";

function MethodBadge({ m }: { m: string }) {
  const map: Record<string, string> = {
    stripe: "bg-[#6772e5] text-white",
    venmo: "bg-white text-[#3D95CE]",
    paypal: "bg-[#003087] text-white",
  };
  const label = m === "paypal" ? "PayPal" : m;
  return (
    <span
      className={`inline-block min-w-[58px] rounded px-2 py-1 text-center text-[11px] font-bold ${map[m] ?? "bg-[#4a3a5e] text-white"}`}
    >
      {label}
    </span>
  );
}

function StatusPill({ s }: { s: PayoutStatus }) {
  const cls =
    s === "Processing"
      ? "bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] text-white"
      : s === "Completes"
        ? "bg-gradient-to-b from-[#3fd96b] to-[#16a34a] text-white"
        : "bg-[#4a3a5e] text-white/90";
  return (
    <span
      className={`inline-block min-w-[88px] rounded-md px-3 py-1.5 text-center text-xs font-semibold ${cls}`}
    >
      {s}
    </span>
  );
}

export function PayoutView({ variant }: { variant: "pending" | "processing" }) {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const statusFilter: PayoutStatus = variant === "pending" ? "Pending" : "Processing";
  const { data = [], isLoading, error } = useCollection<Payout>(COLLECTIONS.payouts);
  const updatePayout = useUpdateDocument<Payout>(COLLECTIONS.payouts);
  const deletePayout = useDeleteDocument(COLLECTIONS.payouts);

  const scoped = data.filter((p) => p.status === statusFilter);
  const filtered = filterBySearch(scoped, search, (p) => [
    p.id,
    p.userId,
    p.country,
    p.method,
    p.objectId,
    p.amount,
    p.status,
  ]);
  const title =
    variant === "pending"
      ? `Payout Pending (${formatCount(scoped.length)})`
      : `Payout Processing (${formatCount(scoped.length)})`;

  const handleApprove = (payout: Payout) => {
    const nextStatus: PayoutStatus = variant === "pending" ? "Processing" : "Completes";
    updatePayout.mutate({ id: payout.id, data: { status: nextStatus } });
  };

  return (
    <DashboardShell title={title}>
      <TableShell search={search} onSearch={setSearch} entries={entries} onEntries={setEntries}>
        <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
          <table className="w-full table-auto border-separate border-spacing-y-2 text-sm">
            <thead>
              <tr className="text-left text-sm font-semibold text-white/80">
                <th className="px-4 py-3">Trans Id</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">User Id</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">
                  <SortHeader label="Object Id" />
                </th>
                <th className="px-4 py-3">
                  <SortHeader label="Amount" />
                </th>
                <th className="px-4 py-3">
                  <SortHeader label="Created at" />
                </th>
                <th className="px-4 py-3">
                  <SortHeader label="Status" />
                </th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, entries).map((p) => {
                const created = formatDate(p.createdAt);
                return (
                  <tr key={p.id} className="bg-[#2a1a3d]/60 text-white/90">
                    <td className="rounded-l-lg px-4 py-3">{p.id}</td>
                    <td className="px-4 py-3">
                      <DataImage src={p.userAvatarUrl} alt="" className="h-9 w-9 object-cover" />
                    </td>
                    <td className="px-4 py-3">{p.userId}</td>
                    <td className="px-4 py-3">
                      <Flag code={p.country} />
                    </td>
                    <td className="px-4 py-3">
                      <MethodBadge m={p.method} />
                    </td>
                    <td className="px-4 py-3">{p.objectId}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-[#22c55e]">$</span> {p.amount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div>{created.date}</div>
                      {created.time ? <div>{created.time}</div> : null}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill s={p.status} />
                    </td>
                    <td className="rounded-r-lg px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleApprove(p)}
                          className={`flex h-7 w-7 items-center justify-center rounded-md text-white ${
                            variant === "pending" ? "bg-[#22c55e]" : "bg-[#4a3a5e] text-white/80"
                          }`}
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePayout.mutate(p.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ef4444] text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </QueryState>
      </TableShell>
    </DashboardShell>
  );
}
