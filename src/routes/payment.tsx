import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader, RowActions } from "@/components/dashboard/TableShell";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { Flag } from "@/components/dashboard/Flag";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import type { Payment } from "@/lib/types";
import { useCollection, useDeleteDocument } from "@/hooks/useFirestore";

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

export default function PaymentPage() {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const { data = [], isLoading, error } = useCollection<Payment>(COLLECTIONS.payments);
  const deletePayment = useDeleteDocument(COLLECTIONS.payments);

  const filtered = filterBySearch(data, search, (p) => [
    p.id,
    p.userId,
    p.country,
    p.method,
    p.objectId,
    p.amount,
  ]);

  return (
    <>
      <Helmet>
        <title>Payment — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title={`Payment (${formatCount(data.length)})`}>
        <TableShell search={search} onSearch={setSearch} entries={entries} onEntries={setEntries}>
          <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
            <table className="w-full min-w-[1100px] border-separate border-spacing-y-2 text-sm">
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
                      <td className="rounded-r-lg px-4 py-3">
                        <RowActions onDelete={() => deletePayment.mutate(p.id)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </QueryState>
        </TableShell>
      </DashboardShell>
    </>
  );
}
