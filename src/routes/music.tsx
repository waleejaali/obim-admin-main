import { useState, useRef, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Plus, MoreVertical, Play, Volume2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader, RowActions } from "@/components/dashboard/TableShell";
import { AddMusicModal } from "@/components/dashboard/AddMusicModal";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount } from "@/lib/format";
import type { MusicTrack } from "@/lib/types";
import { useCollection, useDeleteDocument } from "@/hooks/useFirestore";

export default function MusicPage() {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data = [], isLoading, error } = useCollection<MusicTrack>(COLLECTIONS.music);
  const deleteMusic = useDeleteDocument(COLLECTIONS.music);

  const filtered = filterBySearch(data, search, (s) => [
    s.id,
    s.category,
    s.title,
    s.singer,
  ]);

  return (
    <>
      <Helmet>
        <title>Music — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title={`Music (${formatCount(data.length)})`}>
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
              <Plus className="h-4 w-4" /> Song
            </button>
          }
        >
          <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
            <table className="w-full min-w-[1000px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-sm font-semibold text-white/80">
                  <th className="px-4 py-3">Thumbnail</th>
                  <th className="px-4 py-3">Sound</th>
                  <th className="px-4 py-3">
                    <SortHeader label="Category" />
                  </th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Singer</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, entries).map((s) => (
                  <tr key={s.id} className="bg-[#2a1a3d]/60 text-white/90">
                    <td className="rounded-l-lg px-4 py-3">
                      <DataImage src={s.thumbnailUrl} alt={s.title} className="h-10 w-10 rounded-full object-cover" />
                    </td>
                    <td className="px-4 py-3">
                      {s.audioUrl ? (
                        <AudioPlayer src={s.audioUrl} />
                      ) : (
                        <span className="text-white/50">No audio</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{s.category}</td>
                    <td className="px-4 py-3">{s.title}</td>
                    <td className="px-4 py-3">{s.duration || "—"}</td>
                    <td className="px-4 py-3">{s.singer}</td>
                    <td className="rounded-r-lg px-4 py-3">
                      <RowActions onDelete={() => deleteMusic.mutate(s.id)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </QueryState>
        </TableShell>

        <AddMusicModal
          open={open}
          onClose={() => setOpen(false)}
          onCreated={() => queryClient.invalidateQueries({ queryKey: ["firestore", COLLECTIONS.music] })}
        />
      </DashboardShell>
    </>
  );
}

function AudioPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const a = new Audio(src);
    audioRef.current = a;
    const onTime = () => setCurrent(a.currentTime || 0);
    const onDuration = () => setDuration(a.duration || 0);
    const onEnd = () => setPlaying(false);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onDuration);
    a.addEventListener("ended", onEnd);
    return () => {
      a.pause();
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onDuration);
      a.removeEventListener("ended", onEnd);
    };
  }, [src]);

  const toggle = async () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
      return;
    }
    await a.play();
    setPlaying(true);
  };

  const fmt = (t: number) => {
    if (!isFinite(t) || isNaN(t)) return "0:00";
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const progress = duration ? Math.min(1, current / duration) : 0;

  return (
    <div className="flex w-[260px] items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs text-gray-700">
      <button type="button" onClick={toggle} className="flex h-7 w-7 items-center justify-center rounded-full">
        <Play className={`h-3 w-3 ${playing ? "opacity-60" : "fill-current"}`} />
      </button>
      <span className="text-[10px] text-gray-600">
        {fmt(current)} / {fmt(duration)}
      </span>
      <div className="relative flex-1">
        <div className="h-0.5 w-full bg-gray-300" />
        <div className="absolute left-0 top-0 h-0.5 bg-gray-700" style={{ width: `${progress * 100}%` }} />
      </div>
      <Volume2 className="h-3.5 w-3.5 text-gray-600" />
      <MoreVertical className="h-3.5 w-3.5 text-gray-600" />
    </div>
  );
}
