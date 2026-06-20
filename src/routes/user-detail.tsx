import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router-dom";
import {
  Copy,
  Play,
  Heart,
  X,
  ChevronDown,
  LayoutGrid,
  Hash,
  Users,
  Music2,
  Video as VideoIcon,
  Image as ImageIcon,
  Gift,
  ShoppingBag,
  Mail,
  BadgeCheck,
  Radio,
  Gamepad2,
  Wallet,
  CreditCard,
  Settings,
  Crown,
  Star,
  type LucideIcon,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Flag } from "@/components/dashboard/Flag";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import {
  useCollection,
  useDocument,
  useUpdateDocument,
} from "@/hooks/useFirestore";
import { COLLECTIONS, userPostsPath, userVideosPath } from "@/lib/collections";
import { formatCount } from "@/lib/format";
import { resolveImageUrl } from "@/lib/placeholder";
import type { AppUser, UserPost, UserVideo } from "@/lib/types";

import clockIcon from "@/assets/icons/clock.png";
import coinIcon from "@/assets/icons/coin-hand.png";
import crownIcon from "@/assets/icons/crown.png";

const restrictOptions = ["1h", "2h", "1 day", "1 week", "1 month", "Forever"];

const adminAccessItems: { label: string; icon: LucideIcon }[] = [
  { label: "Dashboard", icon: LayoutGrid },
  { label: "Hashtag", icon: Hash },
  { label: "User", icon: Users },
  { label: "Music", icon: Music2 },
  { label: "Video", icon: VideoIcon },
  { label: "Post", icon: ImageIcon },
  { label: "Gift", icon: Gift },
  { label: "Store", icon: ShoppingBag },
  { label: "Announcement", icon: Mail },
  { label: "Verification", icon: BadgeCheck },
  { label: "Live streaming", icon: Radio },
  { label: "Game Category", icon: Gamepad2 },
  { label: "Payout", icon: Wallet },
  { label: "Payment", icon: CreditCard },
  { label: "Setting", icon: Settings },
  { label: "Reports", icon: BadgeCheck },
];

const verifTags = [
  { label: "Top Earner", icon: Crown, color: "text-[#fbbf24]" },
  { label: "Influencer", icon: BadgeCheck, color: "text-[#3b82f6]" },
  { label: "Verified User", icon: Star, color: "text-white" },
];

