import {
  TicketChannel,
  TicketPriority,
  TicketState,
  TicketType,
} from "~/types/ticket";

import type { SelectOption } from "~/components/tickets/customSelect";

const PRIORITY_DOT: Record<TicketPriority, string> = {
  [TicketPriority.LOW]: "bg-green-500",
  [TicketPriority.MEDIUM]: "bg-yellow-400",
  [TicketPriority.HIGH]: "bg-orange-500",
  [TicketPriority.URGENT]: "bg-red-600",
};

export const STATE_OPTIONS: SelectOption<string>[] = Object.values(
  TicketState,
).map((s) => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " "),
}));

export const PRIORITY_SELECT_OPTIONS: SelectOption<string>[] = Object.values(
  TicketPriority,
).map((p) => ({
  value: p,
  label: p.charAt(0).toUpperCase() + p.slice(1),
  dot: PRIORITY_DOT[p],
}));

export const TYPE_OPTIONS: SelectOption<string>[] = Object.values(
  TicketType,
).map((t) => ({
  value: t,
  label:
    t.charAt(0).toUpperCase() + t.slice(1).toLowerCase().replace(/_/g, " "),
}));

export const CHANNEL_OPTIONS: SelectOption<string>[] = Object.values(
  TicketChannel,
).map((c) => ({
  value: c,
  label: c.charAt(0).toUpperCase() + c.slice(1),
}));
