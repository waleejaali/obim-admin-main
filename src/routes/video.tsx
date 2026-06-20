import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Play } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader, CoinBadge, RowActions } from "@/components/dashboard/TableShell";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import type { VideoItem } from "@/lib/types";
import { useCollection, useDeleteDocument } from "@/hooks/useFirestore";

export default function VideoPage() {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const { data = [], isLoading, error } = useCollection<VideoItem>(COLLECTIONS.videos);
  const deleteVideo = useDeleteDocument(COLLECTIONS.videos);

  const filtered = filterBySearch(data, search, (v) => [
    v.id,
    v.userId,
    v.userName,
    v.description,
  ]);

  return (
    <>
      <Helmet>
        <title>Video — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title={`Video (${formatCount(data.length)})`}>
        <TableShell search={search} onSearch={setSearch} entries={entries} onEntries={setEntries}>
          <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
            <table className="w-full min-w-[1100px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-sm font-semibold text-white/80">
                  <th className="px-4 py-3">User Id</th>
                  <th className="px-4 py-3">Video</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Share</th>
                  <th className="px-4 py-3">Comments</th>
                  <th className="px-4 py-3">Likes</th>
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
                {filtered.slice(0, entries).map((v) => {
                  const created = formatDate(v.createdAt);
                  return (
                    <tr key={v.id} className="bg-[#2a1a3d]/60 text-white/90">
                      <td className="rounded-l-lg px-4 py-3">{v.userId}</td>
                      <td className="px-4 py-3">
                        <div className="relative h-9 w-12">
                          <DataImage
                            src={v.thumbnailUrl}
                            alt={v.description}
                            rounded="md"
                            className="h-9 w-12 object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Play className="h-4 w-4 fill-[#ef4f6b] text-[#ef4f6b]" />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <DataImage src={v.userAvatarUrl} alt={v.userName ?? v.userId} className="h-9 w-9 object-cover" />
                      </td>
                      <td className="px-4 py-3">{v.description}</td>
                      <td className="px-4 py-3">{v.shares}</td>
                      <td className="px-4 py-3">{v.comments}</td>
                      <td className="px-4 py-3">{v.likes}</td>
                      <td className="px-4 py-3">
                        <CoinBadge value={v.reward} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div>{created.date}</div>
                        {created.time ? <div>{created.time}</div> : null}
                      </td>
                      <td className="rounded-r-lg px-4 py-3">
                        <RowActions onDelete={() => deleteVideo.mutate(v.id)} />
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
