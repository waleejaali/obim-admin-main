import { useState, useRef, useEffect } from "react";
import { X, Upload, Music2, ImageIcon } from "lucide-react";
import { buildStoragePath, uploadFile } from "@/lib/storage-service";
import { COLLECTIONS } from "@/lib/collections";
import { createDocument } from "@/lib/firestore-service";

export function AddMusicModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}) {
  const [title, setTitle] = useState("");
  const [singer, setSinger] = useState("");
  const [category, setCategory] = useState("");
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setTitle("");
      setSinger("");
      setCategory("");
      setThumbFile(null);
      setAudioFile(null);
      setError("");
    }
  }, [open]);

  if (!open) return null;

  const handleAdd = async () => {
    if (!title.trim() || !singer.trim()) {
      setError("Title and singer are required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      let thumbnailUrl: string | undefined;
      let audioUrl: string | undefined;
      if (thumbFile) {
        thumbnailUrl = await uploadFile(buildStoragePath("music/thumbnails", thumbFile), thumbFile);
      }
      if (audioFile) {
        audioUrl = await uploadFile(buildStoragePath("music/audio", audioFile), audioFile);
      }
      await createDocument(COLLECTIONS.music, {
        title: title.trim(),
        singer: singer.trim(),
        category: category.trim() || "General",
        thumbnailUrl: thumbnailUrl ?? "",
        audioUrl: audioUrl ?? "",
        duration: "",
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add song.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-[#231535] p-7 shadow-2xl">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold text-white">Add new song</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3a2750] text-white/80 hover:bg-[#4a3260]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}

        <div className="mt-6 space-y-4">
          <Field label="Title" value={title} onChange={setTitle} />
          <Field label="Singer" value={singer} onChange={setSinger} />
          <Field label="Category" value={category} onChange={setCategory} />

          <div>
            <p className="mb-3 text-sm font-medium text-white">Upload Files</p>
            <div className="grid grid-cols-2 gap-4">
              <UploadCard
                solid
                tall
                accept="image/*"
                icon={<ImageIcon className="h-7 w-7 text-[#ef4f6b]" />}
                label="Thumbnail"
                onFile={setThumbFile}
              />
              <UploadCard
                tall
                accept="audio/*"
                icon={<Music2 className="h-7 w-7 text-white/80" />}
                label="Upload Song"
                onFile={setAudioFile}
              />
            </div>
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

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <label className="w-20 shrink-0 text-sm text-white">
        <span className="text-[#ef4f6b]">*</span>
        {label}
      </label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 rounded-lg bg-[#1a0f24] px-4 py-3 text-sm text-white/80 outline-none focus:ring-2 focus:ring-white/10"
      />
    </div>
  );
}

function UploadCard({
  icon,
  label,
  solid,
  accept,
  tall,
  onFile,
}: {
  icon: React.ReactNode;
  label: string;
  solid?: boolean;
  accept?: string;
  tall?: boolean;
  onFile: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept || "image/*,audio/*"}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          onFile(file);
          setPreview(URL.createObjectURL(file));
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`flex ${tall ? "h-40 w-full" : "aspect-square"} flex-col items-center justify-center gap-3 rounded-xl text-sm font-medium ${
          solid
            ? "bg-[#2d1a3d] text-[#ef4f6b]"
            : "border-2 border-dashed border-white/20 text-white/80"
        }`}
      >
        {preview ? (
          accept?.includes("audio") ? (
            <audio src={preview} controls className="w-full px-2" />
          ) : (
            <img src={preview} alt="preview" className="h-full w-full rounded object-cover" />
          )
        ) : (
          <>
            {icon}
            <span className="flex items-center gap-1.5">
              <Upload className="h-3.5 w-3.5" />
              {label}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
