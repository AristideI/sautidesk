import type { TicketFilters } from "~/components/tickets/TicketFilterPanel";

export const DEFAULT_FILTERS: TicketFilters = {
  // Time-based
  createdAt: "",
  dueBy: "",
  firstResponseTime: "",

  // SLA
  slaTimer: "",

  // Enum filters
  priority: "",
  type: "",
  status: "",
  channel: "",

  // Entity references
  assignedTo: "",
  group: "",
  updatedBy: "",
  closedBy: "",
  notifiedAgents: "",
  contacts: "",
  company: "",

  // Text search
  tags: "",
  search: "",
};
