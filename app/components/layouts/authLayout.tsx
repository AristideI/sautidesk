import {
  BadgeQuestionMark,
  Bell,
  BookOpenText,
  BotMessageSquare,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Contact,
  Contrast,
  FileChartColumn,
  House,
  IdCard,
  Languages,
  Loader2,
  LogOut,
  type LucideIcon,
  MessagesSquare,
  Plus,
  Settings,
  Ticket,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router";

import { Button } from "~/components/ui/button";
import { IconButton } from "~/components/ui/iconButton";
import { BACKEND_URL } from "~/config";
import { useAuth } from "~/contexts/authContext";
import { type Theme, useTheme } from "~/contexts/theme";
import { cn } from "~/helper/cn";
import { useHydrated } from "~/hooks/useHydrated";

/** Strapi media URLs are often relative to the API origin. */
function resolveProfileMediaUrl(url: string | null | undefined): string | null {
  if (url == null || !String(url).trim()) return null;
  const u = String(url).trim();
  if (u.startsWith("http://") || u.startsWith("https://")) return u;
  const base = (BACKEND_URL ?? "").replace(/\/$/, "");
  if (!base) return u.startsWith("/") ? u : `/${u}`;
  return u.startsWith("/") ? `${base}${u}` : `${base}/${u}`;
}

type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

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
            className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-x-1 -translate-y-1/2 rounded-md bg-gray-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 dark:bg-gray-800"
          >
            {item.label}
          </span>
        </>
      )}
    </NavLink>
  );
}

function Breadcrumb() {
  const { pathname } = useLocation();
  const segments = pathname.split("/").filter(Boolean);
  const currentLabel =
    segments[0]?.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) ??
    "Dashboard";

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400"
    >
      <NavLink
        to="/dashboard"
        className="text-primary font-medium hover:underline"
      >
        Home
      </NavLink>
      <ChevronRight className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
      <span className="text-gray-700 dark:text-gray-200">{currentLabel}</span>
    </nav>
  );
}

function TrialPill({
  daysLeft = 17,
  totalDays = 30,
}: {
  daysLeft?: number;
  totalDays?: number;
}) {
  const progress = Math.max(
    0,
    Math.min(100, ((totalDays - daysLeft) / totalDays) * 100),
  );

  return (
    <div className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
      <div
        className="relative h-1.5 w-16 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
        aria-hidden="true"
      >
        <div
          className="bg-primary absolute inset-y-0 left-0 rounded-full opacity-60"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span>{daysLeft} Days Left</span>
    </div>
  );
}

type MenuItemProps = {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  iconClassName?: string;
  disabled?: boolean;
};

function MenuItem({
  icon: Icon,
  label,
  onClick,
  iconClassName,
  disabled,
}: MenuItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors",
        disabled
          ? "cursor-default text-gray-400 dark:text-gray-500"
          : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800",
      )}
    >
      <Icon
        className={cn(
          "h-4 w-4 shrink-0",
          iconClassName ??
            (disabled ? "text-gray-400" : "text-gray-500 dark:text-gray-400"),
        )}
      />
      <span className="flex-1">{label}</span>
    </button>
  );
}

type SubMenuOption = {
  label: string;
  onClick: () => void;
  active?: boolean;
};

function SubMenuItem({
  icon: Icon,
  label,
  options,
}: {
  icon: LucideIcon;
  label: string;
  options: SubMenuOption[];
}) {
  return (
    <div className="group/sub relative">
      <button
        type="button"
        className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
      >
        <Icon className="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-400" />
        <span className="flex-1">{label}</span>
        <ChevronLeft className="h-3.5 w-3.5 text-gray-400" />
      </button>
      <div
        role="menu"
        className="invisible absolute top-0 right-full z-50 mr-1 w-48 -translate-y-1 rounded-lg border border-gray-200 bg-white py-1 opacity-0 shadow-lg transition-all duration-100 group-hover/sub:visible group-hover/sub:translate-y-0 group-hover/sub:opacity-100 dark:border-gray-700 dark:bg-gray-900"
      >
        {options.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={opt.onClick}
            className={cn(
              "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors",
              opt.active
                ? "text-primary font-medium"
                : "text-gray-700 dark:text-gray-200",
              "hover:bg-gray-100 dark:hover:bg-gray-800",
            )}
          >
            <span>{opt.label}</span>
            {opt.active ? (
              <CircleCheck className="text-primary h-3.5 w-3.5" />
            ) : null}
          </button>
        ))}
      </div>
    </div>
  );
}

