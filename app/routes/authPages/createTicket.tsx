import {
  Bold,
  Check,
  ChevronDown,
  FileText,
  Image,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  MoreHorizontal,
  Paperclip,
  Redo2,
  Smile,
  Table,
  Underline,
  Undo2,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { contactService } from "~/api/services/contact.service";
import { departmentService } from "~/api/services/department.service";
import { ticketService } from "~/api/services/ticket.service";
import { usersService } from "~/api/services/users.service";
import { Button } from "~/components/ui/button";
import { useOrganisation } from "~/contexts/organisationContext";
import { cn } from "~/helper/cn";
import { RoleType } from "~/types/enums";
import {
  TicketChannel,
  TicketPriority,
  TicketState,
  TicketType,
} from "~/types/ticket";

import type { Contact } from "~/types/contact";
import type { Department } from "~/types/models/department";

// ── Shared styles ─────────────────────────────────────────────────────────────

const labelCls =
  "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

const inputCls =
  "w-full rounded border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500";

const triggerCls =
  "flex w-full items-center justify-between rounded border border-gray-200 bg-white px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary/30 focus:outline-none dark:border-gray-700 dark:bg-gray-900 disabled:cursor-not-allowed disabled:opacity-60";

const PRIORITY_DOT: Record<TicketPriority, string> = {
  [TicketPriority.URGENT]: "bg-red-500",
  [TicketPriority.HIGH]: "bg-orange-500",
  [TicketPriority.MEDIUM]: "bg-amber-400",
  [TicketPriority.LOW]: "bg-emerald-500",
};

// ── Custom select ─────────────────────────────────────────────────────────────

type SelectOption<T extends string> = {
  value: T;
  label: string;
  dot?: string;
};

function CustomSelect<T extends string>({
  id,
  value,
  onChange,
  options,
  placeholder = "—",
  disabled,
}: {
  id: string;
  value: T | "";
  onChange: (v: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value) ?? null;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={triggerCls}
      >
        {selected ? (
          <span className="flex items-center gap-2">
            {selected.dot && (
              <span
                className={cn("inline-block size-2.5 rounded-sm", selected.dot)}
                aria-hidden
              />
            )}
            <span className="text-gray-900 dark:text-gray-100">
              {selected.label}
            </span>
          </span>
        ) : (
          <span className="text-gray-400">{placeholder}</span>
        )}
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-gray-400 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute top-full left-0 z-20 mt-1 max-h-52 w-full overflow-y-auto rounded border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-left text-sm",
                    isSelected
                      ? "text-primary bg-primary/5 font-medium"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                  )}
                >
                  {opt.dot && (
                    <span
                      className={cn(
                        "inline-block size-2.5 shrink-0 rounded-sm",
                        opt.dot,
                      )}
                      aria-hidden
                    />
                  )}
                  {opt.label}
                  {isSelected && (
                    <Check className="text-primary ml-auto size-3.5" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ── Contact combobox ──────────────────────────────────────────────────────────

type ContactValue = { id: number; label: string } | null;

function ContactSearch({
  id,
  contacts,
  value,
  onChange,
  disabled,
}: {
  id: string;
  contacts: Contact[];
  value: ContactValue;
  onChange: (v: ContactValue) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState(value?.label ?? "");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const filtered = contacts
    .filter((c) => {
      const q = query.toLowerCase();
      return (
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    })
    .slice(0, 20);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <input
        id={id}
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(null);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Type to Search"
        disabled={disabled}
        className={inputCls}
      />
      {open && filtered.length > 0 && (
        <ul className="absolute top-full left-0 z-20 mt-1 max-h-48 w-full overflow-y-auto rounded border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
          {filtered.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  const label = `${c.firstName} ${c.lastName}`;
                  onChange({ id: c.id, label });
                  setQuery(label);
                  setOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {c.firstName} {c.lastName}
                </span>
                <span className="ml-2 text-xs text-gray-500">{c.email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Cc tag input ──────────────────────────────────────────────────────────────

type OrgMember = { id: number; displayName: string; email: string };
type CcItem = { id: number; label: string; email: string };

function CcTagInput({
  id,
  members,
  value,
  onChange,
  disabled,
}: {
  id: string;
  members: OrgMember[];
  value: CcItem[];
  onChange: (v: CcItem[]) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = members
    .filter((m) => {
      if (value.some((v) => v.id === m.id)) return false;
      const q = query.toLowerCase();
      if (!q) return true;
      return (
        m.email.toLowerCase().includes(q) ||
        m.displayName.toLowerCase().includes(q)
      );
    })
    .slice(0, 10);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const addItem = (m: OrgMember) => {
    onChange([...value, { id: m.id, label: m.displayName, email: m.email }]);
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  };

  const initials = (name: string) =>
    name
      .split(" ")
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join("")
      .toUpperCase();

  return (
    <div ref={ref} className="relative">
      <div
        className={cn(
          "flex min-h-9.5 flex-wrap items-center gap-1.5 rounded border border-gray-200 bg-white px-2.5 py-1.5 dark:border-gray-700 dark:bg-gray-900",
          open && "border-primary ring-primary/30 ring-1",
        )}
      >
        {value.map((item) => (
          <span
            key={item.id}
            className="bg-primary/10 text-primary inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
          >
            {item.label}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onChange(value.filter((v) => v.id !== item.id))}
              disabled={disabled}
              className="text-primary/60 hover:text-primary"
              aria-label={`Remove ${item.label}`}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={value.length === 0 ? "Type name or email…" : ""}
          disabled={disabled}
          className="min-w-32 flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none dark:text-gray-100 dark:placeholder:text-gray-500"
        />
      </div>

      {open && filtered.length > 0 && (
        <ul className="absolute top-full left-0 z-20 mt-1 max-h-48 w-full overflow-y-auto rounded border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
          {filtered.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => addItem(m)}
                className="flex w-full items-center gap-3 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <span className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                  {initials(m.displayName)}
                </span>
                <span className="flex flex-col text-left">
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {m.displayName}
                  </span>
                  <span className="text-xs text-gray-500">{m.email}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Description editor ────────────────────────────────────────────────────────

const toolbarBtnCls =
  "flex h-6 w-6 items-center justify-center rounded text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700";

function DescriptionEditor({
  id,
  value,
  onChange,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 px-2 py-1.5 dark:border-gray-700">
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Bold className="size-3.5" />
        </button>
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Italic className="size-3.5" />
        </button>
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Underline className="size-3.5" />
        </button>
        <button
          type="button"
          tabIndex={-1}
          className={cn(toolbarBtnCls, "w-auto px-1 text-xs font-bold")}
        >
          A↑
        </button>

        <div className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" />

        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <List className="size-3.5" />
        </button>
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <ListOrdered className="size-3.5" />
        </button>
        <button
          type="button"
          tabIndex={-1}
          className={cn(toolbarBtnCls, "w-auto px-1 text-xs font-medium")}
        >
          ¶
        </button>

        <div className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" />

        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Link2 className="size-3.5" />
        </button>
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Image className="size-3.5" />
        </button>
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Table className="size-3.5" />
        </button>
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Smile className="size-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" />

        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Undo2 className="size-3.5" />
        </button>
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Redo2 className="size-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" />

        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <Maximize2 className="size-3.5" />
        </button>
        <button type="button" tabIndex={-1} className={toolbarBtnCls}>
          <MoreHorizontal className="size-3.5" />
        </button>
      </div>

      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Enter Description Here"
        rows={6}
        className="w-full resize-none bg-transparent px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none dark:text-gray-100 dark:placeholder:text-gray-500"
      />
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CreateTicket() {
  const formId = useId();
  const navigate = useNavigate();
  const { organisation } = useOrganisation();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [orgMembers, setOrgMembers] = useState<OrgMember[]>([]);

  const [contact, setContact] = useState<ContactValue>(null);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [ticketState, setTicketState] = useState<TicketState>(TicketState.OPEN);
  const [priority, setPriority] = useState<TicketPriority>(TicketPriority.LOW);
  const [departmentId, setDepartmentId] = useState("");
  const [channel, setChannel] = useState<TicketChannel>(TicketChannel.EMAIL);
  const [type, setType] = useState("");
  const [tags, setTags] = useState("");

  const [showCc, setShowCc] = useState(false);
  const [ccItems, setCcItems] = useState<CcItem[]>([]);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!organisation?.documentId) return;
    Promise.all([
      contactService.getContactsByOrganisation(organisation.documentId),
      departmentService.getDepartmentsByOrganisation(organisation.documentId),
      Promise.all([
        usersService.getUsersByRoleType(RoleType.AGENT),
        usersService.getUsersByRoleType(RoleType.DEPARTMENT_MANAGER),
        usersService.getUsersByRoleType(RoleType.ADMIN),
      ]),
    ]).then(([c, d, [agents, managers, admins]]) => {
      setContacts(c);
      setDepartments(d);
      const all = [...agents, ...managers, ...admins].filter(
        (u) => u.organisation?.id === organisation.id,
      );
      const unique = Array.from(new Map(all.map((u) => [u.id, u])).values());
      setOrgMembers(
        unique.map((u) => ({
          id: u.id,
          displayName:
            u.firstName && u.lastName
              ? `${u.firstName} ${u.lastName}`
              : u.username,
          email: u.email,
        })),
      );
    });
  }, [organisation?.documentId, organisation?.id]);

  const handleSubmit = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    setFormError(null);

    if (!contact) return setFormError("Please select a contact.");
    if (!subject.trim()) return setFormError("Subject is required.");
    if (!description.trim()) return setFormError("Description is required.");
    if (!organisation) return setFormError("Organisation not available.");

    setSaving(true);
    try {
      await ticketService.createTicket({
        subject: subject.trim(),
        description: description.trim(),
        priority,
        channel,
        type: (type as TicketType) || TicketType.OTHER,
        state: ticketState,
        contact: contact.id,
        department: departmentId ? Number(departmentId) : 0,
        organisation: organisation.id,
      });
      void navigate("/tickets");
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create ticket.",
      );
    } finally {
      setSaving(false);
    }
  };

  const statusOptions: SelectOption<TicketState>[] = Object.values(
    TicketState,
  ).map((s) => ({
    value: s,
    label: s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " "),
  }));

  const priorityOptions: SelectOption<TicketPriority>[] = Object.values(
    TicketPriority,
  ).map((p) => ({
    value: p,
    label: p.charAt(0).toUpperCase() + p.slice(1),
    dot: PRIORITY_DOT[p],
  }));

  const typeOptions: SelectOption<TicketType>[] = Object.values(TicketType).map(
    (t) => ({
      value: t,
      label: t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(),
    }),
  );

  const departmentOptions: SelectOption<string>[] = departments.map((d) => ({
    value: String(d.id),
    label: d.name,
  }));

  const channelOptions: SelectOption<TicketChannel>[] = [
    { value: TicketChannel.EMAIL, label: "Email" },
    { value: TicketChannel.SMS, label: "SMS" },
    { value: TicketChannel.VOICE, label: "Voice" },
    { value: TicketChannel.CHAT, label: "Chat" },
    { value: TicketChannel.WEB, label: "Web" },
    { value: TicketChannel.API, label: "API" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto bg-gray-50 dark:bg-gray-950">
      {/* Page header */}
      <div className="shrink-0 border-b border-gray-200 bg-white px-6 py-3 dark:border-gray-800 dark:bg-gray-950">
        <h1 className="text-base font-semibold text-gray-900 dark:text-gray-100">
          New Ticket
        </h1>
      </div>

      {/* Centered form */}
      <div className="flex flex-1 justify-center px-6 py-8">
        <div className="w-full max-w-4xl">
          <form onSubmit={(e) => void handleSubmit(e)}>
            <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-950">
              {/* Card header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-6 py-3.5 dark:border-gray-800">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Create Ticket
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="outline" size="sm">
                    Add Contact
                  </Button>
                  <Button
                    type="button"
                    variant={showCc ? "primary" : "outline"}
                    size="sm"
                    onClick={() => setShowCc((v) => !v)}
                  >
                    Add Cc
                  </Button>
                  <Button type="button" variant="outline" size="sm">
                    Show SLA
                  </Button>
                  <Button type="button" variant="outline" size="sm">
                    Associate Asset
                  </Button>
                </div>
              </div>

              {/* Form fields */}
              <div className="space-y-5 px-6 py-5">
                {formError && (
                  <p
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                  >
                    {formError}
                  </p>
                )}

                {/* Contact */}
                <div>
                  <label htmlFor={`${formId}-contact`} className={labelCls}>
                    Contact <span className="text-red-500">*</span>
                  </label>
                  <ContactSearch
                    id={`${formId}-contact`}
                    contacts={contacts}
                    value={contact}
                    onChange={setContact}
                    disabled={saving}
                  />
                </div>

                {/* Cc */}
                {showCc && (
                  <div>
                    <label htmlFor={`${formId}-cc`} className={labelCls}>
                      Cc
                    </label>
                    <CcTagInput
                      id={`${formId}-cc`}
                      members={orgMembers}
                      value={ccItems}
                      onChange={setCcItems}
                      disabled={saving}
                    />
                  </div>
                )}

                {/* Subject */}
                <div>
                  <label htmlFor={`${formId}-subject`} className={labelCls}>
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    id={`${formId}-subject`}
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={saving}
                    className={inputCls}
                  />
                </div>

                {/* Description */}
                <div>
                  <label htmlFor={`${formId}-description`} className={labelCls}>
                    Description <span className="text-red-500">*</span>
                  </label>
                  <DescriptionEditor
                    id={`${formId}-description`}
                    value={description}
                    onChange={setDescription}
                    disabled={saving}
                  />
                </div>

                {/* Attachment actions */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="text-primary hover:text-primary/70 transition-colors"
                    aria-label="Attach file"
                  >
                    <Paperclip className="size-4" />
                  </button>
                  <button
                    type="button"
                    className="text-primary hover:text-primary/70 transition-colors"
                    aria-label="Attach document"
                  >
                    <FileText className="size-4" />
                  </button>
                </div>

                {/* Status */}
                <div>
                  <label htmlFor={`${formId}-status`} className={labelCls}>
                    Status <span className="text-red-500">*</span>
                  </label>
                  <CustomSelect
                    id={`${formId}-status`}
                    value={ticketState}
                    onChange={setTicketState}
                    options={statusOptions}
                    disabled={saving}
                  />
                </div>

                {/* Priority */}
                <div>
                  <label htmlFor={`${formId}-priority`} className={labelCls}>
                    Priority <span className="text-red-500">*</span>
                  </label>
                  <CustomSelect
                    id={`${formId}-priority`}
                    value={priority}
                    onChange={setPriority}
                    options={priorityOptions}
                    disabled={saving}
                  />
                </div>

                {/* Group (Department) */}
                <div>
                  <label htmlFor={`${formId}-department`} className={labelCls}>
                    Group
                  </label>
                  <CustomSelect
                    id={`${formId}-department`}
                    value={departmentId}
                    onChange={setDepartmentId}
                    options={departmentOptions}
                    placeholder="—"
                    disabled={saving}
                  />
                </div>

                {/* Assign To */}
                <div>
                  <label htmlFor={`${formId}-assign`} className={labelCls}>
                    Assign To
                  </label>
                  <CustomSelect
                    id={`${formId}-assign`}
                    value=""
                    onChange={() => {}}
                    options={[]}
                    placeholder="—"
                    disabled={saving}
                  />
                </div>

                {/* Channel */}
                <div>
                  <label htmlFor={`${formId}-channel`} className={labelCls}>
                    Channel
                  </label>
                  <CustomSelect
                    id={`${formId}-channel`}
                    value={channel}
                    onChange={setChannel}
                    options={channelOptions}
                    disabled={saving}
                  />
                </div>

                {/* Type */}
                <div>
                  <label htmlFor={`${formId}-type`} className={labelCls}>
                    Type
                  </label>
                  <CustomSelect
                    id={`${formId}-type`}
                    value={type}
                    onChange={setType}
                    options={typeOptions}
                    placeholder="—"
                    disabled={saving}
                  />
                </div>

                {/* Tags */}
                <div>
                  <label htmlFor={`${formId}-tags`} className={labelCls}>
                    Tags
                  </label>
                  <input
                    id={`${formId}-tags`}
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    disabled={saving}
                    placeholder="e.g. billing, urgent, refund"
                    className={inputCls}
                  />
                  <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                    Tags should be separated by &ldquo;,&rdquo;
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void navigate("/tickets")}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={saving || !contact || !subject || !description}
                >
                  {saving ? "Creating…" : "Create"}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
