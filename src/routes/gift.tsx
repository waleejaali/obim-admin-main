import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader, CoinBadge, RowActions } from "@/components/dashboard/TableShell";
import { AddGiftModal } from "@/components/dashboard/AddGiftModal";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import type { GiftItem } from "@/lib/types";
import { useCollection, useDeleteDocument } from "@/hooks/useFirestore";

export default function GiftPage() {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data = [], isLoading, error } = useCollection<GiftItem>(COLLECTIONS.gifts);
  const deleteGift = useDeleteDocument(COLLECTIONS.gifts);

  const filtered = filterBySearch(data, search, (g) => [g.id, g.name, g.category]);

  return (
    <>
      <Helmet>
        <title>Gift — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title={`Gift (${formatCount(data.length)})`}>
        <TableShell
          search={search}
          onSearch={setSearch}
          entries={entries}
          onEntries={setEntries}
          rightAction={
            <button
              onClick={() => setOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
            >
              <Plus className="h-4 w-4" /> Gift
            </button>
          }
        >
          <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
            <table className="w-full min-w-[1000px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-sm font-semibold text-white/80">
                  <th className="px-4 py-3">Object Id</th>
                  <th className="px-4 py-3">Gift</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">
                    <SortHeader label="Coin" />
                  </th>
                  <th className="px-4 py-3">
                    <SortHeader label="Created at" />
                  </th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, entries).map((g) => {
                  const created = formatDate(g.createdAt);
                  return (
                    <tr key={g.id} className="bg-[#2a1a3d]/60 text-white/90">
                      <td className="rounded-l-lg px-4 py-3">{g.id}</td>
                      <td className="px-4 py-3">
                        <DataImage src={g.imageUrl} alt={g.name} rounded="md" className="h-9 w-9 object-cover" />
                      </td>
                      <td className="px-4 py-3">{g.name}</td>
                      <td className="px-4 py-3">
                        {g.category === "New" ? (
                          <span className="inline-block rounded-md bg-gradient-to-b from-[#3fd96b] to-[#16a34a] px-4 py-1.5 text-xs font-semibold text-white">
                            New
                          </span>
                        ) : (
                          <span className="inline-block rounded-md bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-4 py-1.5 text-xs font-semibold text-white">
                            {g.category || "All Gift"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <CoinBadge value={g.coins} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div>{created.date}</div>
                        {created.time ? <div>{created.time}</div> : null}
                      </td>
                      <td className="rounded-r-lg px-4 py-3">
                        <RowActions onDelete={() => deleteGift.mutate(g.id)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </QueryState>
        </TableShell>

        <AddGiftModal
          open={open}
          onClose={() => setOpen(false)}
          onCreated={() => queryClient.invalidateQueries({ queryKey: ["firestore", COLLECTIONS.gifts] })}
        />
      </DashboardShell>
    </>
  );
}
