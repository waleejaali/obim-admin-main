import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import RootLayout from "./routes/__root";
import LoginPage from "./routes/index";
import DashboardPage from "./routes/dashboard";
import UserPage from "./routes/user";
import AdminUserPage from "./routes/admin-user";
import MusicPage from "./routes/music";
import VideoPage from "./routes/video";
import PostPage from "./routes/post";
import GiftPage from "./routes/gift";
import AvatarPage from "./routes/avatar";
import BadgePage from "./routes/badge";
import RoomDecorPage from "./routes/room-decor";
import AnnouncementPage from "./routes/announcement";
import LivePage from "./routes/live";
import GamesPage from "./routes/games";
import PayoutPage from "./routes/payout";
import PayoutProcessingPage from "./routes/payout-processing";
import PaymentPage from "./routes/payment";
import SettingPage from "./routes/setting";
import ProfilePage from "./routes/profile";
import UserDetailPage from "./routes/user-detail";
import ResetPasswordPage from "./routes/reset-password";
import VerificationPage from "./routes/verification";
import NotFoundComponent from "./components/NotFound";
import ErrorBoundary from "./components/ErrorBoundary";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      {
        path: "/",
        element: <LoginPage />,
      },
      {
        path: "/reset-password",
        element: <ResetPasswordPage />,
      },
      {
        element: (
          <ProtectedRoute>
            <Outlet />
          </ProtectedRoute>
        ),
        children: [
          {
            path: "/dashboard",
            element: <DashboardPage />,
          },
          {
            path: "/user",
            element: <UserPage />,
          },
          {
            path: "/admin-user",
            element: <AdminUserPage />,
          },
          {
            path: "/music",
            element: <MusicPage />,
          },
          {
            path: "/video",
            element: <VideoPage />,
          },
          {
            path: "/post",
            element: <PostPage />,
          },
          {
            path: "/gift",
            element: <GiftPage />,
          },
          {
            path: "/avatar",
            element: <AvatarPage />,
          },
          {
            path: "/badge",
            element: <BadgePage />,
          },
          {
            path: "/room-decor",
            element: <RoomDecorPage />,
          },
          {
            path: "/announcement",
            element: <AnnouncementPage />,
          },
          {
            path: "/live",
            element: <LivePage />,
          },
          {
            path: "/games",
            element: <GamesPage />,
          },
          {
            path: "/payout",
            element: <PayoutPage />,
          },
          {
            path: "/payout-processing",
            element: <PayoutProcessingPage />,
          },
          {
            path: "/payment",
            element: <PaymentPage />,
          },
          {
            path: "/setting",
            element: <SettingPage />,
          },
          {
            path: "/profile",
            element: <ProfilePage />,
          },
      {
        path: "/user-detail/:userId",
        element: <UserDetailPage />,
      },
          {
            path: "/verification",
            element: <VerificationPage />,
          },
        ],
      },
      {
        path: "*",
        element: <NotFoundComponent />,
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
