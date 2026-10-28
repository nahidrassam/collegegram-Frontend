import { AuthLayout } from "@/components/layout/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";

function App() {
  return (
    <AuthLayout>
      <SignupForm />
    </AuthLayout>
  );
}

export default App;
