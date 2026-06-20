import { useState, useRef, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { X, ImageIcon, Upload } from "lucide-react";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  updateProfile,
} from "firebase/auth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DataImage } from "@/components/shared/DataImage";
import { useAuth } from "@/contexts/AuthContext";
import { useUpdateDocument } from "@/hooks/useFirestore";
import { COLLECTIONS } from "@/lib/collections";
import { auth } from "@/lib/firebase";
import { buildStoragePath, uploadFile } from "@/lib/storage-service";

export default function ProfilePage() {
  const { user } = useAuth();
  const updateAdmin = useUpdateDocument<{ name?: string; email?: string; avatarUrl?: string }>(
    COLLECTIONS.admins,
  );

  const [pwdOpen, setPwdOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [infoError, setInfoError] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [infoSuccess, setInfoSuccess] = useState("");

  useEffect(() => {
    if (!user) return;
    setName(user.displayName ?? "");
    setEmail(user.email ?? "");
  }, [user]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleSaveInfo = async () => {
    if (!user || !name.trim()) {
      setInfoError("Name is required.");
      return;
    }
    setSavingInfo(true);
    setInfoError("");
    setInfoSuccess("");
    try {
      await updateProfile(user, { displayName: name.trim() });
      if (user.uid) {
        await updateAdmin.mutateAsync({
          id: user.uid,
          data: { name: name.trim(), email: user.email ?? email },
        });
      }
      setInfoSuccess("Profile updated.");
    } catch (err) {
      setInfoError(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSavingInfo(false);
    }
  };

  const handleSaveAvatar = async () => {
    if (!user || !avatarFile) {
      setAvatarError("Select an image to upload.");
      return;
    }
    setSavingAvatar(true);
    setAvatarError("");
    try {
      const photoURL = await uploadFile(
        buildStoragePath("admins/avatars", avatarFile),
        avatarFile,
      );
      await updateProfile(user, { photoURL });
      if (user.uid) {
        await updateAdmin.mutateAsync({
          id: user.uid,
          data: { avatarUrl: photoURL },
        });
      }
      setAvatarFile(null);
      if (preview) URL.revokeObjectURL(preview);
      setPreview(null);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : "Failed to update profile image.");
    } finally {
      setSavingAvatar(false);
    }
  };

  const avatarSrc = preview ?? user?.photoURL;

  return (
    <>
      <Helmet>
        <title>Profile — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title="Profile">
        <div className="pt-2">
          <h1 className="text-2xl font-semibold text-white">Profile</h1>
          <div className="mt-4 h-px bg-gradient-to-r from-[#ef4f6b] via-[#ef4f6b]/40 to-transparent" />

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <section className="rounded-2xl bg-[#1f1330] p-7 shadow-[0_4px_30px_rgba(0,0,0,0.25)]">
              <h2 className="text-lg font-semibold text-white">Admin Information</h2>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="text-sm text-white">
                    <span className="text-[#ef4f6b]">*</span>Name
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 w-full rounded-lg bg-[#2a1a3d] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm text-white">
                    <span className="text-[#ef4f6b]">*</span>Email
                  </label>
                  <input
                    value={email}
                    readOnly
                    className="mt-2 w-full rounded-lg bg-[#2a1a3d] px-4 py-3 text-sm text-white/70 outline-none"
                  />
                </div>
              </div>
              {infoError ? <p className="mt-4 text-sm text-red-400">{infoError}</p> : null}
              {infoSuccess ? <p className="mt-4 text-sm text-emerald-400">{infoSuccess}</p> : null}
              <div className="mt-6 flex items-center justify-between">
                <button
                  onClick={() => setPwdOpen(true)}
                  className="text-sm font-medium text-[#ef4f6b] hover:underline"
                >
                  Update password?
                </button>
                <button
                  onClick={() => void handleSaveInfo()}
                  disabled={savingInfo}
                  className="rounded-xl bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-10 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
                >
                  {savingInfo ? "Saving..." : "Edit"}
                </button>
              </div>
            </section>

            <section className="rounded-2xl bg-[#1f1330] p-7 shadow-[0_4px_30px_rgba(0,0,0,0.25)]">
              <h2 className="text-lg font-semibold text-white">Profile Image</h2>
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
                }}
                className="mt-5 flex h-44 w-full cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-xl bg-[#2d1a3d] text-[#ef4f6b]"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (preview) URL.revokeObjectURL(preview);
                      setAvatarFile(file);
                      setPreview(URL.createObjectURL(file));
                      setAvatarError("");
                    }
                  }}
                />
                {avatarSrc ? (
                  <DataImage
                    src={avatarSrc}
                    alt="Profile"
                    rounded="none"
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <>
                    <ImageIcon className="h-12 w-12" />
                    <span className="flex items-center gap-1.5 text-sm font-medium">
                      <Upload className="h-3.5 w-3.5" /> Upload
                    </span>
                  </>
                )}
              </div>
              {avatarError ? <p className="mt-3 text-sm text-red-400">{avatarError}</p> : null}
              <button
                onClick={() => void handleSaveAvatar()}
                disabled={savingAvatar || !avatarFile}
                className="mt-5 w-full rounded-xl bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
              >
                {savingAvatar ? "Saving..." : "Edit"}
              </button>
            </section>
          </div>
        </div>

        <UpdatePasswordModal open={pwdOpen} onClose={() => setPwdOpen(false)} email={email} />
      </DashboardShell>
    </>
  );
}

function UpdatePasswordModal({
  open,
  onClose,
  email,
}: {
  open: boolean;
  onClose: () => void;
  email: string;
}) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser?.email) {
      setError("You must be signed in to update your password.");
      return;
    }
    if (!oldPassword || !newPassword) {
      setError("Old and new passwords are required.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const credential = EmailAuthProvider.credential(currentUser.email, oldPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
      onClose();
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "auth/requires-recent-login") {
        setError("For security, please sign out and sign in again before changing your password.");
      } else if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setError("Current password is incorrect.");
      } else if (code === "auth/weak-password") {
        setError("New password is too weak.");
      } else {
        setError(err instanceof Error ? err.message : "Failed to update password.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#231535] p-7 shadow-2xl">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold text-white">Update password</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3a2750] text-white/80 hover:bg-[#4a3260]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-white">
              <span className="text-[#ef4f6b]">*</span>
              Old password
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Add your old password here.."
              className="mt-2 w-full rounded-lg bg-[#2a1a3d] px-4 py-3.5 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white">
              <span className="text-[#ef4f6b]">*</span>
              New password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Add your new password here..."
              className="mt-2 w-full rounded-lg bg-[#2a1a3d] px-4 py-3.5 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-white">
              <span className="text-[#ef4f6b]">*</span>
              Confirm password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your new password here..."
              className="mt-2 w-full rounded-lg bg-[#2a1a3d] px-4 py-3.5 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </div>
        </div>
        {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}
        {!email ? (
          <p className="mt-4 text-sm text-amber-400">
            Password updates require an email/password account.
          </p>
        ) : null}
        <div className="mt-7 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#ef4f6b] px-10 py-3 text-sm font-semibold text-[#ef4f6b] hover:bg-[#ef4f6b]/10"
          >
            Cancel
          </button>
          <button
            onClick={() => void handleSubmit()}
            disabled={submitting}
            className="rounded-xl bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-10 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