function UserMenu({
  name,
  profile,
  onSignOut,
  onProfile,
}: {
  name: string;
  profile?: { url?: string | null; alt?: string | null } | null;
  onSignOut: () => void;
  onProfile: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const initial = name.trim().charAt(0).toUpperCase() || "U";
  const profileImageUrl = resolveProfileMediaUrl(profile?.url ?? undefined);
  const profileAlt =
    (profile?.alt && profile.alt.trim()) || name || "Profile photo";

  useEffect(() => {
    if (!open) return;
    function onMouseDown(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const themeOptions: SubMenuOption[] = (
    ["light", "dark", "system"] as Theme[]
  ).map((t) => ({
    label: t.charAt(0).toUpperCase() + t.slice(1),
    onClick: () => setTheme(t),
    active: theme === t,
  }));

  const languageOptions: SubMenuOption[] = [
    {
      label: "English - US (en-US)",
      onClick: () => setOpen(false),
      active: true,
    },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open user menu"
        className={cn(
          "relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-semibold transition-opacity hover:opacity-90",
          "focus-visible:ring-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-900",
          profileImageUrl
            ? "ring-2 ring-gray-200 dark:ring-gray-600"
            : "bg-primary text-white",
        )}
      >
        {profileImageUrl ? (
          <img
            src={profileImageUrl}
            alt={profileAlt}
            className="h-full w-full object-cover"
          />
        ) : (
          initial
        )}
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500 dark:border-gray-900"
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute top-full right-0 z-50 mt-2 w-60 rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
          <MenuItem
            icon={IdCard}
            label="My Profile"
            onClick={() => {
              setOpen(false);
              onProfile();
            }}
          />
          <SubMenuItem
            icon={Languages}
            label="English - US (en-US)"
            options={languageOptions}
          />
          <SubMenuItem icon={Contrast} label="Themes" options={themeOptions} />
          <div className="my-1 border-t border-gray-100 dark:border-gray-800" />
          <MenuItem
            icon={CircleCheck}
            label="Available"
            iconClassName="text-green-500"
            disabled
          />
          <div className="my-1 border-t border-gray-100 dark:border-gray-800" />
          <MenuItem
            icon={LogOut}
            label="Sign Out"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function NewMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    function onMouseDown(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items: { label: string; icon: LucideIcon; to: string }[] = [
    { label: "New Ticket", icon: Ticket, to: "/tickets/new" },
    { label: "New Contact", icon: Contact, to: "/contacts/new" },
    { label: "New Agent", icon: UserPlus, to: "/teams/new-agent" },
    { label: "New Department", icon: Building2, to: "/teams/new-department" },
  ];

  return (
    <div ref={ref} className="relative">
      <Button
        variant="secondary"
        leftIcon={<Plus className="h-3.5 w-3.5" />}
        onClick={() => setOpen((v) => !v)}
      >
        New
      </Button>
      {open && (
        <div
          role="menu"
          className="absolute top-full left-0 z-50 mt-2 w-52 rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
          {items.map(({ label, icon: Icon, to }) => (
            <button
              key={to}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                navigate(to);
              }}
              className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <Icon className="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-400" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AuthLayout() {
  const hydrated = useHydrated();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const returnTo = `${pathname}${search}`;
  /** Stable reference — a fresh `{ from }` every render makes `<Navigate>` re-dispatch forever. */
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
    pathname.startsWith("/tickets");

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
              <TrialPill />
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
