import {
  BadgeQuestionMark,
  Bell,
  BookOpenText,
  BotMessageSquare,
  Contact,
  FileChartColumn,
  House,
  Loader2,
  MessagesSquare,
  Settings,
  Ticket,
  Users,
} from "lucide-react";
import { useMemo } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router";

import { Button } from "~/components/ui/button";
import { IconButton } from "~/components/ui/iconButton";
import { useAuth } from "~/contexts/authContext";
import { useOrganisation } from "~/contexts/organisationContext";
import { cn } from "~/helper/cn";
import { useHydrated } from "~/hooks/useHydrated";

import { NewMenu, UserMenu } from "../ui/popUpMenus";
import SideNavLink from "../ui/SideNavLink";

import Breadcrumb from "./breadCrumb";
import TrialPill from "./TrialPill";

import type { NavItem } from "../ui/SideNavLink";

const primaryNav: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: House },
  { to: "/tickets", label: "Tickets", icon: Ticket },
  { to: "/teams", label: "Teams", icon: Users },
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

export default function AuthLayout() {
  const hydrated = useHydrated();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const returnTo = `${pathname}${search}`;

  const { organisation } = useOrganisation();

  const loginRedirectState = useMemo(() => ({ from: returnTo }), [returnTo]);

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

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={loginRedirectState} />;
  }

  const isTeamsArea =
    pathname.startsWith("/teams") ||
    pathname.startsWith("/contacts") ||
    pathname.startsWith("/tickets") ||
    pathname.startsWith("/knowledge-base") ||
    pathname.startsWith("/ai") ||
    pathname.startsWith("/conversations");

  return (
    <div
      className={cn(
        "flex bg-gray-50 dark:bg-gray-950",
        isTeamsArea ? "h-svh max-h-svh overflow-hidden" : "min-h-screen",
      )}
    >
      <aside className="bg-primary sticky top-0 flex h-screen w-14 shrink-0 flex-col items-center py-3">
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
      <section
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          isTeamsArea && "min-h-0 overflow-hidden",
        )}
      >
        <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between gap-4 px-6 py-2">
            <Breadcrumb />

            <div className="flex items-center gap-2">
              <TrialPill trialEnd={organisation?.trialEndsAt} />
              <NewMenu />
              <Button variant="secondary">Get Started</Button>
              <Button variant="secondary">Request Demo</Button>
              <Button variant="primary">Explore My Plan</Button>
              <IconButton
                icon={<Bell />}
                label="Notifications"
                variant="secondary"
                size="md"
                showBadge
              />
              <UserMenu
                name={user?.username || user?.email || "U"}
                profile={user?.profile}
                onSignOut={logout}
                onProfile={() => navigate("/settings")}
              />
            </div>
          </div>
        </header>

        <main
          className={cn(
            "flex-1",
            isTeamsArea
              ? "flex min-h-0 flex-col overflow-hidden p-0"
              : "px-6 py-8",
          )}
        >
          <Outlet />
        </main>
      </section>
    </div>
  );
}
