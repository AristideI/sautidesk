import {
  AlertCircle,
  ArrowDownUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Info,
  Loader2,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { TicketFilterPanel } from "~/components/tickets/TicketFilterPanel";
import { TicketsTable } from "~/components/tickets/TicketsTable";
import { Button } from "~/components/ui/button";
import { DEFAULT_FILTERS } from "~/constants/defaultTicketFilters";
import { useTickets } from "~/contexts/ticketContext";
import { activeFilterCount } from "~/helper/activeFilterCount";
import { cn } from "~/helper/cn";
import { TicketState } from "~/types/ticket";

import type { TicketFilters } from "~/components/tickets/TicketFilterPanel";
import type { ITicket } from "~/types/ticket";

export function meta() {
  return [{ title: "Sautidesk | Tickets" }];
}

// ── Views sidebar ──────────────────────────────────────────────────────────

type ViewKey =
  | "all"
  | "my_open_pending"
  | "unassigned"
  | "watching"
  | "unresolved"
  | "archived"
  | "spam"
  | "trash";

const VIEWS: { key: ViewKey; label: string; info?: true }[] = [
  { key: "all", label: "All Tickets" },
  { key: "my_open_pending", label: "My Open and Pending" },
  { key: "unassigned", label: "Unassigned" },
  { key: "watching", label: "Tickets I'm Watching" },
  { key: "unresolved", label: "All Unresolved" },
  { key: "archived", label: "Archived", info: true },
  { key: "spam", label: "Spam" },
  { key: "trash", label: "Trash" },
];

function ViewsSidebar({
  tickets,
  activeView,
  onViewChange,
}: {
  tickets: ITicket[];
  activeView: ViewKey;
  onViewChange: (v: ViewKey) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);

  const counts: Record<ViewKey, number> = {
    all: tickets.length,
    my_open_pending: tickets.filter(
      (t) => t.state === TicketState.OPEN || t.state === TicketState.PENDING,
    ).length,
    unassigned: tickets.filter((t) => !t.ownedBy).length,
    watching: 0,
    unresolved: tickets.filter(
      (t) => t.state !== TicketState.RESOLVED && t.state !== TicketState.CLOSED,
    ).length,
    archived: 0,
    spam: 0,
    trash: 0,
  };

  return (
    <aside className="flex w-48 shrink-0 flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold tracking-wide text-gray-600 uppercase hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-900"
      >
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 transition-transform",
            collapsed && "-rotate-90",
          )}
        />
        Views
      </button>

      {!collapsed && (
        <ul className="flex flex-col py-1">
          {VIEWS.map((view) => {
            const isActive = view.key === activeView;
            return (
              <li key={view.key}>
                <button
                  type="button"
                  onClick={() => onViewChange(view.key)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-1.5 text-xs transition-colors",
                    isActive
                      ? "text-primary font-semibold"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-900",
                  )}
                >
                  <span className="flex items-center gap-1">
                    {view.label}
                    {view.info && (
                      <Info className="size-3 text-gray-400" aria-hidden />
                    )}
                  </span>
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      isActive ? "text-primary font-bold" : "text-gray-400",
                    )}
                  >
                    {counts[view.key]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}

// ── Toolbar ────────────────────────────────────────────────────────────────

function Toolbar({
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

// ── Loading / error states ─────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="flex flex-1 items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
      <Loader2 className="size-5 animate-spin" />
      Loading tickets…
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="m-4 flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
    >
      <div className="flex items-start gap-2 text-left">
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
        <span>{error.message}</span>
      </div>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function Tickets() {
  const { tickets, isLoading, error, refetch } = useTickets();
  const [activeView, setActiveView] = useState<ViewKey>("unresolved");
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [filters, setFilters] = useState<TicketFilters>(DEFAULT_FILTERS);

  const filterCount = activeFilterCount(filters);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <Toolbar
        total={tickets.length}
        onFilterOpen={() => setFilterPanelOpen((o) => !o)}
        filterCount={filterCount}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ViewsSidebar
          tickets={tickets}
          activeView={activeView}
          onViewChange={setActiveView}
        />

        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {isLoading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <TicketsTable tickets={tickets} />
          )}
        </div>

        {filterPanelOpen && (
          <TicketFilterPanel
            filters={filters}
            onChange={setFilters}
            onClose={() => setFilterPanelOpen(false)}
            onApply={() => setFilterPanelOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
