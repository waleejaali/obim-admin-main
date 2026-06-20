import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/lib/firestore-service";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
  });
}
