import { Helmet } from "react-helmet-async";
import { StoreItemsPage } from "@/components/dashboard/StoreItemsPage";

export default function AvatarPage() {
  return (
    <>
      <Helmet>
        <title>Avatar — OBIM LIVE</title>
      </Helmet>
      <StoreItemsPage kind="Avatar" />
    </>
  );
}
