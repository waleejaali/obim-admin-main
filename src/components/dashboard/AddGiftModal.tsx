import { useState, useRef, useEffect } from "react";
import { X, Upload, ImageIcon, Music2, ChevronDown } from "lucide-react";
import { COLLECTIONS } from "@/lib/collections";
import { createDocument } from "@/lib/firestore-service";
import { buildStoragePath, uploadFile } from "@/lib/storage-service";

const categories = ["All Gift", "New", "Store"];

export function AddGiftModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [coins, setCoins] = useState("");
  const [catOpen, setCatOpen] = useState(false);
  const [pngFile, setPngFile] = useState<File | null>(null);
  const [svgaFile, setSvgaFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setName("");
      setCategory("");
      setCoins("");
      setCatOpen(false);
      setPngFile(null);
      setSvgaFile(null);
      setAudioFile(null);
      setError("");
    }
  }, [open]);

  if (!open) return null;

  const handleAdd = async () => {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!category) {
      setError("Category is required.");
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
      let svgaUrl: string | undefined;
      let audioUrl: string | undefined;
      if (pngFile) {
        imageUrl = await uploadFile(buildStoragePath("gifts/images", pngFile), pngFile);
      }
      if (svgaFile) {
        svgaUrl = await uploadFile(buildStoragePath("gifts/svga", svgaFile), svgaFile);
      }
      if (audioFile) {
        audioUrl = await uploadFile(buildStoragePath("gifts/audio", audioFile), audioFile);
      }
      await createDocument(COLLECTIONS.gifts, {
        name: name.trim(),
        category,
        coins: coinsNum,
        imageUrl: imageUrl ?? "",
        svgaUrl: svgaUrl ?? "",
        audioUrl: audioUrl ?? "",
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add gift.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-[#231535] p-7 shadow-2xl">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold text-white">Add new gift</h3>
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
          <Field label="Name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Give a name to the gift"
              className="w-full rounded-lg bg-[#1a0f24] px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </Field>

          <Field label="Category">
            <div className="relative">
              <button
                onClick={() => setCatOpen((v) => !v)}
                className="flex w-full items-center justify-between rounded-lg bg-[#1a0f24] px-4 py-3 text-sm text-white/80 outline-none"
              >
                <span className={category ? "text-white" : "text-white/50"}>
                  {category || "Select"}
                </span>
                <ChevronDown className={`h-4 w-4 transition ${catOpen ? "rotate-180" : ""}`} />
              </button>
              {catOpen && (
                <div className="absolute left-0 right-0 top-full z-10 mt-2 space-y-2 rounded-lg bg-[#1a0f24] p-2 shadow-xl">
                  {categories.map((c) => {
                    const selected = c === category;
                    return (
                      <button
                        key={c}
                        onClick={() => {
                          setCategory(c);
                          setCatOpen(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-md bg-[#2a1a3d] px-4 py-3 text-sm text-white/80 hover:bg-[#37224d]"
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border ${selected ? "border-[#f59e0b]" : "border-white/40"}`}
                        >
                          {selected && <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />}
                        </span>
                        {c}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </Field>

          <Field label="Coins">
            <div className="relative">
              <span className="absolute left-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] text-[10px] font-bold text-white">
                $
              </span>
              <input
                value={coins}
                onChange={(e) => setCoins(e.target.value)}
                placeholder="Coins needed to send the gift"
                className="w-full rounded-lg bg-[#1a0f24] py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/40 outline-none"
              />
            </div>
          </Field>

          <div>
            <p className="mb-3 text-sm font-medium text-white">Upload Files</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <UploadCard
                  solid
                  accept="image/*"
                  icon={<ImageIcon className="h-7 w-7 text-[#ef4f6b]" />}
                  label="Upload PNG"
                  onFile={setPngFile}
                />
                <UploadCard
                  solid
                  accept="image/*,.svga"
                  icon={<SvgaIcon />}
                  label="Upload SVGA"
                  onFile={setSvgaFile}
                />
              </div>
              <UploadCard
                icon={<Music2 className="h-10 w-10 text-white/80" />}
                label="Upload Music"
                accept="audio/*"
                tall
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <label className="mt-3 w-20 shrink-0 text-sm text-white">
        <span className="text-[#ef4f6b]">*</span>
        {label}
      </label>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function UploadCard({
  icon,
  label,
  solid,
  tall,
  accept,
  onFile,
}: {
  icon: React.ReactNode;
  label: string;
  solid?: boolean;
  tall?: boolean;
  accept?: string;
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
        accept={accept || "image/*"}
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
        className={`flex w-full flex-col items-center justify-center gap-3 rounded-xl py-6 text-sm font-medium ${
          tall ? "h-full" : ""
        } ${solid ? "bg-[#2d1a3d] text-[#ef4f6b]" : "border-2 border-dashed border-white/20 text-white/80"}`}
      >
        {preview ? (
          accept?.includes("audio") ? (
            <audio src={preview} controls className="w-full px-2" />
          ) : (
            <img src={preview} alt="preview" className="max-h-36 w-full rounded object-contain" />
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

function SvgaIcon() {
  return (
    <div className="flex h-8 w-7 items-center justify-center rounded bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] text-[9px] font-bold text-white">
      SVGA
    </div>
  );
}
