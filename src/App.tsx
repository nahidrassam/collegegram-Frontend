import { AuthLayout } from "@/components/layout/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";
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
  );
}

export default App;
