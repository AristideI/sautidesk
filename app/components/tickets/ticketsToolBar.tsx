import {
  ArrowDownUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Link,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
} from "lucide-react";

import { Button } from "../ui/button";

export function Toolbar({
  total,
  onFilterOpen,
  filterCount,
}: {
  total: number;
  onFilterOpen: () => void;
  filterCount: number;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-2.5 dark:border-gray-800 dark:bg-gray-900">
      {/* Sort */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500">Sort By:</span>
        <button
          type="button"
          className="flex h-7 items-center gap-1 rounded border border-gray-200 bg-white px-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
        >
          Created Time
          <ChevronDown className="size-3.5 text-gray-400" />
        </button>
        <button
          type="button"
          className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
          aria-label="Toggle sort direction"
        >
          <ArrowDownUp className="size-3.5 text-gray-500" />
        </button>
      </div>

      {/* Search */}
      <div className="flex flex-1 items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search Tickets"
            className="focus:ring-primary/40 h-7 w-full rounded border border-gray-200 bg-white pr-3 pl-8 text-xs placeholder-gray-400 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
            readOnly
          />
        </div>
        <button
          type="button"
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
        >
          <Settings2 className="size-3.5" />
          Search Settings
        </button>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <Link
          to="/tickets/new"
          className="bg-primary hover:bg-primary/90 inline-flex h-7 items-center gap-1.5 rounded px-2.5 text-xs font-semibold text-white transition-colors"
        >
          <Plus className="size-3.5" />
          New Ticket
        </Link>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<CirclePlus className="size-3.5" />}
        >
          Actions
        </Button>

        <div className="flex items-center gap-1 text-xs text-gray-500">
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-800"
            disabled
          >
            <ChevronLeft className="size-3.5" />
          </button>
          <span className="min-w-14 text-center">
            1 – {total} of {total}
          </span>
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-800"
            disabled
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onFilterOpen}
          className="relative flex h-7 w-7 items-center justify-center rounded border border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          aria-label="Open filters"
        >
          <SlidersHorizontal className="size-3.5 text-gray-600" />
          {filterCount > 0 && (
            <span className="bg-primary absolute -top-1.5 -right-1.5 flex size-3.5 items-center justify-center rounded-full text-[9px] font-bold text-white">
              {filterCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
