import { AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";

import { TicketFilterPanel } from "~/components/tickets/TicketFilterPanel";
import TicketSideBar from "~/components/tickets/ticketSideBar";
import { TicketsTable } from "~/components/tickets/TicketsTable";
import { Toolbar } from "~/components/tickets/ticketsToolBar";
import { Button } from "~/components/ui/button";
import { useTickets } from "~/contexts/ticketContext";
import useTicketFilters from "~/hooks/useTicketFilters";

import type { ViewKey } from "~/types/enums";

export function meta() {
  return [{ title: "Sautidesk | Tickets" }];
}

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
  // Unfiltered tickets for the sidebar view counts + background polling
  const { tickets, isLoading, error, refetch } = useTickets();

  // Filter state + server-side filtered fetch
  const {
    filters,
    setFilters,
    filteredTickets,
    isFiltering,
    filterError,
    activeFilterCount,
    refetchFiltered,
  } = useTicketFilters();

  const [activeView, setActiveView] = useState<ViewKey>("unresolved");
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // When filters are active show filtered results, otherwise show all tickets
  const displayTickets = filteredTickets ?? tickets;
  const displayLoading = filteredTickets !== null ? isFiltering : isLoading;
  const displayError = filterError ?? error;
  const handleRetry = filterError
    ? refetchFiltered
    : () => void refetch();

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <Toolbar
        total={displayTickets.length}
        onFilterOpen={() => setFilterPanelOpen((o) => !o)}
        filterCount={activeFilterCount}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        search={filters.search}
        onSearchChange={(value) => setFilters({ ...filters, search: value })}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!sidebarCollapsed && (
          <TicketSideBar
            tickets={tickets}
            activeView={activeView}
            onViewChange={setActiveView}
          />
        )}

        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {displayLoading ? (
            <LoadingState />
          ) : displayError ? (
            <ErrorState error={displayError} onRetry={handleRetry} />
          ) : (
            <TicketsTable tickets={displayTickets} />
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
