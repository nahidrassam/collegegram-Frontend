import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { AuthLayout } from "@/components/layout/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";

import LoginForm from "@/components/auth/LoginForm";
import ResetPasswordForm from "@/components/auth/ResetPasswordform";

// import ButtonComponent from "./components/ui/ButtonComponent";
// import CheckboxComponent from "./components/ui/CheckboxComponent";
import Desktop from "./components/layout/Home/Desktop";
import LoginWithPasswordForm from "./components/auth/LoginWithPasswordForm";
import LoginWithOTPForm from "./components/auth/LoginWithOTPForm";
import ResetPasswordRequestForm from "./components/auth/ResetPasswordRequestForm";
import MobileLayout from "./components/layout/mobile/MobileLayout";

function App() {
  // const Handleregistration = () => {
  //   console.log("hessab");
  // };
  // const HandleLogin = () => {
  //   console.log("login");
  // };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />

        <Route element={<AuthLayout />}>
          <Route path="/signup" element={<SignupForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/loginWithOTP" element={<LoginWithOTPForm />} />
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
      </Routes>
    </BrowserRouter>

    // <div>
    //   <ButtonComponent
    //     title="ایجاد حساب"
    //     isLink={false}
    //     onClick={Handleregistration}
    //   />

    //   <ButtonComponent title="ورود" isLink={true} onClick={HandleLogin} />

    //   <CheckboxComponent
    //     description={
    //       <>
    //         با<span className="text-[#B94418]">قوانین و حریم خصوصی</span>موافقم
    //       </>
    //     }
    //   />
    // </div>
  );
}

export default App;
