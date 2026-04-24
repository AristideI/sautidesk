import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import {
  AlertCircle,
  ArrowDownUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Code,
  Globe,
  Info,
  LayoutGrid,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Search,
  Settings2,
} from "lucide-react";
import { useState } from "react";

import { Button } from "~/components/ui/button";
import { useTickets } from "~/contexts/ticketContext";
import { cn } from "~/helper/cn";
import { TicketChannel, TicketPriority, TicketState } from "~/types/ticket";

import type { ITicket } from "~/types/ticket";

dayjs.extend(relativeTime);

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
  { key: "unassigned", label: "Unassigned and My Open" },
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
                    "flex w-full items-center justify-between px-3 py-1.5 text-sm transition-colors",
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

// ── Priority badge ─────────────────────────────────────────────────────────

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

// ── Dropdown placeholder cell ──────────────────────────────────────────────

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

// ── Toolbar ────────────────────────────────────────────────────────────────

function Toolbar({ total }: { total: number }) {
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-gray-200 bg-gray-100 px-6 py-2.5 dark:border-gray-800 dark:bg-gray-900">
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
          className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          aria-label="Grid view"
        >
          <LayoutGrid className="size-3.5 text-gray-500" />
        </button>
      </div>
    </div>
  );
}

// ── Tickets table ──────────────────────────────────────────────────────────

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

function TicketsTable({ tickets }: { tickets: ITicket[] }) {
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
                    <button
                      type="button"
                      className="text-primary text-left text-sm font-medium hover:underline"
                    >
                      {ticket.Subject}
                    </button>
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

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <Toolbar total={tickets.length} />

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
      </div>
    </div>
  );
}
