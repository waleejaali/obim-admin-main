import { Helmet } from "react-helmet-async";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { UserTable } from "@/components/dashboard/UserTable";
import { COLLECTIONS } from "@/lib/collections";
import type { AppUser } from "@/lib/types";
import { useCollection } from "@/hooks/useFirestore";
import { formatCount } from "@/lib/format";

export default function AdminUserPage() {
  const { data = [] } = useCollection<AppUser>(COLLECTIONS.users);
  const adminCount = data.filter((u) => u.isAdmin).length;

  return (
    <>
      <Helmet>
        <title>Admin Users — OBIM LIVE</title>
        <meta name="description" content="Manage OBIM LIVE admin users" />
      </Helmet>
      <DashboardShell title={`Admin Users (${formatCount(adminCount)})`}>
        <UserTable variant="remove" adminOnly />
      </DashboardShell>
    </>
  );
}
