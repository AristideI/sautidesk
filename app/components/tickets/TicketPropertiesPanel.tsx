import {
  CheckCircle2,
  Clock,
  Hash,
  Pencil,
  RefreshCw,
  Tag,
  XCircle,
} from "lucide-react";
import React, { useState } from "react";

import { Button } from "~/components/ui/button";
import {
  TicketChannel,
  TicketPriority,
  TicketState,
  TicketType,
} from "~/types/ticket";

import CustomSelect, { type SelectOption } from "./customSelect";

import type { ITicket } from "~/types/ticket";

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDateOpt(dateStr: string | Date | null | undefined) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// ── Constants ─────────────────────────────────────────────────────────────────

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

// ── Local sub-components ──────────────────────────────────────────────────────

function SelectField({
  label,
  value,
  options,
  placeholder,
  required,
  onChange,
}: {
  label: string;
  value: string;
  options: SelectOption<string>[];
  placeholder?: string;
  required?: boolean;
  onChange?: (value: string) => void;
}) {
  const id = React.useId();
  const [internalValue, setInternalValue] = useState(value);
  const current = onChange ? value : internalValue;

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-xs font-medium text-gray-600 dark:text-gray-400"
      >
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      <CustomSelect
        id={id}
        value={current}
        onChange={(v) => {
          if (!onChange) setInternalValue(v);
          onChange?.(v);
        }}
        options={options}
        placeholder={placeholder}
      />
    </div>
  );
}

function InfoRow({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-1.5 text-xs">
      {icon && <span className="mt-0.5 shrink-0 text-gray-400">{icon}</span>}
      <span className="shrink-0 font-medium text-gray-500 dark:text-gray-400">
        {label}:
      </span>
      <span className="text-gray-700 dark:text-gray-300">{children}</span>
    </div>
  );
}

// ── Props ─────────────────────────────────────────────────────────────────────

type TicketPropertiesPanelProps = {
  ticket: ITicket;
  slaLabel: string;
  options: {
    sla: SelectOption<string>[];
    department: SelectOption<string>[];
    assignTo: SelectOption<string>[];
  };
  values: {
    slaId: string;
    state: string;
    priority: string;
    type: string;
    channel: string;
    deptId: string;
    assignToId: string;
  };
  onChange: {
    slaId: (v: string) => void;
    state: (v: string) => void;
    priority: (v: string) => void;
    type: (v: string) => void;
    channel: (v: string) => void;
    deptId: (v: string) => void;
    assignToId: (v: string) => void;
  };
  onUpdate: () => void;
  updating: boolean;
  updateError: string | null;
  style?: React.CSSProperties;
};

// ── Component ─────────────────────────────────────────────────────────────────

export function TicketPropertiesPanel({
  ticket,
  slaLabel,
  options,
  values,
  onChange,
  onUpdate,
  updating,
  updateError,
  style,
}: TicketPropertiesPanelProps) {
  return (
    <div
      style={style}
      className="flex shrink-0 flex-col bg-white dark:bg-gray-950"
    >
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2.5 dark:border-gray-800">
        <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
          Ticket Properties
        </span>
        <button type="button" className="text-gray-400 hover:text-gray-600">
          <Pencil className="size-3.5" />
        </button>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto px-4 py-4">
        <SelectField
          label="SLA"
          value={values.slaId}
          options={options.sla}
          placeholder={slaLabel}
          required
          onChange={onChange.slaId}
        />
        <SelectField
          label="Status"
          value={values.state}
          options={STATE_OPTIONS}
          required
          onChange={onChange.state}
        />
        <SelectField
          label="Priority"
          value={values.priority}
          options={PRIORITY_SELECT_OPTIONS}
          required
          onChange={onChange.priority}
        />
        <SelectField
          label="Department"
          value={values.deptId}
          options={options.department}
          onChange={onChange.deptId}
        />
        <SelectField
          label="Organisation"
          value={ticket.organisation?.name ?? "--"}
          options={[
            {
              value: ticket.organisation?.name ?? "--",
              label: ticket.organisation?.name ?? "--",
            },
          ]}
        />
        <SelectField
          label="Assign To"
          value={values.assignToId}
          options={options.assignTo}
          onChange={onChange.assignToId}
        />
        <SelectField
          label="Type"
          value={values.type}
          options={TYPE_OPTIONS}
          required
          onChange={onChange.type}
        />
        <SelectField
          label="Channel"
          value={values.channel}
          options={CHANNEL_OPTIONS}
          required
          onChange={onChange.channel}
        />

        {/* Tags */}
        {ticket.tags && (
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
              <Tag className="size-3" /> Tags
            </span>
            <div className="flex flex-wrap gap-1">
              {ticket.tags
                .split(",")
                .map((t) => t.trim().replace(/^"|"$/g, ""))
                .filter(Boolean)
                .map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  >
                    {tag}
                  </span>
                ))}
            </div>
          </div>
        )}

        {/* CC */}
        {ticket.cc && (
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
              CC
            </span>
            <span className="text-xs break-all text-gray-700 dark:text-gray-300">
              {ticket.cc}
            </span>
          </div>
        )}

        {/* SLA dates */}
        <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
          <span className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
            SLA Dates
          </span>
          <InfoRow
            icon={<Clock className="size-3" />}
            label="First Response Due"
          >
            {formatDateOpt(ticket.slaFirstResponseDueAt)}
          </InfoRow>
          <InfoRow icon={<Clock className="size-3" />} label="Resolution Due">
            {formatDateOpt(ticket.slaResolutionDueAt)}
          </InfoRow>
          <InfoRow
            icon={<CheckCircle2 className="size-3 text-green-500" />}
            label="First Response Met"
          >
            {formatDateOpt(ticket.slaFirstResponseMetAt)}
          </InfoRow>
          <InfoRow
            icon={<CheckCircle2 className="size-3 text-green-500" />}
            label="SLA Resolved At"
          >
            {formatDateOpt(ticket.slaResolvedAt)}
          </InfoRow>
        </div>

        {/* Resolution / Close */}
        <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
          <span className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
            Resolution
          </span>
          <InfoRow
            icon={<CheckCircle2 className="size-3 text-blue-500" />}
            label="Resolved At"
          >
            {formatDateOpt(ticket.resolvedAt)}
          </InfoRow>
          <InfoRow
            icon={<XCircle className="size-3 text-gray-400" />}
            label="Closed At"
          >
            {formatDateOpt(ticket.closedAt)}
          </InfoRow>
          <InfoRow
            icon={<RefreshCw className="size-3" />}
            label="Reopened Count"
          >
            {ticket.reopenedCount ?? 0}
          </InfoRow>
          <InfoRow icon={<Hash className="size-3" />} label="Resolved By">
            {ticket.resolvedBy?.username ?? "—"}
          </InfoRow>
          <InfoRow icon={<Hash className="size-3" />} label="Closed By">
            {ticket.closedBy?.username ?? "—"}
          </InfoRow>
        </div>
      </div>

      <div className="mt-auto border-t border-gray-200 p-4 dark:border-gray-800">
        {updateError && (
          <p className="mb-2 text-xs text-red-600 dark:text-red-400">
            {updateError}
          </p>
        )}
        <Button
          variant="outline"
          size="sm"
          fullWidth
          disabled={updating}
          onClick={onUpdate}
        >
          {updating ? "Saving…" : "Update Ticket"}
        </Button>
      </div>
    </div>
  );
}
