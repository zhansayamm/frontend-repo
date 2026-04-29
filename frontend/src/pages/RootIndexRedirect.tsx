import { Navigate } from "react-router-dom";
import { useAuthStore } from "../features/auth/store/useAuthStore";

export function RootIndexRedirect() {
  const role = useAuthStore((s) => s.user?.role);
  if (role === "admin") return <Navigate to="/admin" replace />;
  if (role === "professor") return <Navigate to="/professor" replace />;
  return <Navigate to="/student" replace />;
}

