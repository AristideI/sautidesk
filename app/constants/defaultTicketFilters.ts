import type { TicketFilters } from "~/components/tickets/TicketFilterPanel";

export const DEFAULT_FILTERS: TicketFilters = {
  updatedBy: "",
  closedBy: "",
  notifiedAgents: "",
  channel: "",
  company: "",
  contacts: "",
  type: "",
  assignedTo: "",
  priority: "",
  status: "",
};
