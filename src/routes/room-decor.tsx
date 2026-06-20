import { Helmet } from "react-helmet-async";
import { StoreItemsPage } from "@/components/dashboard/StoreItemsPage";

export default function RoomDecorPage() {
  return (
    <>
      <Helmet>
        <title>Room Décor — OBIM LIVE</title>
      </Helmet>
      <StoreItemsPage kind="Room Décor" />
    </>
  );
}
