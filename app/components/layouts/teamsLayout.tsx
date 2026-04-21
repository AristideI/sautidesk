import { Building2, type LucideIcon, Users, UsersRound } from "lucide-react";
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
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-gray-50 dark:bg-gray-950">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="flex w-56 shrink-0 flex-col overflow-y-auto border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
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

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-gray-950">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
