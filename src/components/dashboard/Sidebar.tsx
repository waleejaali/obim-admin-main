import {
  LayoutGrid,
  Users,
  Music2,
  Video,
  Image as ImageIcon,
  Gift,
  ShoppingBag,
  Mail,
  BadgeCheck,
  Radio,
  Gamepad2,
  LogOut,
  Wallet,
  CreditCard,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface Child {
  label: string;
  to: string;
}
interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  children?: Child[];
}

const items: NavItem[] = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutGrid },
  {
    label: "User",
    to: "/user",
    icon: Users,
    children: [{ label: "Admin User", to: "/admin-user" }],
  },
  { label: "Music", to: "/music", icon: Music2 },
  { label: "Video", to: "/video", icon: Video },
  { label: "Post", to: "/post", icon: ImageIcon },
  { label: "Gift", to: "/gift", icon: Gift },
  {
    label: "Store",
    to: "/avatar",
    icon: ShoppingBag,
    children: [
      { label: "Avatar", to: "/avatar" },
      { label: "Badge", to: "/badge" },
      { label: "Room Décor", to: "/room-decor" },
    ],
  },
  { label: "Announcement", to: "/announcement", icon: Mail },
  { label: "Verification", to: "/verification", icon: BadgeCheck },
  { label: "Live streaming", to: "/live", icon: Radio },
  { label: "Game Category", to: "/games", icon: Gamepad2 },
  {
    label: "Payout",
    to: "/payout",
    icon: Wallet,
    children: [
      { label: "Pending", to: "/payout" },
      { label: "Processing", to: "/payout-processing" },
    ],
  },
  { label: "Payment", to: "/payment", icon: CreditCard },
  { label: "Setting", to: "/setting", icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOutUser } = useAuth();
  const pathname = location.pathname;

  const handleLogout = async () => {
    await signOutUser();
    onNavigate?.();
    navigate("/");
  };

  const groupActive = (item: NavItem) => {
    if (pathname === item.to) return true;
    if (item.children?.some((c) => c.to === pathname)) return true;
    return false;
  };

  return (
    <aside className="flex h-full w-[260px] flex-col bg-[#1a0f24] px-5 py-7">
      <div className="px-2">
        <h1 className="text-2xl font-extrabold tracking-wider text-white">
          OBIM <span className="font-extrabold">LIVE</span>
        </h1>
      </div>

      <nav className="mt-10 flex-1 space-y-1 overflow-y-auto pr-1">
        {items.map((item) => {
          const { label, to, icon: Icon, children } = item;
          const active = groupActive(item);
          const expanded = active && !!children;
          return (
            <div key={label}>
              <Link
                to={to}
                onClick={onNavigate}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-gradient-to-r from-[#ef4f6b] to-[#d63a55] text-white shadow-lg shadow-[#ef4f6b]/30"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{label}</span>
              </Link>
              {expanded && (
                <div className="mt-1 space-y-1 border-l border-white/10 pl-8 ml-7">
                  {children!.map((c) => (
                    <Link
                      key={c.to}
                      to={c.to}
                      onClick={onNavigate}
                      className={`block rounded-md py-2 text-sm font-medium transition ${
                        pathname === c.to ? "text-[#ef4f6b]" : "text-white/60 hover:text-white"
                      }`}
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-6 flex items-center gap-3 self-start rounded-lg bg-[#2d1830] px-5 py-3 text-sm font-semibold text-[#ef4f6b] transition hover:bg-[#3a1f3e]"
      >
        <LogOut className="h-5 w-5" />
        Logout
      </button>
    </aside>
  );
}
