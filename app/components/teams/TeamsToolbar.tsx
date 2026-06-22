import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  Search,
  Upload,
} from "lucide-react";

import { Button } from "~/components/ui/button";
import { cn } from "~/helper/cn";

export type TeamsToolbarSortOption = {
  value: string;
  label: string;
};

export type TeamsToolbarProps = {
  className?: string;
  searchPlaceholder: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortOptions?: TeamsToolbarSortOption[];
  sortBy?: string;
  onSortByChange?: (value: string) => void;
  sortAscending?: boolean;
  onSortDirectionToggle?: () => void;
  onAdd?: () => void;
  addLabel?: string;
  /** When true, the Add button is disabled (e.g. organisation not loaded). */
  addDisabled?: boolean;
  onExport?: () => void;
  onImport?: () => void;
  /** Inclusive 1-based range start (e.g. 1). */
  rangeStart: number;
  /** Inclusive range end (e.g. 10). */
  rangeEnd: number;
  totalCount: number;
  disablePrev?: boolean;
  disableNext?: boolean;
  onPrevPage?: () => void;
  onNextPage?: () => void;
};

export function TeamsToolbar({
  className,
  searchPlaceholder,
  searchQuery,
  onSearchChange,
  sortOptions,
  sortBy,
  onSortByChange,
  sortAscending,
  onSortDirectionToggle,
  onAdd,
  addLabel = "Add",
  addDisabled = false,
  onExport,
  onImport,
  rangeStart,
  rangeEnd,
  totalCount,
  disablePrev = true,
  disableNext = true,
  onPrevPage,
  onNextPage,
}: TeamsToolbarProps) {
  const rangeLabel =
    totalCount === 0
      ? "0 of 0"
      : `${rangeStart} - ${rangeEnd} of ${totalCount}`;

  return (
    <div
      className={cn(
        "flex shrink-0 flex-wrap items-end gap-x-4 gap-y-3 border-b border-gray-200 bg-violet-50/90 px-4 py-3 dark:border-gray-800 dark:bg-violet-950/25",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={onAdd}
          disabled={addDisabled}
        >
          {addLabel}
        </Button>

        {sortOptions && sortOptions.length > 0 ? (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Sort By:
            </span>
            <div className="flex items-center gap-1.5">
              <select
                value={sortBy}
                onChange={(e) => onSortByChange?.(e.target.value)}
                className="focus:border-primary focus:ring-primary h-8 min-w-[10rem] rounded-md border border-gray-200 bg-white py-1 pr-8 pl-2 text-sm text-gray-900 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onSortDirectionToggle}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                aria-label={
                  sortAscending
                    ? "Sort ascending. Click for descending."
                    : "Sort descending. Click for ascending."
                }
              >
                {sortAscending ? (
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        ) : null}

        <div className="relative w-full max-w-xl min-w-[12rem] flex-1 sm:min-w-[18rem]">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="focus:border-primary focus:ring-primary w-full rounded-md border border-gray-200 bg-white py-2 pr-9 pl-3 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
          />
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
        <Button
          type="button"
          variant="outline"
          size="md"
          className="border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
          leftIcon={<Upload className="h-4 w-4" aria-hidden="true" />}
          onClick={onExport}
        >
          Export
        </Button>
        <Button
          type="button"
          variant="outline"
          size="md"
          className="border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
          leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
          onClick={onImport}
        >
          Import
        </Button>

        <span className="text-sm whitespace-nowrap text-gray-500 dark:text-gray-400">
          {rangeLabel}
        </span>
        <button
          type="button"
          aria-label="Previous page"
          className="rounded-md border border-gray-200 bg-white p-1.5 text-gray-500 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
          disabled={disablePrev}
          onClick={onPrevPage}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next page"
          className="rounded-md border border-gray-200 bg-white p-1.5 text-gray-500 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
          disabled={disableNext}
          onClick={onNextPage}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
