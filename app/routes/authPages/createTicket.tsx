import {
  Bold,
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
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router";

import { contactService } from "~/api/services/contact.service";
import { departmentService } from "~/api/services/department.service";
import { ticketService } from "~/api/services/ticket.service";
import { usersService } from "~/api/services/users.service";
import { AddContactPanel } from "~/components/contacts/AddContactPanel";
import {
  ContactSearch,
  type ContactValue,
} from "~/components/tickets/contactSearch";
import CustomSelect from "~/components/tickets/customSelect";
import { Button } from "~/components/ui/button";
import {
  channelOptions,
  inputCls,
  labelCls,
  priorityOptions,
  statusOptions,
  typeOptions,
} from "~/constants/ticketConstants";
import { useOrganisation } from "~/contexts/organisationContext";
import { cn } from "~/helper/cn";
import { useSla } from "~/hooks/useSla";
import { RoleType } from "~/types/enums";
import {
  TicketChannel,
  TicketPriority,
  TicketState,
  TicketType,
} from "~/types/ticket";

import type { SelectOption } from "~/components/tickets/customSelect";
import type { Contact } from "~/types/contact";
import type { Department } from "~/types/models/department";

type OrgMember = { id: number; displayName: string; email: string };
type CcItem = { id: number; label: string; email: string };

type CreateTicketFormValues = {
  contact: ContactValue;
  subject: string;
  description: string;
  ticketState: TicketState;
  priority: TicketPriority;
  departmentId: string;
  assignedToId: string;
  channel: TicketChannel;
  type: string;
  tags: string;
  slaDocumentId: string;
};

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
  const [showCc, setShowCc] = useState(false);
  const [ccItems, setCcItems] = useState<CcItem[]>([]);
  const [showSla, setShowSla] = useState(false);
  const [showAddContact, setShowAddContact] = useState(false);

  const { slas } = useSla(organisation?.documentId ?? null);

  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { isSubmitting, errors },
  } = useForm<CreateTicketFormValues>({
    defaultValues: {
      contact: null,
      subject: "",
      description: "",
      ticketState: TicketState.OPEN,
      priority: TicketPriority.LOW,
      departmentId: "",
      assignedToId: "",
      channel: TicketChannel.EMAIL,
      type: "",
      tags: "",
      slaDocumentId: "",
    },
  });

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
        (u) =>
          u.organisation?.id == organisation.id ||
          u.organisation?.documentId === organisation.documentId,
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

  const onSubmit: SubmitHandler<CreateTicketFormValues> = async (data) => {
    if (!organisation) {
      setError("root", { message: "Organisation not available." });
      return;
    }
    try {
      const selectedDepartment = departments.find(
        (d) => String(d.id) === data.departmentId,
      );

      await ticketService.createTicket({
        Subject: data.subject.trim(),
        description: data.description.trim(),
        priority: data.priority,
        channel: data.channel,
        type: (data.type as TicketType) || TicketType.OTHER,
        state: data.ticketState,
        contact: data.contact!.documentId,
        ...(selectedDepartment?.documentId
          ? { department: selectedDepartment.documentId }
          : {}),
        organisation: organisation.documentId,
        ...(data.slaDocumentId ? { slaPolicy: data.slaDocumentId } : {}),
        ...(data.tags.trim() ? { tags: data.tags.trim() } : {}),
        ...(data.assignedToId ? { ownedBy: Number(data.assignedToId) } : {}),
        ...(ccItems.length > 0
          ? { cc: ccItems.map((item) => item.email).join(",") }
          : {}),
      });
      void navigate("/tickets");
    } catch (err) {
      setError("root", {
        message:
          err instanceof Error ? err.message : "Failed to create ticket.",
      });
    }
  };

  const departmentOptions: SelectOption<string>[] = departments.map((d) => ({
    value: String(d.id),
    label: d.name,
  }));

  const slaOptions: SelectOption<string>[] = slas.map((s) => ({
    value: s.documentId,
    label: s.name,
  }));

  const assignOptions: SelectOption<string>[] = orgMembers.map((m) => ({
    value: String(m.id),
    label: m.displayName,
  }));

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
          <form onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
            <div className="rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-950">
              {/* Card header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-6 py-3.5 dark:border-gray-800">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Create Ticket
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddContact(true)}
                  >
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
                  <Button
                    type="button"
                    variant={showSla ? "primary" : "outline"}
                    size="sm"
                    onClick={() => setShowSla((v) => !v)}
                  >
                    Show SLA
                  </Button>
                  <Button type="button" variant="outline" size="sm">
                    Associate Asset
                  </Button>
                </div>
              </div>

              {/* Form fields */}
              <div className="space-y-5 px-6 py-5">
                {errors.root?.message && (
                  <p
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                  >
                    {errors.root.message}
                  </p>
                )}

                {/* Contact */}
                <div>
                  <label htmlFor={`${formId}-contact`} className={labelCls}>
                    Contact <span className="text-red-500">*</span>
                  </label>
                  <Controller
                    name="contact"
                    control={control}
                    rules={{ required: "Please select a contact." }}
                    render={({ field }) => (
                      <ContactSearch
                        id={`${formId}-contact`}
                        contacts={contacts}
                        value={field.value}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                  {errors.contact && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.contact.message}
                    </p>
                  )}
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
                      disabled={isSubmitting}
                    />
                  </div>
                )}

                {/* SLA */}
                {showSla && (
                  <div>
                    <label htmlFor={`${formId}-sla`} className={labelCls}>
                      SLA
                    </label>
                    <Controller
                      name="slaDocumentId"
                      control={control}
                      render={({ field }) => (
                        <CustomSelect
                          id={`${formId}-sla`}
                          value={field.value}
                          onChange={field.onChange}
                          options={slaOptions}
                          placeholder="— Select SLA —"
                          disabled={isSubmitting}
                        />
                      )}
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
                    disabled={isSubmitting}
                    className={inputCls}
                    {...register("subject", {
                      required: "Subject is required.",
                      validate: (v) => !!v.trim() || "Subject is required.",
                    })}
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label htmlFor={`${formId}-description`} className={labelCls}>
                    Description <span className="text-red-500">*</span>
                  </label>
                  <Controller
                    name="description"
                    control={control}
                    rules={{
                      required: "Description is required.",
                      validate: (v) => !!v.trim() || "Description is required.",
                    }}
                    render={({ field }) => (
                      <DescriptionEditor
                        id={`${formId}-description`}
                        value={field.value}
                        onChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.description.message}
                    </p>
                  )}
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
                  <Controller
                    name="ticketState"
                    control={control}
                    render={({ field }) => (
                      <CustomSelect
                        id={`${formId}-status`}
                        value={field.value}
                        onChange={field.onChange}
                        options={statusOptions}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </div>

                {/* Priority */}
                <div>
                  <label htmlFor={`${formId}-priority`} className={labelCls}>
                    Priority <span className="text-red-500">*</span>
                  </label>
                  <Controller
                    name="priority"
                    control={control}
                    render={({ field }) => (
                      <CustomSelect
                        id={`${formId}-priority`}
                        value={field.value}
                        onChange={field.onChange}
                        options={priorityOptions}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </div>

                {/* Group (Department) */}
                <div>
                  <label htmlFor={`${formId}-department`} className={labelCls}>
                    Group
                  </label>
                  <Controller
                    name="departmentId"
                    control={control}
                    render={({ field }) => (
                      <CustomSelect
                        id={`${formId}-department`}
                        value={field.value}
                        onChange={field.onChange}
                        options={departmentOptions}
                        placeholder="—"
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </div>

                {/* Assign To */}
                <div>
                  <label htmlFor={`${formId}-assign`} className={labelCls}>
                    Assign To
                  </label>
                  <Controller
                    name="assignedToId"
                    control={control}
                    render={({ field }) => (
                      <CustomSelect
                        id={`${formId}-assign`}
                        value={field.value}
                        onChange={field.onChange}
                        options={assignOptions}
                        placeholder="—"
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </div>

                {/* Channel */}
                <div>
                  <label htmlFor={`${formId}-channel`} className={labelCls}>
                    Channel
                  </label>
                  <Controller
                    name="channel"
                    control={control}
                    render={({ field }) => (
                      <CustomSelect
                        id={`${formId}-channel`}
                        value={field.value}
                        onChange={field.onChange}
                        options={channelOptions}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </div>

                {/* Type */}
                <div>
                  <label htmlFor={`${formId}-type`} className={labelCls}>
                    Type
                  </label>
                  <Controller
                    name="type"
                    control={control}
                    render={({ field }) => (
                      <CustomSelect
                        id={`${formId}-type`}
                        value={field.value}
                        onChange={field.onChange}
                        options={typeOptions}
                        placeholder="—"
                        disabled={isSubmitting}
                      />
                    )}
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
                    disabled={isSubmitting}
                    placeholder="e.g. billing, urgent, refund"
                    className={inputCls}
                    {...register("tags")}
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
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? "Creating…" : "Create"}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {showAddContact && (
        <AddContactPanel
          onClose={() => setShowAddContact(false)}
          onCreated={(contact) => {
            setContacts((prev) => [...prev, contact]);
            setValue(
              "contact",
              {
                id: contact.id,
                documentId: contact.documentId,
                label: `${contact.firstName} ${contact.lastName}`,
              },
              { shouldValidate: true },
            );
          }}
        />
      )}
    </div>
  );
}
