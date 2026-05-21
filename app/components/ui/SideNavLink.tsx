import { NavLink } from "react-router";

import type { LucideIcon } from "lucide-react";

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

export default function SideNavLink({ item }: { item: NavItem }) {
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
