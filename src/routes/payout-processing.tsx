import { Helmet } from "react-helmet-async";
import { PayoutView } from "@/components/dashboard/PayoutView";

export default function PayoutProcessingPage() {
  return (
    <>
      <Helmet>
        <title>Payout Processing — OBIM LIVE</title>
      </Helmet>
      <PayoutView variant="processing" />
    </>
  );
}
