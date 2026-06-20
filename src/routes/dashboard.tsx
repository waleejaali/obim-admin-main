import { useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Share2, DollarSign, Wallet } from "lucide-react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { QueryState } from "@/components/shared/QueryState";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { formatCount } from "@/lib/format";

import iconUsers from "@/assets/icons/users.png";
import iconVerification from "@/assets/icons/verification.png";
import iconReports from "@/assets/icons/reports.png";
import iconVerified from "@/assets/icons/verified.png";
import iconMusic from "@/assets/icons/music.png";
import iconMessages from "@/assets/icons/messages.png";
import iconVideo from "@/assets/icons/video.png";
import iconLive from "@/assets/icons/live.png";
import iconSubscribers from "@/assets/icons/subscribers.png";

interface Stat {
  value: string;
  label: string;
  icon: ReactNode;
}

const PngIcon = ({ src, alt }: { src: string; alt: string }) => (
  <img src={src} alt={alt} className="h-14 w-14 object-contain" />
);

const TileIcon = ({ children, bg }: { children: ReactNode; bg: string }) => (
  <div
    className="flex h-14 w-14 items-center justify-center rounded-2xl"
    style={{ background: bg }}
  >
    {children}
  </div>
);

function buildStats(stats: ReturnType<typeof useDashboardStats>["data"]): Stat[] {
  if (!stats) return [];
  return [
    {
      value: formatCount(stats.totalUsers),
      label: "Total Users",
      icon: (
        <TileIcon bg="#ece6ff">
          <Share2 className="h-7 w-7 text-[#7c3aed]" strokeWidth={2.5} />
        </TileIcon>
      ),
    },
    {
      value: formatCount(stats.totalEarnings),
      label: "Total Earnings",
      icon: (
        <TileIcon bg="#fff1e0">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#ffb547] to-[#f48b1e]">
            <DollarSign className="h-5 w-5 text-white" strokeWidth={3} />
          </div>
        </TileIcon>
      ),
    },
    {
      value: formatCount(stats.totalWithdrawals),
      label: "Total Withdrawals",
      icon: (
        <TileIcon bg="#e6fbe9">
          <div className="flex h-9 w-10 items-center justify-center rounded-md bg-gradient-to-br from-[#3fd96b] to-[#16a34a]">
            <Wallet className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
        </TileIcon>
      ),
    },
    {
      value: formatCount(stats.todaysRegistration),
      label: "Todays Registration",
      icon: <PngIcon src={iconUsers} alt="Registrations" />,
    },
    {
      value: formatCount(stats.verificationRequests),
      label: "Verification Request",
      icon: <PngIcon src={iconVerification} alt="Verification" />,
    },
    { value: formatCount(stats.totalReports), label: "Total Reports", icon: <PngIcon src={iconReports} alt="Reports" /> },
    {
      value: formatCount(stats.totalVerifiedUsers),
      label: "Total Verified User",
      icon: <PngIcon src={iconVerified} alt="Verified" />,
    },
    { value: formatCount(stats.totalMusic), label: "Total Music", icon: <PngIcon src={iconMusic} alt="Music" /> },
    { value: formatCount(stats.totalMessages), label: "Total Messages", icon: <PngIcon src={iconMessages} alt="Messages" /> },
    { value: formatCount(stats.totalVideos), label: "Total Videos", icon: <PngIcon src={iconVideo} alt="Videos" /> },
    { value: formatCount(stats.totalLiveUsers), label: "Total Live Users", icon: <PngIcon src={iconLive} alt="Live" /> },
    { value: formatCount(stats.subscribers), label: "Subscribers", icon: <PngIcon src={iconSubscribers} alt="Subscribers" /> },
  ];
}

function DashboardPage() {
  const [open, setOpen] = useState(false);
  const { data, isLoading, error } = useDashboardStats();
  const stats = buildStats(data);

  return (
    <>
      <Helmet>
        <title>Dashboard — OBIM LIVE</title>
        <meta name="description" content="OBIM LIVE admin dashboard overview" />
      </Helmet>
      <div className="min-h-screen bg-[#150a1f] text-white">
        <div className="flex min-h-screen">
          <div className="hidden lg:block">
            <Sidebar />
          </div>

          {open && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
              <div className="absolute left-0 top-0 h-full">
                <Sidebar onNavigate={() => setOpen(false)} />
              </div>
            </div>
          )}

          <main className="flex-1 min-w-0">
            <Topbar onMenu={() => setOpen(true)} />
            <div className="px-5 pb-10 sm:px-8">
              <QueryState loading={isLoading} error={error}>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {stats.map((s) => (
                    <StatCard key={s.label} {...s} />
                  ))}
                </div>
              </QueryState>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

export default DashboardPage;
