import { Navigate, Outlet } from "react-router";
import { hasValidToken, LOGIN_PATH } from "@/lib/auth";

export function ProtectedRoute() {
  if (!hasValidToken()) {
    return <Navigate to={LOGIN_PATH} replace />;
  }
  return <Outlet />;
}
