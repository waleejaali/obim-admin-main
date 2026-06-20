import { Helmet } from "react-helmet-async";
import { PayoutView } from "@/components/dashboard/PayoutView";

export default function PayoutPage() {
  return (
    <>
      <Helmet>
        <title>Payout Pending — OBIM LIVE</title>
      </Helmet>
      <PayoutView variant="pending" />
    </>
  );
}
