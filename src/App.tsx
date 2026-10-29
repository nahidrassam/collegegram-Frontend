import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { AuthLayout } from "@/components/layout/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";

import LoginForm from "@/components/auth/LoginForm";
import ResetPasswordForm from "@/components/auth/ResetPasswordform";

import ButtonComponent from "./components/ui/ButtonComponent";
import CheckboxComponent from "./components/ui/CheckboxComponent";


function App() {
  const Handleregistration = () => {
    console.log("hessab");
  };
  const HandleLogin = () => {
    console.log("login");
  };

  return (
<<<<<<< HEAD
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />

        <Route element={<AuthLayout />}>
          <Route path="/signup" element={<SignupForm />} />
          <Route path="/login" element={<LoginForm />} />
        </Route>

        <Route path="/reset-password" element={<ResetPasswordForm />} />
      </Routes>
    </BrowserRouter>
=======
    // <AuthLayout>
    //   <SignupForm />
    // </AuthLayout>
    <div>
      <ButtonComponent
        title="ایجاد حساب"
        isLink={false}
        onClick={Handleregistration}
      />

      <ButtonComponent title="ورود" isLink={true} onClick={HandleLogin} />

      <CheckboxComponent
        description={
          <>
            با<span className="text-[#B94418]">قوانین و حریم خصوصی</span>موافقم
          </>
        }
      />
    </div>
>>>>>>> main
  );
}

export default App;
