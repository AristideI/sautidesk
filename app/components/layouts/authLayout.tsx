import { Link, Navigate, Outlet } from "react-router";

import { ThemeToggle } from "~/components/theme-toggle";
import { useAuth } from "~/contexts/authContext";

export default function AuthLayout() {
  const { isAuthenticated, user, logout } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-gray-50"
          >
            <img
              src="/logo/logoText.png"
              alt="SautiDesk"
              className="h-7 w-auto"
            />
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user && (
              <span className="hidden text-sm text-gray-700 sm:inline dark:text-gray-300">
                {user.username || user.email}
              </span>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 dark:focus-visible:ring-offset-gray-900"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
