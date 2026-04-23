import { cn } from "~/helper/cn";

import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";

/** Header cell: light band + vertical rules between columns (body has no vertical lines). */
export function TeamTableHeaderCell({
  children,
  className,
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      {...rest}
      scope="col"
      className={cn(
        "border-r border-gray-200/90 bg-slate-50 px-4 py-2.5 text-left text-[11px] font-semibold tracking-wide text-gray-600 uppercase last:border-r-0 dark:border-gray-700 dark:bg-slate-900/40 dark:text-gray-400",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function TeamTableBodyCell({
  children,
  className,
  ...rest
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      {...rest}
      className={cn(
        "px-2 py-4 align-middle text-sm text-gray-800 dark:text-gray-200",
        className,
      )}
    >
      {children}
    </td>
  );
}

const stateDot: Record<string, string> = {
  active: "bg-emerald-500",
  suspended: "bg-amber-500",
  inactive: "bg-slate-400",
};

export function TeamStateBadge({ state }: { state?: string | null }) {
  const s = (state ?? "").toLowerCase();
  const dot = stateDot[s] ?? "bg-slate-300";

  return (
    <span className="inline-flex items-center gap-2 font-medium text-gray-800 dark:text-gray-200">
      <span className={cn("size-2 shrink-0 rounded-sm", dot)} aria-hidden />
      <span className="capitalize">{state ? state : "—"}</span>
    </span>
  );
}

/** Primary name / subject column: small id hash + blue link-style title. */
export function TeamSubjectLink({
  id,
  title,
  subtitle,
}: {
  id: number;
  title: string;
  subtitle?: string | null;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <span className="shrink-0 pt-0.5 font-mono text-xs text-gray-400 dark:text-gray-500">
        #{id}
      </span>
      <div className="min-w-0">
        <button
          type="button"
          className="text-primary dark:text-primary text-left font-medium hover:underline"
        >
          {title || "—"}
        </button>
        {subtitle ? (
          <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function TeamTextLink({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      className="text-primary dark:text-primary text-left hover:underline"
    >
      {children}
    </button>
  );
}
