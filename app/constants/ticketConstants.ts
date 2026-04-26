import {
  TicketChannel,
  TicketPriority,
  TicketState,
  TicketType,
} from "~/types/ticket";

import type { SelectOption } from "~/components/tickets/customSelect";

export const labelCls =
  "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

export const inputCls =
  "w-full rounded border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500";

export const triggerCls =
  "flex w-full items-center justify-between rounded border border-gray-200 bg-white px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-none dark:border-gray-700 dark:bg-gray-900 disabled:cursor-not-allowed disabled:opacity-60";

export const PRIORITY_DOT: Record<TicketPriority, string> = {
  [TicketPriority.URGENT]: "bg-red-500",
  [TicketPriority.HIGH]: "bg-orange-500",
  [TicketPriority.MEDIUM]: "bg-amber-400",
  [TicketPriority.LOW]: "bg-emerald-500",
};

export const statusOptions: SelectOption<TicketState>[] = Object.values(
  TicketState,
).map((s) => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " "),
}));

export const priorityOptions: SelectOption<TicketPriority>[] = Object.values(
  TicketPriority,
).map((p) => ({
  value: p,
  label: p.charAt(0).toUpperCase() + p.slice(1),
  dot: PRIORITY_DOT[p],
}));

export const typeOptions: SelectOption<TicketType>[] = Object.values(
  TicketType,
).map((t) => ({
  value: t,
  label: t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(),
}));

export const channelOptions: SelectOption<TicketChannel>[] = [
  { value: TicketChannel.EMAIL, label: "Email" },
  { value: TicketChannel.SMS, label: "SMS" },
  { value: TicketChannel.VOICE, label: "Voice" },
  { value: TicketChannel.CHAT, label: "Chat" },
  { value: TicketChannel.WEB, label: "Web" },
  { value: TicketChannel.API, label: "API" },
];
