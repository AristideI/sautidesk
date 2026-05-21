import {
  Building2,
  ChevronLeft,
  CircleCheck,
  Contact,
  Contrast,
  IdCard,
  Languages,
  LogOut,
  Plus,
  Ticket,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { useTheme, type Theme } from "~/contexts/theme";
import { cn } from "~/helper/cn";
import { resolveUrl } from "~/helper/resolveUrl";

import { Button } from "./button";

type MenuItemProps = {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  iconClassName?: string;
  disabled?: boolean;
};

export function MenuItem({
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

export function SubMenuItem({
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

export function UserMenu({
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
  const profileImageUrl = resolveUrl(profile?.url ?? undefined);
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

export function NewMenu() {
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
