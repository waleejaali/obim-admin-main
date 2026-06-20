import { Helmet } from "react-helmet-async";
import { StoreItemsPage } from "@/components/dashboard/StoreItemsPage";

export default function BadgePage() {
  return (
    <>
      <Helmet>
        <title>Badge — OBIM LIVE</title>
      </Helmet>
      <StoreItemsPage kind="Badge" />
    </>
  );
}
