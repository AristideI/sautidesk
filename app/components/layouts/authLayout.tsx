import {
  BadgeQuestionMark,
  BookOpenText,
  BotMessageSquare,
  Contact,
  FileChartColumn,
  Group,
  House,
  type LucideIcon,
  MessagesSquare,
  Settings,
  Ticket,
  Users,
  UsersRound,
} from "lucide-react";
import { Link, Navigate, NavLink, Outlet } from "react-router";

import { ThemeToggle } from "~/components/theme-toggle";
import { useAuth } from "~/contexts/authContext";

type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

const primaryNav: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: House },
  { to: "/tickets", label: "Tickets", icon: Ticket },
  { to: "/departments", label: "Departments", icon: Group },
  { to: "/managers", label: "Managers", icon: Users },
  { to: "/agents", label: "Agents", icon: UsersRound },
  { to: "/contacts", label: "Contacts", icon: Contact },
  { to: "/knowledge-base", label: "Knowledge base", icon: BookOpenText },
  { to: "/conversations", label: "Conversations", icon: MessagesSquare },
  { to: "/ai", label: "AI", icon: BotMessageSquare },
  { to: "/reports", label: "Reports", icon: FileChartColumn },
  { to: "/settings", label: "Settings", icon: Settings },
];

const bottomNav: NavItem[] = [
  { to: "/support", label: "Support", icon: BadgeQuestionMark },
];

function SideNavLink({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      aria-label={item.label}
      className={({ isActive }) =>
        `group relative flex h-10 w-10 items-center justify-center rounded-md transition-colors ${
          isActive ? "bg-white" : "hover:bg-white/10"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`h-5 w-5 ${isActive ? "text-primary" : "text-white/80"}`}
          />
          <span
            role="tooltip"
            className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 translate-x-[-4px] rounded-md bg-gray-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-gray-800"
          >
            {item.label}
          </span>
        </>
      )}
    </NavLink>
  );
}

export default function AuthLayout() {
  const { isAuthenticated, user, logout } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <aside className="bg-primary sticky top-0 flex h-screen w-14 flex-col items-center py-3">
        <div className="flex h-10 w-10 items-center justify-center">
          <img
            src="/logo/logoWhite.png"
            alt="SautiDesk"
            className="h-7 w-auto"
          />
        </div>

        <nav className="mt-4 flex flex-1 flex-col items-center gap-1">
          {primaryNav.map((item) => (
            <SideNavLink key={item.to} item={item} />
          ))}
        </nav>

        <nav className="flex flex-col items-center gap-1">
          {bottomNav.map((item) => (
            <SideNavLink key={item.to} item={item} />
          ))}
        </nav>
      </aside>
      <section className="flex-1">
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
      </section>
    </div>
  );
}
