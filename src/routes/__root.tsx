import { Outlet } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function RootLayout() {
  return (
    <>
      <Helmet>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>OBIM LIVE Admin</title>
        <meta name="description" content="OBIM LIVE Admin Dashboard" />
        <meta name="author" content="OBIM" />
        <meta property="og:title" content="OBIM LIVE Admin" />
        <meta property="og:description" content="OBIM LIVE Admin Dashboard" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary" />
      </Helmet>
      <Outlet />
    </>
  );
}
