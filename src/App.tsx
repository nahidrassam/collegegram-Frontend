import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  type Location,
} from "react-router";
import { AuthLayout } from "@/components/layout/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";
import LoginWithOTP from "@/components/auth/LoginWithOTP";
import ResetPasswordForm from "@/components/auth/ResetPasswordform";
import LoginWithPasswordForm from "./components/auth/LoginWithPasswordForm";
import LoginWithEmailOTP from "./components/auth/LoginWithEmailOTP";
import ResetPasswordRequestForm from "./components/auth/ResetPasswordRequestForm";
import { UserActivityLayout } from "./components/layout/UserActivityLayout";
import { UserPage } from "./components/profile/ownerPage/OwnerUserPage";
import { ViewOtherProfile } from "./components/profile/ViewOthersPage";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { HomeFeed } from "./components/feed/HomeFeed";
import { NotificationsPage } from "./components/notifications/NotificationsPage";
// import { MessagesPage } from "./components/messages/MessagesPage";
import ExplorePage from "@/components/explore/ExplorePage";
import HashtagPage from "@/components/explore/HashtagPage";
import { PostDetailPage } from "@/components/post-detail/PostDetailPage";
import { ConversationsPage } from "./components/conversations/ConversationsPage";

function AppRoutes() {
  const location = useLocation();
  const backgroundLocation = (
    location.state as { backgroundLocation?: Location } | null
  )?.backgroundLocation;
  const isPostDetailModal =
    Boolean(backgroundLocation) && /^\/posts\/[^/]+$/.test(location.pathname);

  return (
    <>
      <Routes location={isPostDetailModal ? backgroundLocation : location}>
        <Route path="/" element={<Navigate to="/signup" replace />} />

        <Route element={<AuthLayout />}>
          <Route path="/signup" element={<SignupForm />} />
          <Route path="/LoginWithOTP" element={<LoginWithOTP />} />
          <Route path="/LoginWithEmailOTP" element={<LoginWithEmailOTP />} />
          <Route path="/loginWithPass" element={<LoginWithPasswordForm />} />
        </Route>

        <Route path="/reset/request" element={<ResetPasswordRequestForm />} />
        <Route path="/reset-password" element={<ResetPasswordForm />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<UserActivityLayout />}>
            <Route path="/home" element={<HomeFeed />} />
            <Route path="/profile" element={<UserPage />} />
            <Route path="/profile/:username" element={<ViewOtherProfile />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/notification" element={<NotificationsPage />} />
            {/* <Route path="/messages" element={<MessagesPage />} /> */}
            <Route
              path="/explore/hashtags/:hashtagId"
              element={<HashtagPage />}
            />
            <Route path="/posts/:postId" element={<PostDetailPage />} />
            <Route path="/conversations" element={<ConversationsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/signup" replace />} />
      </Routes>
      {isPostDetailModal && (
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/posts/:postId" element={<PostDetailPage />} />
          </Route>
        </Routes>
      )}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
