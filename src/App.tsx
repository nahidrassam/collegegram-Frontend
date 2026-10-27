import { AuthLayout } from "@/components/layout/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";

function App() {
  return (
    <AuthLayout>
      <SignupForm />

      <div className="flex-1 rounded-2xl bg-panel text-panel-foreground">
        پنل
      </div>
    </AuthLayout>
  );
}

export default App;