export default function UserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const {
    data: user,
    isLoading,
    error,
  } = useDocument<AppUser>(COLLECTIONS.users, userId);
  const { data: videos = [] } = useCollection<UserVideo>(
    userVideosPath(userId ?? ""),
  );
  const { data: posts = [] } = useCollection<UserPost>(
    userPostsPath(userId ?? ""),
  );
  const updateUser = useUpdateDocument<AppUser>(COLLECTIONS.users);

  const [admin, setAdmin] = useState(false);
  const [coins, setCoins] = useState("");
  const [coinsLocked, setCoinsLocked] = useState(true);
  const [restrict, setRestrict] = useState<string | null>(null);
  const [tab, setTab] = useState<"video" | "post">("post");
  const [adminModal, setAdminModal] = useState(false);
  const [adminAccess, setAdminAccess] = useState<Record<string, boolean>>({});
  const [verifOpen, setVerifOpen] = useState(false);

  // Sync local form state when the user document loads.
  useEffect(() => {
    if (!user) return;
    setAdmin(Boolean(user.isAdmin));
    setCoins(String(user.coins ?? 0));
    setRestrict(user.restriction ?? null);
  }, [user]);

  const selectedCount = Object.values(adminAccess).filter(Boolean).length;

  const persist = (data: Partial<AppUser>) => {
    if (!userId) return;
    updateUser.mutate({ id: userId, data });
  };

  const toggleAdmin = () => {
    const next = !admin;
    setAdmin(next);
    persist({ isAdmin: next });
    if (next) setAdminModal(true);
  };

  const confirmCoins = () => {
    setCoinsLocked(true);
    const value = Number(coins.replace(/[^0-9.]/g, ""));
    if (!Number.isNaN(value)) persist({ coins: value });
  };

  const applyRestrict = (value: string) => {
    setRestrict(value);
    persist({ restriction: value });
  };

  const removeRestrict = () => {
    setRestrict(null);
    persist({ restriction: "" });
  };

  return (
    <>
      <Helmet>
        <title>User detail — OBIM LIVE</title>
      </Helmet>
      <DashboardShell>
        <QueryState
          loading={isLoading}
          error={error}
          isEmpty={!user}
          emptyMessage="User not found."
        >
          {user && (
            <>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
                {/* Photo + identity */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
                  <img
                    src={resolveImageUrl(user.avatarUrl)}
                    alt={user.name}
                    className="h-[360px] w-full rounded-2xl object-cover"
                  />

                  <div className="flex flex-col justify-center gap-6">
                    <div>
                      <div className="flex items-center gap-2 text-xl font-semibold text-white">
                        <span>{user.name}</span>
                        {user.country && (
                          <Flag
                            code={user.country}
                            className="ml-2 !h-6 !w-8"
                          />
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-sm text-white/60">
                        id: {user.id}{" "}
                        <Copy
                          className="h-3.5 w-3.5 cursor-pointer hover:text-white"
                          onClick={() =>
                            navigator.clipboard?.writeText(user.id)
                          }
                        />
                        {user.age != null && (
                          <span className="rounded-md bg-[#ef4f6b]/20 px-2 py-0.5 text-[11px] font-semibold text-[#ef4f6b]">
                            {user.gender === "Female" ? "♀" : "♂"} {user.age}
                          </span>
                        )}
                        {user.level != null && (
                          <span className="rounded-md bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] px-2 py-0.5 text-[11px] font-semibold text-white">
                            Lv. {user.level}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#1f1330]/60 px-6 py-4">
                      <div className="flex items-center gap-10">
                        <Metric
                          value={formatCount(user.following ?? 0)}
                          label="Following"
                        />
                        <div className="h-10 w-px bg-white/15" />
                        <Metric
                          value={formatCount(user.followers ?? 0)}
                          label="Followers"
                        />
                        <div className="h-10 w-px bg-white/15" />
                        <Metric
                          value={formatCount(user.likes ?? 0)}
                          label="Likes"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Verification dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setVerifOpen((v) => !v)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1f1330] px-4 py-3 text-sm font-medium text-white hover:bg-[#2a1a3d]"
                  >
                    <span className="flex items-center gap-2">
                      <BadgeCheck className="h-4 w-4 text-[#3b82f6]" />{" "}
                      Verification
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition ${verifOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {verifOpen && (
                    <div className="absolute right-0 z-20 mt-3 w-full space-y-2">
                      {verifTags.map(({ label, icon: Icon, color }) => {
                        const isVerifiedTag = label === "Verified User";
                        const active = isVerifiedTag && user.verified;
                        return (
                          <button
                            key={label}
                            onClick={() => {
                              if (isVerifiedTag)
                                persist({ verified: !user.verified });
                            }}
                            className={`flex w-full items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium text-white hover:bg-[#2a1a3d] ${
                              active
                                ? "border-[#ef4f6b] bg-[#2a1a3d]"
                                : "border-white/10 bg-[#1f1330]"
                            }`}
                          >
                            <Icon className={`h-4 w-4 ${color}`} />
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Action cards */}
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                <ActionCard
                  icon={crownIcon}
                  title="Set as admin"
                  action={
                    admin && (
                      <PillButton onClick={() => setAdminModal(true)}>
                        Edit
                      </PillButton>
                    )
                  }
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-white/80">Enable</span>
                    <button
                      onClick={toggleAdmin}
                      className={`relative h-6 w-11 rounded-full transition ${admin ? "bg-[#ef4f6b]" : "bg-[#3a2750]"}`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${admin ? "left-[22px]" : "left-0.5"}`}
                      />
                    </button>
                  </div>
                </ActionCard>

                <ActionCard
                  icon={coinIcon}
                  title="Add Coins"
                  action={
                    coinsLocked && (
                      <PillButton onClick={() => setCoinsLocked(false)}>
                        Edit
                      </PillButton>
                    )
                  }
                >
                  <div className="flex items-center gap-2">
                    <div className="flex flex-1 items-center gap-2 rounded-lg bg-[#2a1a3d] px-3 py-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] text-[10px] font-bold text-white">
                        $
                      </span>
                      <input
                        value={coins}
                        onChange={(e) => setCoins(e.target.value)}
                        disabled={coinsLocked}
                        placeholder="30-250,000,000"
                        className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none disabled:opacity-80"
                      />
                    </div>
                    <button
                      onClick={confirmCoins}
                      className="rounded-lg bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-4 py-2 text-sm font-semibold text-white hover:brightness-110"
                    >
                      Confirm
                    </button>
                  </div>
                </ActionCard>

                <ActionCard
                  icon={clockIcon}
                  title="Restrict access"
                  action={
                    restrict && (
                      <button
                        onClick={removeRestrict}
                        className="rounded-md border border-white/20 px-3 py-1 text-xs font-medium text-white/90 hover:bg-white/10"
                      >
                        Remove
                      </button>
                    )
                  }
                >
                  <div className="flex flex-wrap gap-2">
                    {restrictOptions.map((o) => (
                      <button
                        key={o}
                        onClick={() => applyRestrict(o)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                          restrict === o
                            ? "bg-gradient-to-b from-[#fbbf24] to-[#f59e0b] text-white"
                            : "bg-[#2a1a3d] text-white/90 hover:bg-[#37224d]"
                        }`}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </ActionCard>
              </div>

              {/* Tabs */}
              <div className="mt-8 border-b border-white/10">
                <div className="flex gap-8">
                  {(["video", "post"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className={`relative pb-3 text-sm font-semibold capitalize transition ${
                        tab === t
                          ? "text-white"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      {t}
                      {tab === t && (
                        <>
                          <span className="absolute -bottom-px left-0 right-0 h-0.5 bg-[#ef4f6b]" />
                          <span className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white" />
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {tab === "video" ? (
                videos.length === 0 ? (
                  <EmptyTab message="No videos yet." />
                ) : (
                  <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
                    {videos.map((v) => (
                      <div
                        key={v.id}
                        className="relative overflow-hidden rounded-xl"
                      >
                        <img
                          src={resolveImageUrl(v.thumbnailUrl)}
                          alt=""
                          className="aspect-[3/4] w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent px-3 py-2 text-xs text-white">
                          <span className="flex items-center gap-1">
                            <Play className="h-3 w-3 fill-white" />{" "}
                            {formatCount(v.playCount ?? 0)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />{" "}
                            {formatCount(v.likes ?? 0)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : posts.length === 0 ? (
                <EmptyTab message="No posts yet." />
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {posts.map((p) => (
                    <PostCard key={p.id} post={p} />
                  ))}
                </div>
              )}

              <AdminAccessModal
                open={adminModal}
                onClose={() => setAdminModal(false)}
                items={adminAccessItems}
                value={adminAccess}
                onChange={setAdminAccess}
                selectedCount={selectedCount}
              />
            </>
          )}
        </QueryState>
      </DashboardShell>
    </>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-white/60">{label}</div>
    </div>
  );
}

function EmptyTab({ message }: { message: string }) {
  return (
    <div className="mt-6 flex min-h-[160px] items-center justify-center text-sm text-white/60">
      {message}
    </div>
  );
}

function PillButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-full border border-[#ef4f6b] px-3 py-0.5 text-xs font-medium text-[#ef4f6b] hover:bg-[#ef4f6b]/10"
    >
      {children}
    </button>
  );
}

function ActionCard({
  icon,
  title,
  action,
  children,
}: {
  icon: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-[#1f1330] p-5">
      <div className="flex items-center gap-4">
        <img src={icon} alt="" className="h-12 w-12 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-white">{title}</div>
            {action}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function PostCard({ post }: { post: UserPost }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="rounded-2xl bg-[#1f1330] p-4">
      <div className="flex items-start gap-3">
        <DataImage
          src={post.authorAvatarUrl}
          alt={post.authorName}
          className="h-10 w-10 object-cover"
        />
        <div className="flex-1">
          <div className="text-sm font-semibold text-white">
            {post.authorName}
          </div>
          {post.location && (
            <div className="flex items-center gap-1.5 text-xs text-white/50">
              {post.location}
            </div>
          )}
        </div>
        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="text-white/60 hover:text-white"
            aria-label="More"
          >
            ⋮
          </button>
          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-6 z-20 flex items-center gap-2 rounded-lg border border-white/10 bg-[#1f1330] px-3 py-2 shadow-xl">
                <span className="text-sm font-medium text-[#ef4f6b]">
                  Delete
                </span>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="flex h-6 w-6 items-center justify-center rounded-md bg-[#ef4f6b]/15 text-[#ef4f6b]"
                  aria-label="Close"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      {post.body && <p className="mt-3 text-xs text-white/70">{post.body}</p>}
      {post.imageUrl && (
        <img
          src={resolveImageUrl(post.imageUrl)}
          alt=""
          className="mt-3 aspect-square w-full rounded-xl object-cover"
        />
      )}
    </div>
  );
}

function AdminAccessModal({
  open,
  onClose,
  items,
  value,
  onChange,
  selectedCount,
}: {
  open: boolean;
  onClose: () => void;
  items: { label: string; icon: LucideIcon }[];
  value: Record<string, boolean>;
  onChange: (v: Record<string, boolean>) => void;
  selectedCount: number;
}) {
  if (!open) return null;
  const allOn = selectedCount === items.length;
  const toggle = (label: string) =>
    onChange({ ...value, [label]: !value[label] });
  const toggleAll = () => {
    if (allOn) onChange({});
    else onChange(Object.fromEntries(items.map((i) => [i.label, true])));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg rounded-2xl bg-[#231535] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-3 text-base font-semibold text-white">
            <Checkbox checked={allOn} onChange={toggleAll} />
            Admin Access
          </label>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#3a2750] text-white/80 hover:bg-[#4a3260]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-5 max-h-[400px] space-y-2 overflow-y-auto pr-1">
          {items.map(({ label, icon: Icon }) => {
            const on = !!value[label];
            return (
              <label
                key={label}
                className="flex cursor-pointer items-center gap-3 rounded-lg bg-[#2a1a3d] px-3 py-2.5 hover:bg-[#37224d]"
              >
                <Checkbox checked={on} onChange={() => toggle(label)} />
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3a2750] text-white/80">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium text-white">{label}</span>
              </label>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div className="text-sm text-white/70">
            Select {selectedCount} of {items.length}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-6 py-2 text-sm font-semibold text-white hover:brightness-110"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Checkbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        onChange();
      }}
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
        checked
          ? "border-[#ef4f6b] bg-[#ef4f6b]"
          : "border-white/30 bg-transparent"
      }`}
    >
      {checked && (
        <svg
          className="h-3 w-3 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </button>
  );
}
