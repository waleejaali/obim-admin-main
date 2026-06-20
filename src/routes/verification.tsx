import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Check, X } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader } from "@/components/dashboard/TableShell";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import type { VerificationRequest, VerificationStatus } from "@/lib/types";
import { useCollection, useDeleteDocument, useUpdateDocument } from "@/hooks/useFirestore";

function StatusPill({ s }: { s: VerificationStatus }) {
  const cls =
    s === "Completes"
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

export default function VerificationPage() {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const { data = [], isLoading, error } = useCollection<VerificationRequest>(
    COLLECTIONS.verificationRequests,
  );
  const updateRequest = useUpdateDocument<VerificationRequest>(COLLECTIONS.verificationRequests);
  const deleteRequest = useDeleteDocument(COLLECTIONS.verificationRequests);

  const filtered = filterBySearch(data, search, (r) => [
    r.id,
    r.userId,
    r.username,
    r.name,
    r.address,
    r.status,
  ]);

  return (
    <>
      <Helmet>
        <title>Verification Requests — OBIM LIVE</title>
        <meta name="description" content="Review and manage user verification requests" />
      </Helmet>
      <DashboardShell title={`Verification Requests (${formatCount(data.length)})`}>
        <TableShell search={search} onSearch={setSearch} entries={entries} onEntries={setEntries}>
          <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
            <table className="w-full min-w-[1000px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-sm font-semibold text-white/80">
                  <th className="px-4 py-3">Face Id</th>
                  <th className="px-4 py-3">Document Id</th>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">User Id</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">
                    <SortHeader label="Address" />
                  </th>
                  <th className="px-4 py-3">
                    <SortHeader label="Created date" />
                  </th>
                  <th className="px-4 py-3">
                    <SortHeader label="Status" />
                  </th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, entries).map((r) => {
                  const created = formatDate(r.createdAt);
                  return (
                    <tr key={r.id} className="bg-[#2a1a3d]/60 text-white/90">
                      <td className="rounded-l-lg px-4 py-3">
                        <DataImage
                          src={r.faceImageUrl}
                          alt={r.username}
                          className="h-9 w-9 object-cover"
                          rounded="md"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <DataImage
                          src={r.documentImageUrl}
                          alt={`${r.username} document`}
                          className="h-9 w-9 object-cover"
                          rounded="md"
                        />
                      </td>
                      <td className="px-4 py-3">{r.username}</td>
                      <td className="px-4 py-3">{r.userId}</td>
                      <td className="px-4 py-3">{r.name}</td>
                      <td className="px-4 py-3">{r.address}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {created.time ? `${created.date} ${created.time}` : created.date}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill s={r.status} />
                      </td>
                      <td className="rounded-r-lg px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateRequest.mutate({ id: r.id, data: { status: "Completes" } })
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#22c55e] text-white"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRequest.mutate(r.id)}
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
    </>
  );
}
