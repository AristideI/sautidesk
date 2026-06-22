import dayjs from "dayjs";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Loader2,
} from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import { cn } from "~/helper/cn";

import { getDepartmentLabel, getDisplayName } from "./teamsListHelpers";
import {
  TeamStateBadge,
  TeamSubjectLink,
  TeamTextLink,
} from "./teamTableShared";

import type { User } from "~/types/models/backendUser";

// ── Sorting ────────────────────────────────────────────────────────────────

type SortKey =
  | "subject"
  | "email"
  | "department"
  | "phone"
  | "organisation"
  | "state"
  | "role"
  | "createdAt";

type SortDir = "asc" | "desc";

function sortUsers(users: User[], key: SortKey, dir: SortDir): User[] {
  const sorted = [...users].sort((a, b) => {
    let cmp = 0;
    switch (key) {
      case "subject":
        cmp = (getDisplayName(a) || a.username || "").localeCompare(
          getDisplayName(b) || b.username || "",
        );
        break;
      case "email":
        cmp = (a.email ?? "").localeCompare(b.email ?? "");
        break;
      case "department":
        cmp = (getDepartmentLabel(a) ?? "").localeCompare(
          getDepartmentLabel(b) ?? "",
        );
        break;
      case "phone":
        cmp = (a.phone ?? "").localeCompare(b.phone ?? "");
        break;
      case "organisation": {
        const aOrg =
          typeof a.organisation === "object"
            ? (a.organisation?.name ?? "")
            : "";
        const bOrg =
          typeof b.organisation === "object"
            ? (b.organisation?.name ?? "")
            : "";
        cmp = aOrg.localeCompare(bOrg);
        break;
      }
      case "state":
        cmp = (a.state ?? "").localeCompare(b.state ?? "");
        break;
      case "role":
        cmp = (a.role?.name ?? "").localeCompare(b.role?.name ?? "");
        break;
      case "createdAt":
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
    }
    return dir === "asc" ? cmp : -cmp;
  });
  return sorted;
}

// ── Table primitives ───────────────────────────────────────────────────────

const TD = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => (
  <td
    className={cn(
      "border-r border-gray-100 px-3 py-2.5 align-middle text-sm last:border-r-0 dark:border-gray-800",
      className,
    )}
  >
    {children}
  </td>
);

function SortableHeader({
  label,
  sortKey,
  activeKey,
  dir,
  onSort,
  className,
}: {
  label: string;
  sortKey: SortKey;
  activeKey: SortKey | null;
  dir: SortDir;
  onSort: (key: SortKey) => void;
  className?: string;
}) {
  const isActive = activeKey === sortKey;
  return (
    <th
      scope="col"
      className={cn(
        "border-r border-gray-200/80 bg-slate-50 px-3 py-2 text-left text-[10px] font-semibold tracking-wider text-gray-500 uppercase last:border-r-0 dark:border-gray-700 dark:bg-slate-900/40 dark:text-gray-400",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "flex items-center gap-1 hover:text-gray-800 dark:hover:text-gray-200",
          isActive && "text-gray-800 dark:text-gray-100",
        )}
      >
        {label}
        {isActive ? (
          dir === "asc" ? (
            <ArrowUp className="size-3" />
          ) : (
            <ArrowDown className="size-3" />
          )
        ) : (
          <ArrowUpDown className="size-3 opacity-40" />
        )}
      </button>
    </th>
  );
}

function EmptyCell() {
  return <span className="text-gray-400">{"—"}</span>;
}

// ── TeamsUserTable ─────────────────────────────────────────────────────────

