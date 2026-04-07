import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";
import NotFoundPage from "@/pages/NotFoundPage";

interface AuthGuardProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const { user, isAuthenticated, isAdmin } = useAuthStore();

  if (!isAuthenticated()) {
    if (requireAdmin) {
      // Non-authenticated users hitting /admin get 404 (hide admin existence)
      return <NotFoundPage />;
    }
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin()) {
    // Authenticated but non-admin users also get 404
    return <NotFoundPage />;
  }

  return <>{children}</>;
}
