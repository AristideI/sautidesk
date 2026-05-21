import { ChevronRight } from "lucide-react";
import { NavLink, useLocation } from "react-router";

export default function Breadcrumb() {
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
