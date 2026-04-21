import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Search,
  type LucideIcon,
  Users,
  UsersRound,
} from "lucide-react";
import { NavLink, Outlet } from "react-router";

import { cn } from "~/helper/cn";

const STATUS_ITEMS = [
  { slug: "all", label: "All" },
  { slug: "suspended", label: "Suspended" },
  { slug: "deleted", label: "Deleted" },
] as const;

type TeamSection = {
  id: string;
  label: string;
  icon: LucideIcon;
  basePath: string;
};

const SECTIONS: TeamSection[] = [
  {
    id: "agents",
    label: "Agents",
    icon: UsersRound,
    basePath: "/teams/agents",
  },
  {
    id: "managers",
    label: "Managers",
    icon: Users,
    basePath: "/teams/managers",
  },
  {
    id: "departments",
    label: "Departments",
    icon: Building2,
    basePath: "/teams/departments",
  },
];

export default function TeamsLayout() {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-gray-50 dark:bg-gray-950">
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-56 shrink-0 flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.id}
                className="border-b border-gray-100 dark:border-gray-800"
              >
                <div className="flex items-center gap-2 bg-slate-100/90 px-3 py-2.5 dark:bg-slate-800/80">
                  <Icon
                    aria-hidden="true"
                    className="h-4 w-4 text-slate-600 dark:text-slate-300"
                  />
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {section.label}
                  </span>
                </div>
                <nav
                  className="flex flex-col py-1"
                  aria-label={`${section.label} filters`}
                >
                  {STATUS_ITEMS.map(({ slug, label }) => {
                    const to = `${section.basePath}/${slug}`;
                    return (
                      <NavLink
                        key={slug}
                        to={to}
                        className={({ isActive }) =>
                          cn(
                            "px-3 py-2 text-sm transition-colors",
                            isActive
                              ? "text-primary bg-primary/5 font-semibold"
                              : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/80",
                          )
                        }
                      >
                        {label}
                      </NavLink>
                    );
                  })}
                </nav>
              </div>
            );
          })}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-gray-950">
          <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Sort By:
              </span>
              <select
                aria-label="Sort by"
                className="rounded-md border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-800 shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                defaultValue="name"
              >
                <option value="name">Name</option>
                <option value="created">Created date</option>
              </select>
              <button
                type="button"
                aria-label="Sort ascending"
                className="rounded-md border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
            </div>

            <div className="relative min-w-[200px] flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                placeholder="Search name or email or title"
                className="focus:border-primary focus:ring-primary w-full rounded-md border border-gray-200 bg-white py-2 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              />
            </div>

            <div className="ml-auto flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>0 of 0</span>
              <button
                type="button"
                aria-label="Previous page"
                className="rounded border border-gray-200 p-1 text-gray-400 disabled:opacity-40 dark:border-gray-700"
                disabled
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next page"
                className="rounded border border-gray-200 p-1 text-gray-400 disabled:opacity-40 dark:border-gray-700"
                disabled
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="min-h-[200px] flex-1 p-4">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
