import { AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";

import { TicketFilterPanel } from "~/components/tickets/TicketFilterPanel";
import TicketSideBar from "~/components/tickets/ticketSideBar";
import { TicketsTable } from "~/components/tickets/TicketsTable";
import { Toolbar } from "~/components/tickets/ticketsToolBar";
import { Button } from "~/components/ui/button";
import { DEFAULT_FILTERS } from "~/constants/defaultTicketFilters";
import { useTickets } from "~/contexts/ticketContext";
import { activeFilterCount } from "~/helper/activeFilterCount";

import type { TicketFilters } from "~/components/tickets/TicketFilterPanel";
import type { ViewKey } from "~/types/enums";

export function meta() {
  return [{ title: "Sautidesk | Tickets" }];
}

// ── Views sidebar ──────────────────────────────────────────────────────────

// ── Toolbar ────────────────────────────────────────────────────────────────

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const filterCount = activeFilterCount(filters);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <Toolbar
        total={tickets.length}
        onFilterOpen={() => setFilterPanelOpen((o) => !o)}
        filterCount={filterCount}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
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