type Props = {
  users: User[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  emptyLabel?: string;
};

export function TeamsUserTable({
  users,
  loading,
  error,
  onRetry,
  emptyLabel = "No users match this filter.",
}: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const displayUsers = sortKey ? sortUsers(users, sortKey, sortDir) : users;

  const allSelected =
    users.length > 0 && users.every((u) => selected.has(u.id));

  const toggleAll = (checked: boolean) => {
    setSelected(checked ? new Set(users.map((u) => u.id)) : new Set());
  };

  const toggleRow = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500 dark:text-gray-400">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        Loading…
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
      >
        <div className="flex items-start gap-2 text-left">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
        {onRetry ? (
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        ) : null}
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-gray-500 dark:text-gray-400">
        {emptyLabel}
      </p>
    );
  }

  const sharedHeaderProps = {
    activeKey: sortKey,
    dir: sortDir,
    onSort: handleSort,
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left">
        <thead>
          <tr>
            <th
              scope="col"
              className="w-8 border-r border-gray-200/80 bg-slate-50 px-3 py-2 last:border-r-0 dark:border-gray-700 dark:bg-slate-900/40"
            >
              <input
                type="checkbox"
                className="rounded border-gray-300"
                checked={allSelected}
                onChange={(e) => toggleAll(e.target.checked)}
                aria-label="Select all"
              />
            </th>
            <SortableHeader
              label="Name"
              sortKey="subject"
              className="min-w-48"
              {...sharedHeaderProps}
            />
            <SortableHeader
              label="Email"
              sortKey="email"
              className="min-w-40"
              {...sharedHeaderProps}
            />
            <SortableHeader
              label="Department"
              sortKey="department"
              className="min-w-28"
              {...sharedHeaderProps}
            />
            <SortableHeader
              label="Phone"
              sortKey="phone"
              className="min-w-28"
              {...sharedHeaderProps}
            />
            <SortableHeader
              label="Organisation"
              sortKey="organisation"
              className="min-w-28"
              {...sharedHeaderProps}
            />
            <SortableHeader
              label="State"
              sortKey="state"
              className="min-w-24"
              {...sharedHeaderProps}
            />
            <SortableHeader
              label="Role"
              sortKey="role"
              className="min-w-24"
              {...sharedHeaderProps}
            />
            <SortableHeader
              label="Created"
              sortKey="createdAt"
              className="min-w-24"
              {...sharedHeaderProps}
            />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800 dark:bg-gray-950">
          {displayUsers.map((user) => {
            const isChecked = selected.has(user.id);
            const deptLabel = getDepartmentLabel(user);
            return (
              <tr
                key={user.id}
                className={cn(
                  "transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-900/40",
                  isChecked && "bg-primary/5",
                )}
              >
                <TD className="w-8">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300"
                    checked={isChecked}
                    onChange={() => toggleRow(user.id)}
                    aria-label={`Select ${getDisplayName(user) || user.username || "user"}`}
                  />
                </TD>
                <TD>
                  <TeamSubjectLink
                    id={user.id}
                    title={getDisplayName(user) || user.username || "—"}
                  />
                </TD>
                <TD>
                  {user.email ? (
                    <TeamTextLink>{user.email}</TeamTextLink>
                  ) : (
                    <EmptyCell />
                  )}
                </TD>
                <TD className="text-gray-700 dark:text-gray-300">
                  {deptLabel ? deptLabel : <EmptyCell />}
                </TD>
                <TD className="text-gray-700 dark:text-gray-300">
                  {user.phone ? user.phone : <EmptyCell />}
                </TD>
                <TD className="text-gray-700 dark:text-gray-300">
                  {user.organisation &&
                  typeof user.organisation === "object" ? (
                    user.organisation.name
                  ) : (
                    <EmptyCell />
                  )}
                </TD>
                <TD>
                  <TeamStateBadge state={user.state} />
                </TD>
                <TD className="text-gray-700 dark:text-gray-300">
                  {user.role?.name ?? <EmptyCell />}
                </TD>
                <TD className="whitespace-nowrap text-gray-500 dark:text-gray-400">
                  {user.createdAt ? (
                    dayjs(user.createdAt).format("DD/MM/YYYY")
                  ) : (
                    <EmptyCell />
                  )}
                </TD>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
