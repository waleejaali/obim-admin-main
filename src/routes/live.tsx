import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Plus, X, Eye, Ban, PhoneOff } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader, CoinBadge } from "@/components/dashboard/TableShell";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { Flag } from "@/components/dashboard/Flag";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import type { LiveSession } from "@/lib/types";
import { useCollection, useUpdateDocument } from "@/hooks/useFirestore";

export default function LivePage() {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [restrictFor, setRestrictFor] = useState<string | null>(null);
  const [previewFor, setPreviewFor] = useState<LiveSession | null>(null);
  const { data = [], isLoading, error } = useCollection<LiveSession>(COLLECTIONS.liveSessions);
  const updateSession = useUpdateDocument<LiveSession>(COLLECTIONS.liveSessions);

  const liveSessions = data.filter((s) => s.status === "live");
  const filtered = filterBySearch(liveSessions, search, (r) => [
    r.id,
    r.userId,
    r.username,
    r.country,
    r.roomTitle,
    r.hashtag,
    r.type,
    r.language,
  ]);

  const handleEndStream = (session: LiveSession) => {
    updateSession.mutate({ id: session.id, data: { status: "ended" } });
  };

  const handleRestrict = (sessionId: string, restriction: string) => {
    updateSession.mutate({ id: sessionId, data: { restriction } });
    setRestrictFor(null);
  };

  return (
    <>
      <Helmet>
        <title>Live streaming — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title={`Live streaming (${formatCount(liveSessions.length)})`}>
        <TableShell
          search={search}
          onSearch={setSearch}
          entries={entries}
          onEntries={setEntries}
          rightAction={
            <button className="flex items-center gap-2 rounded-lg bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110">
              <Plus className="h-4 w-4" /> Gift
            </button>
          }
        >
          <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
            <table className="w-full min-w-[1100px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-sm font-semibold text-white/80">
                  <th className="px-4 py-3">Id</th>
                  <th className="px-4 py-3">Live</th>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">Country</th>
                  <th className="px-4 py-3">Room Title</th>
                  <th className="px-4 py-3">Hashtag</th>
                  <th className="px-4 py-3">
                    <SortHeader label="Coins" />
                  </th>
                  <th className="px-4 py-3">
                    <SortHeader label="Type" />
                  </th>
                  <th className="px-4 py-3">
                    <SortHeader label="Views" />
                  </th>
                  <th className="px-4 py-3">
                    <SortHeader label="Language" />
                  </th>
                  <th className="px-4 py-3">
                    <SortHeader label="Created at" />
                  </th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, entries).map((r) => {
                  const created = formatDate(r.createdAt);
                  return (
                    <tr key={r.id} className="bg-[#2a1a3d]/60 text-white/90">
                      <td className="rounded-l-lg px-4 py-3">{r.id}</td>
                      <td className="px-4 py-3">
                        <DataImage
                          src={r.thumbnailUrl}
                          alt={r.username}
                          className="h-10 w-10 object-cover"
                          rounded="md"
                        />
                      </td>
                      <td className="px-4 py-3">{r.username}</td>
                      <td className="px-4 py-3">
                        <Flag code={r.country} />
                      </td>
                      <td className="px-4 py-3">{r.roomTitle}</td>
                      <td className="px-4 py-3">{r.hashtag}</td>
                      <td className="px-4 py-3">
                        <CoinBadge value={r.coins} />
                      </td>
                      <td className="px-4 py-3">
                        {r.type === "Subscribers" ? (
                          <span className="rounded-md bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-3 py-1 text-xs font-semibold text-white">
                            Subscribers
                          </span>
                        ) : (
                          <span className="rounded-md bg-[#3a2750] px-3 py-1 text-xs font-semibold text-white/90">
                            {r.type || "Public"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">{r.views}</td>
                      <td className="px-4 py-3">{r.language}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div>{created.date}</div>
                        {created.time ? <div>{created.time}</div> : null}
                      </td>
                      <td className="rounded-r-lg px-4 py-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPreviewFor(r)}
                            className="text-[#ef4f6b] hover:brightness-110"
                            aria-label="View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRestrictFor(r.id)}
                            className="text-emerald-400 hover:brightness-110"
                            aria-label="Restrict"
                          >
                            <Ban className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEndStream(r)}
                            className="text-[#ef4f6b] hover:brightness-110"
                            aria-label="End"
                          >
                            <PhoneOff className="h-4 w-4" />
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

        <RestrictAccessModal
          open={restrictFor !== null}
          onClose={() => setRestrictFor(null)}
          onSelect={(restriction) => {
            if (restrictFor) handleRestrict(restrictFor, restriction);
          }}
        />
        <LivePreviewModal
          open={previewFor !== null}
          session={previewFor}
          onClose={() => setPreviewFor(null)}
        />
      </DashboardShell>
    </>
  );
}

function LivePreviewModal({
  open,
  session,
  onClose,
}: {
  open: boolean;
  session: LiveSession | null;
  onClose: () => void;
}) {
  if (!open || !session) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-gradient-to-br from-[#3a0d14] to-[#1a0a0e] shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-black/80 hover:bg-white/90"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="relative aspect-[9/16] w-full bg-black">
          {session.streamUrl ? (
            <video
              src={session.streamUrl}
              controls
              className="h-full w-full object-cover"
              poster={session.thumbnailUrl}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#601018] via-[#3a0810] to-[#1a0a0e]">
              <DataImage
                src={session.thumbnailUrl}
                alt={session.username}
                className="h-full w-full object-cover opacity-60"
                rounded="none"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RestrictAccessModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (restriction: string) => void;
}) {
  if (!open) return null;
  const options = ["1h", "2h", "1 day", "1 week", "1 month", "Forever"];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-[#231535] p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-md bg-[#3a2750] text-white/80 hover:bg-[#4a3260]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] text-2xl">
            ⏱
          </div>
          <h3 className="text-lg font-semibold text-white">Restrict access</h3>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => onSelect(o)}
              className="rounded-md bg-[#2a1a3d] px-4 py-2 text-sm text-white/90 hover:bg-[#37224d]"
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
