import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

import { API } from "~/api";
import { DEFAULT_FILTERS } from "~/constants/defaultTicketFilters";
import { useOrganisation } from "~/contexts/organisationContext";

import type { TicketSearchQuery } from "~/api/services/ticket.service";
import type { TicketFilters } from "~/components/tickets/TicketFilterPanel";

const SEARCH_DEBOUNCE_MS = 3_000;
export const FILTERED_TICKETS_QUERY_KEY = "tickets-filtered";

// ── Date helpers ─────────────────────────────────────────────────────────────

function computeCreatedAfter(value: string): string | undefined {
  const now = new Date();
  switch (value) {
    case "15m":
      return new Date(now.getTime() - 15 * 60_000).toISOString();
    case "30m":
      return new Date(now.getTime() - 30 * 60_000).toISOString();
    case "1h":
      return new Date(now.getTime() - 60 * 60_000).toISOString();
    case "today": {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      return d.toISOString();
    }
    case "yesterday": {
      const d = new Date(now);
      d.setDate(d.getDate() - 1);
      d.setHours(0, 0, 0, 0);
      return d.toISOString();
    }
    case "7d":
      return new Date(now.getTime() - 7 * 24 * 60 * 60_000).toISOString();
    default:
      return undefined;
  }
}

function computeDueDateRange(
  value: string,
): Pick<TicketSearchQuery, "dueBefore" | "dueAfter"> {
  const now = new Date();
  switch (value) {
    case "overdue":
      return { dueBefore: now.toISOString() };
    case "today": {
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      return { dueAfter: now.toISOString(), dueBefore: end.toISOString() };
    }
    case "24h":
      return {
        dueAfter: now.toISOString(),
        dueBefore: new Date(now.getTime() + 24 * 60 * 60_000).toISOString(),
      };
    case "72h":
      return {
        dueAfter: now.toISOString(),
        dueBefore: new Date(now.getTime() + 72 * 60 * 60_000).toISOString(),
      };
    case "5d":
      return {
        dueAfter: now.toISOString(),
        dueBefore: new Date(
          now.getTime() + 5 * 24 * 60 * 60_000,
        ).toISOString(),
      };
    default:
      return {};
  }
}

// ── Filter → query mapper ────────────────────────────────────────────────────

function filtersToQuery(
  filters: TicketFilters,
  debouncedSearch: string,
): TicketSearchQuery {
  const q: TicketSearchQuery = {};

  if (debouncedSearch) q.search = debouncedSearch;
  if (filters.status) q.status = filters.status;
  if (filters.priority) q.priority = filters.priority;
  if (filters.channel) q.channel = filters.channel;
  if (filters.type) q.type = filters.type;
  if (filters.assignedTo) q.assignedTo = filters.assignedTo;
  if (filters.contacts) q.contacts = filters.contacts;
  if (filters.company) q.company = filters.company;
  if (filters.updatedBy) q.updatedBy = filters.updatedBy;
  if (filters.closedBy) q.closedBy = filters.closedBy;
  if (filters.group) q.group = filters.group;
  if (filters.tags) q.tags = filters.tags;
  if (filters.slaTimer) q.slaTimer = filters.slaTimer;

  if (filters.createdAt) {
    q.createdAfter = computeCreatedAfter(filters.createdAt);
  }

  if (filters.dueBy) {
    Object.assign(q, computeDueDateRange(filters.dueBy));
  }

  if (filters.firstResponseTime === "overdue") {
    q.firstResponseOverdue = true;
  } else if (filters.firstResponseTime === "today") {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    q.firstResponseBefore = end.toISOString();
  }

  return q;
}

function isQueryEmpty(q: TicketSearchQuery): boolean {
  return Object.values(q).every((v) => !v);
}

// ── Hook ────────────────────────────────────────────────────────────────────

export default function useTicketFilters() {
  const { organisation } = useOrganisation();
  const orgDocumentId = organisation?.documentId ?? null;

  const [filters, setFilters] = useState<TicketFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search by 3s; other filter changes apply immediately
  useEffect(() => {
    const id = setTimeout(
      () => setDebouncedSearch(filters.search),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(id);
  }, [filters.search]);

  const query = useMemo(
    () => filtersToQuery(filters, debouncedSearch),
    [filters, debouncedSearch],
  );

  const hasFilters = !isQueryEmpty(query);

  const { data, isFetching, error, refetch } = useQuery({
    queryKey: [FILTERED_TICKETS_QUERY_KEY, orgDocumentId, query],
    queryFn: () =>
      API.ticketService.getTicketsByOrganisation(orgDocumentId!, query),
    enabled: !!orgDocumentId && hasFilters,
  });

  const activeFilterCount = useMemo(
    () => Object.values(filters).filter(Boolean).length,
    [filters],
  );

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch("");
  };

  return {
    filters,
    setFilters,
    resetFilters,
    /** Non-null only when at least one filter is active */
    filteredTickets: hasFilters ? (data ?? []) : null,
    isFiltering: hasFilters && isFetching,
    filterError: error instanceof Error ? error : error ? new Error(String(error)) : null,
    activeFilterCount,
    refetchFiltered: () => void refetch(),
  };
}
