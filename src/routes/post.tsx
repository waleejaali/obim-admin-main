import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader, CoinBadge, RowActions } from "@/components/dashboard/TableShell";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import type { PostItem } from "@/lib/types";
import { useCollection, useDeleteDocument } from "@/hooks/useFirestore";

export default function PostPage() {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const { data = [], isLoading, error } = useCollection<PostItem>(COLLECTIONS.posts);
  const deletePost = useDeleteDocument(COLLECTIONS.posts);

  const filtered = filterBySearch(data, search, (p) => [
    p.id,
    p.userId,
    p.userName,
    p.description,
    ...(p.tags ?? []),
  ]);

  return (
    <>
      <Helmet>
        <title>Post — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title={`Post (${formatCount(data.length)})`}>
        <TableShell search={search} onSearch={setSearch} entries={entries} onEntries={setEntries}>
          <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
            <table className="w-full min-w-[1100px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-sm font-semibold text-white/80">
                  <th className="px-4 py-3">User Id</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Post</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Share</th>
                  <th className="px-4 py-3">Comments</th>
                  <th className="px-4 py-3">Likes</th>
                  <th className="px-4 py-3">Tags</th>
                  <th className="px-4 py-3">
                    <SortHeader label="Reward" />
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
                      <td className="rounded-l-lg px-4 py-3">{p.userId}</td>
                      <td className="px-4 py-3">
                        <DataImage src={p.userAvatarUrl} alt={p.userName ?? p.userId} className="h-9 w-9 object-cover" />
                      </td>
                      <td className="px-4 py-3">
                        <DataImage src={p.imageUrl} alt={p.description} rounded="md" className="h-9 w-9 object-cover" />
                      </td>
                      <td className="px-4 py-3">{p.description}</td>
                      <td className="px-4 py-3">{p.shares}</td>
                      <td className="px-4 py-3">{p.comments}</td>
                      <td className="px-4 py-3">{p.likes}</td>
                      <td className="px-4 py-3">{(p.tags ?? []).join(", ") || "—"}</td>
                      <td className="px-4 py-3">
                        <CoinBadge value={p.reward} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div>{created.date}</div>
                        {created.time ? <div>{created.time}</div> : null}
                      </td>
                      <td className="rounded-r-lg px-4 py-3">
                        <RowActions onDelete={() => deletePost.mutate(p.id)} />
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
