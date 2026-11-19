import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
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
import StoryCreationModal from "@/components/stories/StoryCreationModal";
import StoryViewerPreview from "@/components/stories/StoryViewerPreview";
import {
  StoryFeedProvider,
  useStoryFeed,
} from "@/components/stories/StoryFeedContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { NotificationsPage } from "./components/notifications/NotificationsPage";

function StoryPreviewRoute() {
  const navigate = useNavigate();
  const { publishStory } = useStoryFeed();

  return (
    <StoryCreationModal
      isOpen
      onClose={() => navigate("/home/desktop", { replace: true })}
      onPublish={(story) => {
        publishStory(story);
        navigate("/story-viewer-preview", { replace: true });
      }}
    />
  );
}

function App() {
  return (
    <BrowserRouter>
      <StoryFeedProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/signup" replace />} />
          <Route path="/story-preview" element={<StoryPreviewRoute />} />
          <Route
            path="/story-viewer-preview"
            element={<StoryViewerPreview />}
          />
          <Route path="*" element={<Navigate to="/signup" replace />} />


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
            <Route path="/profile" element={<UserPage />} />
            <Route path="/profile/:username" element={<ViewOtherProfile />} />
            <Route path="/notification" element={<NotificationsPage />} />
          </Route>
          <Route path="/reset/request" element={<ResetPasswordRequestForm />} />
          <Route path="/reset-password" element={<ResetPasswordForm />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<UserActivityLayout />}>
              <Route path="/profile" element={<UserPage />} />
              <Route path="/profile/:username" element={<ViewOtherProfile />} />
            </Route>
          </Route>
        </Routes>
      </StoryFeedProvider>
    </BrowserRouter>
  );
}

export default App;

