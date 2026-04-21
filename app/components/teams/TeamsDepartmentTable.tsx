import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { AlertCircle, Building2, Loader2 } from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";

import {
  TeamStateBadge,
  TeamSubjectLink,
  TeamTableBodyCell,
  TeamTableHeaderCell,
} from "./teamTableShared";

import type { Department } from "~/types/models/department";

dayjs.extend(relativeTime);

type Props = {
  departments: Department[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  emptyLabel?: string;
};

function EmptyCell() {
  return <span className="text-gray-400 dark:text-gray-500">{"\u2014"}</span>;
}

function formatUpdated(iso?: string) {
  if (!iso) return <EmptyCell />;
  try {
    const d = dayjs(iso);
    if (!d.isValid()) return <EmptyCell />;
    return (
      <span className="text-gray-500 tabular-nums dark:text-gray-400">
        {d.fromNow()}
      </span>
    );
  } catch {
    return <EmptyCell />;
  }
}

export function TeamsDepartmentTable({
  departments,
  loading,
  error,
  onRetry,
  emptyLabel = "No departments match this filter.",
}: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const allSelected =
    departments.length > 0 && departments.every((d) => selected.has(d.id));

  const toggleAll = () => {
    setSelected((prev) => {
      if (departments.length === 0) return new Set();
      const allVisibleSelected = departments.every((d) => prev.has(d.id));
      if (allVisibleSelected) return new Set();
      return new Set(departments.map((d) => d.id));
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

  if (departments.length === 0) {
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
            <TeamTableHeaderCell>Name</TeamTableHeaderCell>
            <TeamTableHeaderCell>Description</TeamTableHeaderCell>
            <TeamTableHeaderCell>State</TeamTableHeaderCell>
            <TeamTableHeaderCell>Updated</TeamTableHeaderCell>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-800 dark:bg-gray-950">
          {departments.map((row) => (
            <tr
              key={row.id}
              className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-900/50"
            >
              <TeamTableBodyCell className="text-center">
                <input
                  type="checkbox"
                  checked={selected.has(row.id)}
                  onChange={() => toggleRow(row.id)}
                  className="focus:ring-primary/30 size-3.5 rounded border-gray-300 text-gray-900 dark:border-gray-600 dark:bg-gray-900"
                  aria-label={`Select ${row.name ?? "department"}`}
                />
              </TeamTableBodyCell>
              <TeamTableBodyCell>
                <div className="flex min-w-[12rem] items-start gap-2">
                  <Building2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-violet-500 opacity-90"
                  />
                  <TeamSubjectLink id={row.id} title={row.name ?? "—"} />
                </div>
              </TeamTableBodyCell>
              <TeamTableBodyCell className="max-w-md text-gray-700 dark:text-gray-300">
                {row.description ? (
                  <span className="line-clamp-2">{row.description}</span>
                ) : (
                  <EmptyCell />
                )}
              </TeamTableBodyCell>
              <TeamTableBodyCell className="min-w-[8.5rem]">
                <TeamStateBadge state={row.state} />
              </TeamTableBodyCell>
              <TeamTableBodyCell className="whitespace-nowrap">
                {formatUpdated(row.updatedAt)}
              </TeamTableBodyCell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
