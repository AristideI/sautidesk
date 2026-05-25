import { Loader2 } from "lucide-react";
import { Navigate, Outlet } from "react-router";

import { useAuth } from "~/contexts/authContext";
import { useHydrated } from "~/hooks/useHydrated";

export default function GuestLayout() {
  const hydrated = useHydrated();
  const { isAuthenticated } = useAuth();

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Loader2
          className="text-primary h-8 w-8 animate-spin"
          aria-label="Loading session"
        />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
