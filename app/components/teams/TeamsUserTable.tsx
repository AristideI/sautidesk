import dayjs from "dayjs";
import { AlertCircle, Loader2, Ticket } from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";

import { getDepartmentLabel, getDisplayName } from "./teamsListHelpers";
import {
  TeamStateBadge,
  TeamSubjectLink,
  TeamTableBodyCell,
  TeamTableHeaderCell,
  TeamTextLink,
} from "./teamTableShared";

import type { User } from "~/types/models/backendUser";

type Props = {
  users: User[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  emptyLabel?: string;
};

function EmptyCell() {
  return <span className="text-gray-400 dark:text-gray-500">{"\u2014"}</span>;
}

export function TeamsUserTable({
  users,
  loading,
  error,
  onRetry,
  emptyLabel = "No users match this filter.",
}: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const allSelected =
    users.length > 0 && users.every((u) => selected.has(u.id));

  const toggleAll = () => {
    setSelected((prev) => {
      if (users.length === 0) return new Set();
      const allVisibleSelected = users.every((u) => prev.has(u.id));
      if (allVisibleSelected) return new Set();
      return new Set(users.map((u) => u.id));
    });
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

  return (
    <div className="overflow-x-auto rounded-md border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-950">
      <table className="min-w-full border-collapse text-left">
        <thead>
          <tr>
            <TeamTableHeaderCell className="w-12 text-center">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                className="focus:ring-primary/30 size-3.5 rounded border-gray-300 text-gray-900 dark:border-gray-600 dark:bg-gray-900"
                aria-label="Select all rows"
              />
            </TeamTableHeaderCell>
            <TeamTableHeaderCell>Subject</TeamTableHeaderCell>
            <TeamTableHeaderCell>Email</TeamTableHeaderCell>
            <TeamTableHeaderCell>Department</TeamTableHeaderCell>
            <TeamTableHeaderCell>Phone</TeamTableHeaderCell>
            <TeamTableHeaderCell>Organisation</TeamTableHeaderCell>
            <TeamTableHeaderCell>State</TeamTableHeaderCell>
            <TeamTableHeaderCell>Role</TeamTableHeaderCell>
            <TeamTableHeaderCell>Created</TeamTableHeaderCell>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-800 dark:bg-gray-950">
          {users.map((user) => {
            const deptLabel = getDepartmentLabel(user);
            return (
              <tr
                key={user.id}
                className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-900/50"
              >
                <TeamTableBodyCell className="text-center">
                  <input
                    type="checkbox"
                    checked={selected.has(user.id)}
                    onChange={() => toggleRow(user.id)}
                    className="focus:ring-primary/30 size-3.5 rounded border-gray-300 text-gray-900 dark:border-gray-600 dark:bg-gray-900"
                    aria-label={`Select ${getDisplayName(user) || user.username || "user"}`}
                  />
                </TeamTableBodyCell>
                <TeamTableBodyCell>
                  <div className="flex min-w-[12rem] items-start gap-2">
                    <Ticket
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-violet-500 opacity-90"
                    />
                    <TeamSubjectLink
                      id={user.id}
                      title={getDisplayName(user) || user.username || "—"}
                    />
                  </div>
                </TeamTableBodyCell>
                <TeamTableBodyCell>
                  {user.email ? (
                    <TeamTextLink>{user.email}</TeamTextLink>
                  ) : (
                    <EmptyCell />
                  )}
                </TeamTableBodyCell>
                <TeamTableBodyCell className="text-gray-700 dark:text-gray-300">
                  {deptLabel ? deptLabel : <EmptyCell />}
                </TeamTableBodyCell>
                <TeamTableBodyCell className="text-gray-700 dark:text-gray-300">
                  {user.phone ? user.phone : <EmptyCell />}
                </TeamTableBodyCell>
                <TeamTableBodyCell className="text-gray-700 dark:text-gray-300">
                  {user.organisation &&
                  typeof user.organisation === "object" ? (
                    user.organisation.name
                  ) : (
                    <EmptyCell />
                  )}
                </TeamTableBodyCell>
                <TeamTableBodyCell className="min-w-[8.5rem]">
                  <TeamStateBadge state={user.state} />
                </TeamTableBodyCell>
                <TeamTableBodyCell className="text-gray-700 dark:text-gray-300">
                  {user.role?.name ?? <EmptyCell />}
                </TeamTableBodyCell>
                <TeamTableBodyCell className="whitespace-nowrap text-gray-500 dark:text-gray-400">
                  {user.createdAt ? (
                    dayjs(user.createdAt).format("DD/MM/YYYY")
                  ) : (
                    <EmptyCell />
                  )}
                </TeamTableBodyCell>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
