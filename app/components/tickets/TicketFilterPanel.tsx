import { SlidersHorizontal, X } from "lucide-react";
import { useId } from "react";

import { cn } from "~/helper/cn";

// ── Types ────────────────────────────────────────────────────────────────────

export type TicketFilters = {
  updatedBy: string;
  closedBy: string;
  notifiedAgents: string;
  channel: string;
  company: string;
  contacts: string;
  type: string;
  assignedTo: string;
  priority: string;
  status: string;
};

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

export function activeFilterCount(f: TicketFilters): number {
  return Object.values(f).filter(Boolean).length;
}

// ── Props ────────────────────────────────────────────────────────────────────

type TicketFilterPanelProps = {
  filters: TicketFilters;
  onChange: (f: TicketFilters) => void;
  onClose: () => void;
  onApply: () => void;
};

// ── Field row ────────────────────────────────────────────────────────────────

const inputCls =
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
        className={inputCls}
      />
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
    onChange({ ...filters, [key]: value });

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
          id={`${id}-channel`}
          label="Channel"
          value={filters.channel}
          onChange={set("channel")}
        />
        <Field
          id={`${id}-company`}
          label="Company"
          value={filters.company}
          onChange={set("company")}
        />
        <Field
          id={`${id}-contacts`}
          label="Contacts"
          value={filters.contacts}
          onChange={set("contacts")}
        />
        <Field
          id={`${id}-type`}
          label="Type"
          value={filters.type}
          onChange={set("type")}
        />
        <Field
          id={`${id}-assigned`}
          label="Assigned To"
          value={filters.assignedTo}
          onChange={set("assignedTo")}
        />
        <Field
          id={`${id}-priority`}
          label="Priority"
          value={filters.priority}
          onChange={set("priority")}
        />
        <Field
          id={`${id}-status`}
          label="Status"
          value={filters.status}
          onChange={set("status")}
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
