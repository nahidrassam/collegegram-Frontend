import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router";
import { AuthLayout } from "@/components/layout/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";
import LoginWithOTP from "@/components/auth/LoginWithOTP";
import ResetPasswordForm from "@/components/auth/ResetPasswordform";
import Desktop from "./components/layout/Home/Desktop";
import LoginWithPasswordForm from "./components/auth/LoginWithPasswordForm";
import LoginWithEmailOTP from "./components/auth/LoginWithEmailOTP";
import ResetPasswordRequestForm from "./components/auth/ResetPasswordRequestForm";
import MobileLayout from "./components/layout/mobile/MobileLayout";
import { UserActivityLayout } from "./components/layout/UserActivityLayout";
import { UserPage } from "./components/profile/ownerPage/OwnerUserPage";
import { ViewOtherProfile } from "./components/profile/ViewOthersPage";
import StoryCreationModal from "@/components/stories/StoryCreationModal";

function StoryPreviewRoute() {
  const navigate = useNavigate();

  return (
    <StoryCreationModal
      isOpen
      onClose={() => navigate("/home/desktop", { replace: true })}
    />
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />
        <Route path="/story-preview" element={<StoryPreviewRoute />} />
        <Route path="*" element={<Navigate to="/signup" replace />} />

        <Route element={<AuthLayout />}>
          <Route path="/signup" element={<SignupForm />} />
          <Route path="/LoginWithOTP" element={<LoginWithOTP />} />
          <Route path="/LoginWithEmailOTP" element={<LoginWithEmailOTP />} />
          <Route path="/loginWithPass" element={<LoginWithPasswordForm />} />
        </Route>
        <Route path="/reset/request" element={<ResetPasswordRequestForm />} />
        <Route path="/reset-password" element={<ResetPasswordForm />} />
        <Route
          path="/home/mobile"
          element={
            <MobileLayout>
              {" "}
              <div></div>
            </MobileLayout>
          }
        />
        <Route
          path="/home/desktop"
          element={
            <Desktop>
              <h1></h1>
            </Desktop>
          }
        />

        <Route element={<UserActivityLayout />}>
          <Route path="/profile" element={<UserPage />} />
          <Route path="/profile/:username" element={<ViewOtherProfile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
