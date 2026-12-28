import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Link,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { Button } from "../ui/button";

function SearchSettingsDropdown({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute top-full left-0 z-50 mt-1 flex w-150 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
          Search Settings
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex min-h-70 divide-x divide-gray-200 dark:divide-gray-700">
        {/* Left panel */}
        <div className="flex-1 p-4" />
        {/* Right panel */}
        <div className="flex-1 p-4" />
      </div>

      {/* Footer */}
      <div className="flex items-center gap-2 border-t border-gray-200 px-4 py-3 dark:border-gray-700">
        <Button variant="primary" size="sm" onClick={onClose}>
          Apply
        </Button>
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function Toolbar({
  total,
  onFilterOpen,
  filterCount,
  sidebarCollapsed,
  onToggleSidebar,
  search,
  onSearchChange,
}: {
  total: number;
  onFilterOpen: () => void;
  filterCount: number;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  search: string;
  onSearchChange: (value: string) => void;
}) {
  const navigate = useNavigate();
  const [searchSettingsOpen, setSearchSettingsOpen] = useState(false);
  const searchSettingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        searchSettingsRef.current &&
        !searchSettingsRef.current.contains(e.target as Node)
      ) {
        setSearchSettingsOpen(false);
      }
    }
    if (searchSettingsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchSettingsOpen]);

  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 px-4 py-2.5 dark:border-gray-800 dark:bg-gray-900">
      {/* Search */}
      <div className="flex w-1/2 items-center gap-2">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
          aria-label={sidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="size-3.5 text-gray-600 dark:text-gray-400" />
          ) : (
            <PanelLeftClose className="size-3.5 text-gray-600 dark:text-gray-400" />
          )}
        </button>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-7 items-center gap-1.5 rounded border border-gray-200 bg-white px-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </button>
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search Tickets"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="focus:ring-primary/40 h-8 w-full rounded border border-gray-200 bg-white pr-3 pl-8 text-xs placeholder-gray-400 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
          />
        </div>
        <div className="relative" ref={searchSettingsRef}>
          <button
            type="button"
            onClick={() => setSearchSettingsOpen((o) => !o)}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
          >
            <Settings2 className="size-3.5" />
            Search Settings
          </button>
          {searchSettingsOpen && (
            <SearchSettingsDropdown
              onClose={() => setSearchSettingsOpen(false)}
            />
          )}
        </div>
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
