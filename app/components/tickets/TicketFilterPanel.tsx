import { SlidersHorizontal, X } from "lucide-react";
import { useId } from "react";

import { activeFilterCount } from "~/helper/activeFilterCount";
import { cn } from "~/helper/cn";

// ── Types ────────────────────────────────────────────────────────────────────

export type TicketCreatedFilter =
  | "15m"
  | "30m"
  | "1h"
  | "today"
  | "yesterday"
  | "7d"
  | "";

export type TicketDueByFilter = "overdue" | "today" | "24h" | "72h" | "5d" | "";

export type TicketFirstResponseFilter = "overdue" | "today" | "";

export type TicketPriority = "low" | "medium" | "high" | "urgent" | "";

export type TicketType =
  | "INCIDENT"
  | "QUESTION"
  | "REQUEST"
  | "PROBLEM"
  | "SUGGESTION"
  | "CHANGE"
  | "OTHER"
  | "";

export type TicketStatus =
  | "open"
  | "pending"
  | "on_hold"
  | "in_progress"
  | "resolved"
  | "closed"
  | "";

export type TicketChannel =
  | "email"
  | "sms"
  | "voice"
  | "chat"
  | "web"
  | "api"
  | "";

export type TicketFilters = {
  // Time-based
  createdAt: TicketCreatedFilter;
  dueBy: TicketDueByFilter;
  firstResponseTime: TicketFirstResponseFilter;

  // SLA
  slaTimer: string;

  // Enum filters
  priority: TicketPriority;
  type: TicketType;
  status: TicketStatus;
  channel: TicketChannel;

  // Entity references
  assignedTo: string;
  group: string;
  updatedBy: string;
  closedBy: string;
  notifiedAgents: string;
  contacts: string;
  company: string;

  // Text search
  tags: string;
  search: string;
};

// ── Props ────────────────────────────────────────────────────────────────────

type TicketFilterPanelProps = {
  filters: TicketFilters;
  onChange: (f: TicketFilters) => void;
  onClose: () => void;
  onApply: () => void;
};

// ── Field rows ───────────────────────────────────────────────────────────────

const sharedCls =
  "w-full rounded border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-700 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:placeholder:text-gray-500";

