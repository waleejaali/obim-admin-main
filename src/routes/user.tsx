import { Helmet } from "react-helmet-async";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { UserTable } from "@/components/dashboard/UserTable";
import { COLLECTIONS } from "@/lib/collections";
import type { AppUser } from "@/lib/types";
import { useCollection } from "@/hooks/useFirestore";
import { formatCount } from "@/lib/format";

export default function UserPage() {
  const { data = [] } = useCollection<AppUser>(COLLECTIONS.users);

  return (
    <>
      <Helmet>
        <title>Users — OBIM LIVE</title>
        <meta name="description" content="Manage OBIM LIVE users" />
      </Helmet>
      <DashboardShell title={`Users (${formatCount(data.length)})`}>
        <UserTable variant="verification" />
      </DashboardShell>
    </>
  );
}
