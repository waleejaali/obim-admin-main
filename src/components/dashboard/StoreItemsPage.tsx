import { useState, useRef, useEffect } from "react";
import { Plus, X, Upload, ImageIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "./DashboardShell";
import { TableShell, SortHeader, CoinBadge, RowActions } from "./TableShell";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch, formatCount, formatDate } from "@/lib/format";
import { createDocument } from "@/lib/firestore-service";
import { buildStoragePath, uploadFile } from "@/lib/storage-service";
import type { StoreItem, StoreItemType } from "@/lib/types";
import { useCollection, useDeleteDocument } from "@/hooks/useFirestore";

const KIND_TO_TYPE: Record<"Avatar" | "Badge" | "Room Décor", StoreItemType> = {
  Avatar: "avatar",
  Badge: "badge",
  "Room Décor": "roomDecor",
};

export function StoreItemsPage({ kind }: { kind: "Avatar" | "Badge" | "Room Décor" }) {
  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const itemType = KIND_TO_TYPE[kind];
  const { data = [], isLoading, error } = useCollection<StoreItem>(COLLECTIONS.storeItems);
  const deleteItem = useDeleteDocument(COLLECTIONS.storeItems);

  const typedItems = data.filter((item) => item.type === itemType);
  const filtered = filterBySearch(typedItems, search, (item) => [item.id, item.name]);

  return (
    <DashboardShell title={`${kind} (${formatCount(typedItems.length)})`}>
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
            <Plus className="h-4 w-4" /> {kind}
          </button>
        }
      >
        <QueryState loading={isLoading} error={error} isEmpty={filtered.length === 0}>
          <table className="w-full min-w-[900px] border-separate border-spacing-y-2 text-sm">
            <thead>
              <tr className="text-left text-sm font-semibold text-white/80">
                <th className="px-4 py-3">Object Id</th>
                <th className="px-4 py-3">{kind}</th>
                <th className="px-4 py-3">Name</th>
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
              {filtered.slice(0, entries).map((item) => {
                const created = formatDate(item.createdAt);
                return (
                  <tr key={item.id} className="bg-[#2a1a3d]/60 text-white/90">
                    <td className="rounded-l-lg px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3">
                      <DataImage src={item.imageUrl} alt={item.name} className="h-9 w-9 object-cover" />
                    </td>
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3">
                      <CoinBadge value={item.coins} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {created.time ? `${created.date} ${created.time}` : created.date}
                    </td>
                    <td className="rounded-r-lg px-4 py-3">
                      <RowActions onDelete={() => deleteItem.mutate(item.id)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </QueryState>
      </TableShell>

      <AddItemModal
        open={open}
        onClose={() => setOpen(false)}
        kind={kind}
        type={itemType}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ["firestore", COLLECTIONS.storeItems] })}
      />
    </DashboardShell>
  );
}

function AddItemModal({
  open,
  onClose,
  kind,
  type,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  kind: string;
  type: StoreItemType;
  onCreated?: () => void;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState("");
  const [coins, setCoins] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setName("");
      setCoins("");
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
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    const coinsNum = Number(coins);
    if (!coins || Number.isNaN(coinsNum) || coinsNum < 0) {
      setError("Valid coins amount is required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      let imageUrl: string | undefined;
      if (imageFile) {
        imageUrl = await uploadFile(buildStoragePath(`storeItems/${type}`, imageFile), imageFile);
      }
      await createDocument(COLLECTIONS.storeItems, {
        type,
        name: name.trim(),
        coins: coinsNum,
        imageUrl: imageUrl ?? "",
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add item.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-[#231535] p-7 shadow-2xl">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold text-white">Add new {kind.toLowerCase()}</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3a2750] text-white/80 hover:bg-[#4a3260]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}

        <div className="mt-6 space-y-4">
          <Row label="Name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Give a name to the ${kind.toLowerCase()}`}
              className="w-full rounded-lg bg-[#1a0f24] px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </Row>
          <Row label="Coins">
            <div className="relative">
              <span className="absolute left-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] text-[10px] font-bold text-white">
                $
              </span>
              <input
                value={coins}
                onChange={(e) => setCoins(e.target.value)}
                placeholder={`Coins needed to send the ${kind.toLowerCase()}`}
                className="w-full rounded-lg bg-[#1a0f24] py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/40 outline-none"
              />
            </div>
          </Row>
          <div>
            <p className="mb-3 text-sm font-medium text-white">Upload Files</p>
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
              className="flex h-40 w-full flex-col items-center justify-center gap-3 rounded-xl bg-[#2d1a3d] text-[#ef4f6b]"
            >
              {preview ? (
                <img src={preview} alt="Selected preview" className="h-40 w-full rounded-xl object-cover" />
              ) : (
                <>
                  <ImageIcon className="h-10 w-10" />
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Upload className="h-3.5 w-3.5" /> Upload {kind}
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <label className="w-20 shrink-0 text-sm text-white">
        <span className="text-[#ef4f6b]">*</span>
        {label}
      </label>
      <div className="flex-1">{children}</div>
    </div>
  );
}
