import type { TicketFilters } from "~/components/tickets/TicketFilterPanel";

export function activeFilterCount(f: TicketFilters): number {
  return Object.values(f).filter(Boolean).length;
}
