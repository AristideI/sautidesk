import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import {
  ChevronDown,
  Code,
  Globe,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { cn } from "~/helper/cn";
import { TicketChannel, TicketPriority } from "~/types/ticket";

import type { ITicket } from "~/types/ticket";

dayjs.extend(relativeTime);

// ── Table primitives ───────────────────────────────────────────────────────

const TH = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => (
  <th
    scope="col"
    className={cn(
      "border-r border-gray-200/80 bg-slate-50 px-3 py-2 text-left text-[10px] font-semibold tracking-wider text-gray-500 uppercase last:border-r-0 dark:border-gray-700 dark:bg-slate-900/40 dark:text-gray-400",
      className,
    )}
  >
    {children}
  </th>
);

const TD = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => (
  <td
    className={cn(
      "border-r border-gray-100 px-3 py-2.5 align-middle text-sm last:border-r-0 dark:border-gray-800",
      className,
    )}
  >
    {children}
  </td>
);

// ── Channel icon ───────────────────────────────────────────────────────────

function ChannelIcon({ channel }: { channel: TicketChannel }) {
  const cls = "size-4 text-gray-400";
  switch (channel) {
    case TicketChannel.EMAIL:
      return <Mail className={cls} aria-label="Email" />;
    case TicketChannel.SMS:
      return <MessageSquare className={cls} aria-label="SMS" />;
    case TicketChannel.VOICE:
      return <Phone className={cls} aria-label="Voice" />;
    case TicketChannel.CHAT:
      return <MessageCircle className={cls} aria-label="Chat" />;
    case TicketChannel.WEB:
      return <Globe className={cls} aria-label="Web" />;
    case TicketChannel.API:
      return <Code className={cls} aria-label="API" />;
    default:
      return <Mail className={cls} />;
  }
}

// ── Priority cell ──────────────────────────────────────────────────────────

const PRIORITY_DOT: Record<TicketPriority, string> = {
  [TicketPriority.URGENT]: "bg-red-500",
  [TicketPriority.HIGH]: "bg-orange-500",
  [TicketPriority.MEDIUM]: "bg-amber-400",
  [TicketPriority.LOW]: "bg-emerald-500",
};

function PriorityCell({ priority }: { priority: TicketPriority }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={cn("size-2.5 shrink-0 rounded-sm", PRIORITY_DOT[priority])}
        aria-hidden
      />
      <span className="text-gray-800 capitalize dark:text-gray-200">
        {priority}
      </span>
      <ChevronDown className="size-3.5 text-gray-400" aria-hidden />
    </div>
  );
}

// ── Dropdown placeholder cells ─────────────────────────────────────────────

function DropdownCell({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-gray-700 dark:text-gray-300">{label}</span>
      <ChevronDown className="size-3.5 text-gray-400" aria-hidden />
    </div>
  );
}

function EmptyDropdownCell() {
  return (
    <div className="flex items-center gap-1">
      <span className="text-gray-400">—</span>
      <ChevronDown className="size-3.5 text-gray-400" aria-hidden />
    </div>
  );
}

// ── TicketsTable ───────────────────────────────────────────────────────────

export function TicketsTable({ tickets }: { tickets: ITicket[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleAll = (checked: boolean) => {
    setSelected(
      checked ? new Set(tickets.map((t) => t.documentId)) : new Set(),
    );
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (tickets.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-gray-500 dark:text-gray-400">
        No tickets found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left">
        <thead>
          <tr>
            <TH className="w-8 px-3">
              <input
                type="checkbox"
                className="rounded border-gray-300"
                checked={selected.size === tickets.length}
                onChange={(e) => toggleAll(e.target.checked)}
                aria-label="Select all"
              />
            </TH>
            <TH className="w-10">Channel</TH>
            <TH className="min-w-55">Subject</TH>
            <TH className="min-w-30">Contact</TH>
            <TH className="min-w-27.5">Priority</TH>
            <TH className="min-w-25">Status</TH>
            <TH className="min-w-25">Department</TH>
            <TH className="min-w-32.5">Assign To</TH>
            <TH className="min-w-20">Due By</TH>
            <TH className="min-w-22.5">Created</TH>
            <TH className="min-w-30">SLA</TH>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white dark:divide-gray-800 dark:bg-gray-950">
          {tickets.map((ticket, idx) => {
            const isChecked = selected.has(ticket.documentId);
            const num = tickets.length - idx;
            return (
              <tr
                key={ticket.documentId}
                className={cn(
                  "transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-900/40",
                  isChecked && "bg-primary/5",
                )}
              >
                <TD className="w-8">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300"
                    checked={isChecked}
                    onChange={() => toggleOne(ticket.documentId)}
                    aria-label={`Select ticket ${num}`}
                  />
                </TD>
                <TD className="w-10">
                  <ChannelIcon channel={ticket.channel} />
                </TD>
                <TD>
                  <div className="flex items-start gap-2">
                    <span className="shrink-0 pt-0.5 font-mono text-xs text-gray-400">
                      #{num}
                    </span>
                    <Link
                      to={`/tickets/${ticket.documentId}`}
                      className="text-primary text-left text-sm font-medium hover:underline"
                    >
                      {ticket.Subject}
                    </Link>
                  </div>
                </TD>
                <TD>
                  {ticket.contact ? (
                    <button
                      type="button"
                      className="text-primary text-sm hover:underline"
                    >
                      {ticket.contact.first_name} {ticket.contact.last_name}
                    </button>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </TD>
                <TD>
                  <PriorityCell priority={ticket.priority} />
                </TD>
                <TD>
                  <DropdownCell
                    label={
                      ticket.state.charAt(0).toUpperCase() +
                      ticket.state.slice(1).replace(/_/g, " ")
                    }
                  />
                </TD>
                <TD>
                  {ticket.department ? (
                    <button
                      type="button"
                      className="text-primary text-sm hover:underline"
                    >
                      {ticket.department.name}
                    </button>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </TD>
                <TD>
                  {ticket.ownedBy ? (
                    <DropdownCell
                      label={`${ticket.ownedBy.username ?? ""} ${ticket.ownedBy.lastName ?? ""}`.trim()}
                    />
                  ) : (
                    <EmptyDropdownCell />
                  )}
                </TD>
                <TD>
                  <span className="text-xs text-gray-500">
                    {ticket.slaResolutionDueAt
                      ? dayjs(ticket.slaResolutionDueAt).fromNow()
                      : "No SLA"}
                  </span>
                </TD>
                <TD>
                  <span className="text-xs text-gray-500">
                    {dayjs(ticket.createdAt).fromNow()}
                  </span>
                </TD>
                <TD>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-gray-500">
                      {ticket.slaPolicy
                        ? ticket.slaPolicy.name
                        : "No SLA Policy"}
                    </span>
                    <ChevronDown className="size-3.5 text-gray-400" />
                  </div>
                </TD>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