function Field({
  label,
  value,
  onChange,
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-xs font-medium text-gray-700 dark:text-gray-300"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type To Search"
        className={sharedCls}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  id,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  id: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-xs font-medium text-gray-700 dark:text-gray-300"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={sharedCls}
      >
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// ── Panel ────────────────────────────────────────────────────────────────────

export function TicketFilterPanel({
  filters,
  onChange,
  onClose,
  onApply,
}: TicketFilterPanelProps) {
  const id = useId();

  const set = (key: keyof TicketFilters) => (value: string) =>
    onChange({ ...filters, [key]: value } as TicketFilters);

  const count = activeFilterCount(filters);

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-3 py-2.5 dark:border-gray-800">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="text-primary size-3.5" aria-hidden />
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Filters
          </span>
          {count > 0 && (
            <span className="bg-primary/10 text-primary rounded-full px-1.5 py-0.5 text-[10px] font-semibold">
              {count}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          aria-label="Close filters"
        >
          <X className="size-3.5" />
        </button>
      </div>

      {/* Fields */}
      <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-3 py-3">
        {/* ── Time-based ── */}
        <SelectField
          id={`${id}-created`}
          label="Created"
          value={filters.createdAt}
          onChange={set("createdAt")}
          options={[
            { value: "15m", label: "Last 15 minutes" },
            { value: "30m", label: "Last 30 minutes" },
            { value: "1h", label: "Last 1 hour" },
            { value: "today", label: "Today" },
            { value: "yesterday", label: "Yesterday" },
            { value: "7d", label: "Last 7 days" },
          ]}
        />
        <SelectField
          id={`${id}-due`}
          label="Due By"
          value={filters.dueBy}
          onChange={set("dueBy")}
          options={[
            { value: "overdue", label: "Overdue" },
            { value: "today", label: "Today" },
            { value: "24h", label: "Next 24 hours" },
            { value: "72h", label: "Next 72 hours" },
            { value: "5d", label: "Next 5 days" },
          ]}
        />
        <SelectField
          id={`${id}-first-response`}
          label="First Response Time"
          value={filters.firstResponseTime}
          onChange={set("firstResponseTime")}
          options={[
            { value: "overdue", label: "Overdue" },
            { value: "today", label: "Due Today" },
          ]}
        />

        {/* ── Enum filters ── */}
        <SelectField
          id={`${id}-status`}
          label="Status"
          value={filters.status}
          onChange={set("status")}
          options={[
            { value: "open", label: "Open" },
            { value: "pending", label: "Pending" },
            { value: "on_hold", label: "On Hold" },
            { value: "in_progress", label: "In Progress" },
            { value: "resolved", label: "Resolved" },
            { value: "closed", label: "Closed" },
          ]}
        />
        <SelectField
          id={`${id}-priority`}
          label="Priority"
          value={filters.priority}
          onChange={set("priority")}
          options={[
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
            { value: "urgent", label: "Urgent" },
          ]}
        />
        <SelectField
          id={`${id}-type`}
          label="Type"
          value={filters.type}
          onChange={set("type")}
          options={[
            { value: "INCIDENT", label: "Incident" },
            { value: "QUESTION", label: "Question" },
            { value: "REQUEST", label: "Request" },
            { value: "PROBLEM", label: "Problem" },
            { value: "SUGGESTION", label: "Suggestion" },
            { value: "CHANGE", label: "Change" },
            { value: "OTHER", label: "Other" },
          ]}
        />
        <SelectField
          id={`${id}-channel`}
          label="Channel"
          value={filters.channel}
          onChange={set("channel")}
          options={[
            { value: "email", label: "Email" },
            { value: "sms", label: "SMS" },
            { value: "voice", label: "Voice" },
            { value: "chat", label: "Chat" },
            { value: "web", label: "Web" },
            { value: "api", label: "API" },
          ]}
        />

        {/* ── Entity references ── */}
        <Field
          id={`${id}-assigned`}
          label="Assigned To"
          value={filters.assignedTo}
          onChange={set("assignedTo")}
        />
        <Field
          id={`${id}-group`}
          label="Group (Department)"
          value={filters.group}
          onChange={set("group")}
        />
        <Field
          id={`${id}-updated`}
          label="Updated By"
          value={filters.updatedBy}
          onChange={set("updatedBy")}
        />
        <Field
          id={`${id}-closed`}
          label="Closed By"
          value={filters.closedBy}
          onChange={set("closedBy")}
        />
        <Field
          id={`${id}-notified`}
          label="Notified Agents (Notes)"
          value={filters.notifiedAgents}
          onChange={set("notifiedAgents")}
        />
        <Field
          id={`${id}-contacts`}
          label="Contacts"
          value={filters.contacts}
          onChange={set("contacts")}
        />
        <Field
          id={`${id}-company`}
          label="Company"
          value={filters.company}
          onChange={set("company")}
        />
        <Field
          id={`${id}-sla`}
          label="SLA Timer"
          value={filters.slaTimer}
          onChange={set("slaTimer")}
        />

        {/* ── Text search ── */}
        <Field
          id={`${id}-tags`}
          label="Tags"
          value={filters.tags}
          onChange={set("tags")}
        />
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-gray-200 dark:border-gray-800">
        <button
          type="button"
          onClick={onApply}
          className={cn(
            "w-full py-2.5 text-sm font-semibold transition-colors",
            count > 0
              ? "bg-primary hover:bg-primary/90 text-white"
              : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500",
          )}
        >
          Apply Filters
        </button>
      </div>
    </aside>
  );
}
