import { useState, useRef, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Plus, X, ImageIcon, Upload } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TableShell, SortHeader, RowActions } from "@/components/dashboard/TableShell";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import { createDocument } from "@/lib/firestore-service";
import { buildStoragePath, uploadFile } from "@/lib/storage-service";
import type { Announcement } from "@/lib/types";
import { useCollection, useDeleteDocument } from "@/hooks/useFirestore";

export default function AnnouncementPage() {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data = [], isLoading, error } = useCollection<Announcement>(COLLECTIONS.announcements);
  const deleteAnnouncement = useDeleteDocument(COLLECTIONS.announcements);

  const filtered = filterBySearch(data, search, (a) => [a.id, a.title, a.description]);

  return (
    <>
      <Helmet>
        <title>Announcement — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title={`Announcement (${formatCount(data.length)})`}>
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
              <Plus className="h-4 w-4" /> Announcement
            </button>
          }
        >
          <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
            <table className="w-full min-w-[1000px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-sm font-semibold text-white/80">
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">
                    <SortHeader label="Images" />
                  </th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">
                    <SortHeader label="Views" />
                  </th>
                  <th className="px-4 py-3">
                    <SortHeader label="Created at" />
                  </th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, entries).map((a, i) => {
                  const created = formatDate(a.createdAt);
                  return (
                    <tr key={a.id} className="bg-[#2a1a3d]/60 text-white/90">
                      <td className="rounded-l-lg px-4 py-3">{i + 1}</td>
                      <td className="px-4 py-3">
                        <DataImage src={a.imageUrl} alt={a.title} rounded="md" className="h-10 w-10 object-cover" />
                      </td>
                      <td className="px-4 py-3">{a.title}</td>
                      <td className="px-4 py-3 text-white/80">{a.description}</td>
                      <td className="px-4 py-3">{a.views}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div>{created.date}</div>
                        {created.time ? <div>{created.time}</div> : null}
                      </td>
                      <td className="rounded-r-lg px-4 py-3">
                        <RowActions onDelete={() => deleteAnnouncement.mutate(a.id)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </QueryState>
        </TableShell>

        <AddAnnouncementModal
          open={open}
          onClose={() => setOpen(false)}
          onCreated={() => queryClient.invalidateQueries({ queryKey: ["firestore", COLLECTIONS.announcements] })}
        />
      </DashboardShell>
    </>
  );
}

function AddAnnouncementModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setTitle("");
      setDescription("");
      setImageFile(null);
      setPreview(null);
      setError("");
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (!open) return null;

  const handleAdd = async () => {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      let imageUrl: string | undefined;
      if (imageFile) {
        imageUrl = await uploadFile(buildStoragePath("announcements/images", imageFile), imageFile);
      }
      await createDocument(COLLECTIONS.announcements, {
        title: title.trim(),
        description: description.trim(),
        imageUrl: imageUrl ?? "",
        views: 0,
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add announcement.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-[#231535] p-7 shadow-2xl">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold text-white">Add announcements</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3a2750] text-white/80 hover:bg-[#4a3260]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}

        <div className="mt-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-white">
              <span className="text-[#ef4f6b]">*</span>Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="write title on an announcements"
              className="mt-2 w-full rounded-lg bg-[#2a1a3d] px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white">
              <span className="text-[#ef4f6b]">*</span>Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="write detail about your announcement"
              className="mt-2 w-full resize-none rounded-lg bg-[#2a1a3d] px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Upload file</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImageFile(file);
                setPreview(URL.createObjectURL(file));
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-2 flex h-40 w-full flex-col items-center justify-center gap-3 rounded-xl bg-[#2d1a3d] text-[#ef4f6b]"
            >
              {preview ? (
                <img src={preview} alt="Selected preview" className="h-40 w-full rounded-xl object-cover" />
              ) : (
                <>
                  <ImageIcon className="h-10 w-10" />
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Upload className="h-3.5 w-3.5" /> Upload image
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#ef4f6b] py-3 text-sm font-semibold text-[#ef4f6b] hover:bg-[#ef4f6b]/10"
          >
            Cancel
          </button>
          <button
            onClick={handleAdd}
            disabled={submitting}
            className="rounded-xl bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? "Adding..." : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
}
