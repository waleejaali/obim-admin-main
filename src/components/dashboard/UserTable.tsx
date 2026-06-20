import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import { FaGoogle, FaApple } from "react-icons/fa";
import { SiTwitch } from "react-icons/si";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Flag } from "@/components/dashboard/Flag";
import { DataImage } from "@/components/shared/DataImage";
import { QueryState } from "@/components/shared/QueryState";
import { COLLECTIONS } from "@/lib/collections";
import { filterBySearch } from "@/lib/format";
import type { AppUser, LoginProvider } from "@/lib/types";
import { useCollection, useDeleteDocument, useUpdateDocument } from "@/hooks/useFirestore";

function LoginCell({ provider }: { provider: LoginProvider }) {
  const getIcon = (provider: LoginProvider) => {
    switch (provider) {
      case "Google":
        return <FaGoogle className="h-4 w-4" />;
      case "Apple":
        return <FaApple className="h-4 w-4" />;
      case "Twitch":
        return <SiTwitch className="h-4 w-4" />;
    }
  };

  const getStyles = (provider: LoginProvider) => {
    switch (provider) {
      case "Google":
        return "bg-white text-[#4285F4]";
      case "Apple":
        return "bg-black text-white";
      case "Twitch":
        return "bg-[#9146FF] text-white";
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className={`flex h-7 w-7 items-center justify-center rounded-full ${getStyles(provider)}`}>
        {getIcon(provider)}
      </span>
      <span className="text-white/90">{provider}</span>
    </div>
  );
}

function SortHeader({ label }: { label: string }) {
  return (
    <div className="inline-flex cursor-pointer items-center gap-1.5 text-white/80 hover:text-white">
      {label}
      <ChevronDown className="h-3.5 w-3.5 opacity-60" />
    </div>
  );
}

interface UserTableProps {
  variant: "verification" | "remove";
  adminOnly?: boolean;
}

export function UserTable({ variant, adminOnly = false }: UserTableProps) {
  const [entries, setEntries] = useState(10);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { data = [], isLoading, error } = useCollection<AppUser>(COLLECTIONS.users);
  const deleteUser = useDeleteDocument(COLLECTIONS.users);
  const updateUser = useUpdateDocument<AppUser>(COLLECTIONS.users);

  const scoped = adminOnly ? data.filter((r) => r.isAdmin) : data;
  const filtered = filterBySearch(scoped, search, (r) => [
    r.id,
    r.name,
    r.device,
    r.country,
    r.login,
  ]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm("Delete this user?")) return;
    await deleteUser.mutateAsync(id);
  };

  const handleRemoveAdmin = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await updateUser.mutateAsync({ id, data: { isAdmin: false } });
  };

  return (
    <div className="rounded-2xl bg-[#1f1330] p-5 sm:p-7 shadow-[0_4px_30px_rgba(0,0,0,0.25)]">
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-white/80">
          <span>Show</span>
          <div className="relative">
            <select
              value={entries}
              onChange={(e) => setEntries(Number(e.target.value))}
              className="appearance-none rounded-md bg-[#2a1a3d] px-3 py-1.5 pr-7 text-sm text-white outline-none"
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/60" />
          </div>
          <span>entries</span>
        </div>

        <div className="relative w-full sm:max-w-md">
          <svg
            className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
            className="w-full rounded-full bg-[#2a1a3d] py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-white/50 outline-none"
          />
        </div>
      </div>

      <QueryState
        loading={isLoading}
        error={error}
        isEmpty={filtered.length === 0}
        emptyMessage="No users found. Add users from Firebase or your mobile app."
      >
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[1000px] border-separate border-spacing-y-2 text-sm">
            <thead>
              <tr className="text-left text-sm font-semibold text-white/80">
                <th className="px-4 py-3">
                  <SortHeader label="Id" />
                </th>
                <th className="px-4 py-3">Profile</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">
                  <SortHeader label="Login" />
                </th>
                <th className="px-4 py-3">
                  <SortHeader label="Device" />
                </th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">
                  <SortHeader label="Coins" />
                </th>
                <th className="px-4 py-3">
                  <SortHeader label="Revenue" />
                </th>
                <th className="px-4 py-3">
                  <SortHeader label="Gender" />
                </th>
                <th className="px-4 py-3">
                  {variant === "verification" ? <SortHeader label="Verification" /> : "Remove"}
                </th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, entries).map((r) => (
                <tr
                  key={r.id}
                  onClick={() => navigate(`/user-detail/${r.id}`)}
                  className="cursor-pointer bg-[#2a1a3d]/60 text-white/90 transition-colors hover:bg-[#37224d]"
                >
                  <td className="rounded-l-lg px-4 py-3">{r.id}</td>
                  <td className="px-4 py-3">
                    <DataImage src={r.avatarUrl} alt={r.name} />
                  </td>
                  <td className="px-4 py-3">{r.name}</td>
                  <td className="px-4 py-3">
                    <LoginCell provider={r.login} />
                  </td>
                  <td className="px-4 py-3">{r.device}</td>
                  <td className="px-4 py-3">
                    <Flag code={r.country} />
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] text-[10px] font-bold text-white">
                        $
                      </span>
                      {r.coins}
                    </span>
                  </td>
                  <td className="px-4 py-3">$ {r.revenue}</td>
                  <td className="px-4 py-3">{r.gender}</td>
                  <td className="px-4 py-3">
                    {variant === "verification" ? (
                      r.verified ? (
                        <span className="inline-block rounded-md bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-4 py-1.5 text-xs font-semibold text-white">
                          Verified
                        </span>
                      ) : (
                        <span className="inline-block rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium text-white/70">
                          Not verified
                        </span>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => handleRemoveAdmin(e, r.id)}
                        className="rounded-md bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-4 py-1.5 text-xs font-semibold text-white hover:brightness-110"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                  <td className="rounded-r-lg px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => e.stopPropagation()}
                        className="text-white/80 hover:text-white"
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, r.id)}
                        className="text-[#ef4f6b] hover:brightness-110"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </QueryState>
    </div>
  );
}
