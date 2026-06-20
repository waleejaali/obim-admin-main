import { Search, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { resolveImageUrl } from "@/lib/placeholder";
import { useAuth } from "@/contexts/AuthContext";

export function Topbar({ onMenu, title }: { onMenu: () => void; title?: string }) {
  const { user } = useAuth();
  const displayName = user?.displayName || user?.email?.split("@")[0] || "Admin";
  const avatar = resolveImageUrl(user?.photoURL);
  return (
    <header className="flex items-center gap-3 px-5 py-5 sm:px-8">
      <button
        onClick={onMenu}
        className="rounded-md p-2 text-white/80 hover:bg-white/5 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-6 w-6" />
      </button>

      {title ? (
        <h2 className="flex-1 text-lg font-semibold text-white sm:text-xl">{title}</h2>
      ) : (
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
          <input
            type="text"
            placeholder="Search"
            className="w-full rounded-lg bg-[#1f1330] py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/10"
          />
        </div>
      )}

      <div className="flex items-center gap-3">
        <Link
          to="/profile"
          className="hidden rounded-lg border border-white/20 bg-white/95 px-5 py-2 text-sm font-medium text-[#1a0f24] hover:bg-white sm:block"
        >
          {displayName}
        </Link>
        <Link
          to="/profile"
          className="h-10 w-10 overflow-hidden rounded-full bg-gradient-to-br from-[#ef4f6b] to-[#7c3aed] ring-2 ring-white/10"
        >
          <img src={avatar} alt="Profile" className="h-full w-full object-cover" />
        </Link>
      </div>
    </header>
  );
}
