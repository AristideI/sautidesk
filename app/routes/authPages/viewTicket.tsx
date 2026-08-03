import {
  Calendar,
  ChevronDown,
  Loader2,
  Mail,
  MoreHorizontal,
  Pencil,
  PlusCircle,
  Reply,
} from "lucide-react";
import React, { useState } from "react";
import { useParams } from "react-router";

import { TicketPropertiesPanel } from "~/components/tickets/TicketPropertiesPanel";
import { Button } from "~/components/ui/button";
import {
  ActionBar,
  ConversationTabs,
  type TabKey,
} from "~/components/ui/ConversationTabs";
import ErrorState from "~/components/ui/ErrorState";
import { useTicket } from "~/hooks/useTicket";

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function LoadingState() {
  return (
    <div className="flex flex-1 items-center justify-center gap-2 text-sm text-gray-500">
      <Loader2 className="size-5 animate-spin" />
      Loading ticket…
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ViewTicket() {
  const { docId } = useParams<{ docId: string }>();
  const {
    ticket,
    loading,
    error,
    refetch,
    effectiveSlaId,
    effectiveState,
    effectivePriority,
    effectiveType,
    effectiveChannel,
    effectiveDeptId,
    effectiveAssignToId,
    setDraftSlaId,
    setDraftState,
    setDraftPriority,
    setDraftType,
    setDraftChannel,
    setSelectedDeptId,
    setSelectedAssignToId,
    slaOptions,
    deptOptions,
    assignToOptions,
    handleUpdate,
    updating,
    updateError,
  } = useTicket(docId ?? null);
  const [activeTab, setActiveTab] = useState<TabKey>("conversations");
  const [ticketPropWidth, setTicketPropWidth] = useState(288);
  const [contactWidth, setContactWidth] = useState(256);

  function makeResizeHandler(
    currentWidth: number,
    setter: (w: number) => void,
  ) {
    return (e: React.MouseEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startWidth = currentWidth;
      const onMouseMove = (ev: MouseEvent) => {
        setter(
          Math.max(200, Math.min(600, startWidth + (startX - ev.clientX))),
        );
      };
      const onMouseUp = () => {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    };
  }

  if (loading) return <LoadingState />;
  if (error)
    return <ErrorState message={error} onRetry={() => void refetch()} />;
  if (!ticket) return null;

  const contactName = ticket.contact
    ? `${ticket.contact.first_name} ${ticket.contact.last_name}`
    : "Unknown Contact";

  const contactInitial =
    ticket.contact?.first_name?.charAt(0).toUpperCase() ?? "?";

  const slaLabel = ticket.slaPolicy?.name ?? "No SLA Policy";
  const dueDateLabel = ticket.slaResolutionDueAt
    ? new Date(ticket.slaResolutionDueAt).toLocaleDateString()
    : "No Due By";

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden">
      {/* ── Main column ── */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <ActionBar />

        {/* Ticket header */}
        <div className="shrink-0 border-b border-gray-200 bg-white px-5 py-3 dark:border-gray-800 dark:bg-gray-950">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                {contactInitial}
              </div>
              <div>
                <h1 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  {ticket.Subject}
                </h1>
                <div className="mt-0.5 flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1 text-blue-600">
                    <span className="size-3 rounded-full border border-blue-400" />
                    {contactName}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3" />
                    {formatDate(ticket.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="size-3" />
                    {ticket.channel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <span>
                {slaLabel} – {dueDateLabel}
              </span>
              <button
                type="button"
                className="text-gray-400 hover:text-gray-600"
              >
                <Pencil className="size-3.5" />
              </button>
            </div>
          </div>

          <p className="mt-3 text-sm text-gray-700 dark:text-gray-300">
            {ticket.description}
          </p>
        </div>

        {/* Tabs */}
        <ConversationTabs active={activeTab} onChange={setActiveTab} />

        {/* Tab body */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-white px-5 py-4 dark:bg-gray-950">
          {activeTab === "conversations" && (
            <div className="flex flex-col gap-4">
              {ticket.comments.length === 0 && ticket.notes.length === 0 ? (
                <p className="text-sm text-gray-400">No conversations yet.</p>
              ) : null}
              {ticket.comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded border border-gray-200 p-3 text-sm dark:border-gray-800"
                >
                  <p className="text-gray-700 dark:text-gray-300">
                    {c.content}
                  </p>
                </div>
              ))}
              {ticket.notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded border border-yellow-100 bg-yellow-50 p-3 text-sm dark:border-yellow-900 dark:bg-yellow-950"
                >
                  <p className="text-gray-700 dark:text-gray-300">
                    {n.content}
                  </p>
                </div>
              ))}
              {ticket.recording && (
                <div className="rounded border border-gray-200 p-3 dark:border-gray-800">
                  <p className="mb-2 text-xs font-medium text-gray-500">
                    Recording
                  </p>
                  <audio controls src={ticket.recording.url} className="w-full">
                    <track kind="captions" />
                  </audio>
                </div>
              )}
              {ticket.transcription && (
                <div className="rounded border border-gray-200 p-3 dark:border-gray-800">
                  <p className="mb-1 text-xs font-medium text-gray-500">
                    Transcription
                  </p>
                  <p className="text-sm whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                    {ticket.transcription}
                  </p>
                </div>
              )}
            </div>
          )}
          {activeTab === "activities" && (
            <div className="flex flex-col gap-2">
              {ticket.ticketActivities.length === 0 ? (
                <p className="text-sm text-gray-400">No activities yet.</p>
              ) : (
                ticket.ticketActivities.map((a) => (
                  <div key={a.id} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-blue-400" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {a.metadata?.field
                        ? `${a.metadata.field} changed from "${a.metadata.old ?? "none"}" to "${a.metadata.new ?? "none"}"`
                        : a.type}
                    </span>
                    {a.createdAt && (
                      <span className="ml-auto shrink-0 text-xs text-gray-400">
                        {formatDate(a.createdAt)}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
          {activeTab === "approvals" && (
            <p className="text-sm text-gray-400">No approvals.</p>
          )}
          {activeTab === "assets" && (
            <p className="text-sm text-gray-400">No assets linked.</p>
          )}
        </div>

        {/* Reply composer */}
        <div className="shrink-0 border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-2 text-xs text-gray-500 dark:border-gray-800">
            <span className="font-medium">From:</span> Saints Support
            &lt;support@example.com&gt;
          </div>
          <div className="px-4 py-2 text-xs text-gray-500">
            To: {ticket.contact?.email ?? "—"}
          </div>
          <div className="min-h-30 px-4 py-3">
            <p className="text-sm text-gray-400">Enter Message Here</p>
          </div>
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-2 dark:border-gray-800">
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <input
                type="checkbox"
                id="include-prev"
                defaultChecked
                className="size-3.5"
              />
              <label htmlFor="include-prev">Include Previous</label>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Stay in Ticket</span>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="size-4" />
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Reply className="size-3.5" />}
                rightIcon={<ChevronDown className="size-3.5" />}
              >
                Reply
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Ticket Properties sidebar ── */}
      <div
        className="w-1 shrink-0 cursor-col-resize bg-gray-200 transition-colors hover:bg-blue-400 dark:bg-gray-800 dark:hover:bg-blue-500"
        onMouseDown={makeResizeHandler(ticketPropWidth, setTicketPropWidth)}
        role="none"
        tabIndex={-1}
      />
      <TicketPropertiesPanel
        style={{ width: ticketPropWidth }}
        ticket={ticket}
        slaLabel={slaLabel}
        options={{
          sla: slaOptions,
          department: deptOptions,
          assignTo: assignToOptions,
        }}
        values={{
          slaId: effectiveSlaId,
          state: effectiveState,
          priority: effectivePriority,
          type: effectiveType,
          channel: effectiveChannel,
          deptId: effectiveDeptId,
          assignToId: effectiveAssignToId,
        }}
        onChange={{
          slaId: setDraftSlaId,
          state: setDraftState,
          priority: setDraftPriority,
          type: setDraftType,
          channel: setDraftChannel,
          deptId: setSelectedDeptId,
          assignToId: setSelectedAssignToId,
        }}
        onUpdate={() => void handleUpdate()}
        updating={updating}
        updateError={updateError}
      />

      {/* ── Contact Details sidebar ── */}
      <div
        className="w-1 shrink-0 cursor-col-resize bg-gray-200 transition-colors hover:bg-blue-400 dark:bg-gray-800 dark:hover:bg-blue-500"
        onMouseDown={makeResizeHandler(contactWidth, setContactWidth)}
        role="none"
        tabIndex={-1}
      />
      <div
        style={{ width: contactWidth }}
        className="flex shrink-0 flex-col bg-white dark:bg-gray-950"
      >
        <button
          type="button"
          className="flex items-center gap-2 border-b border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-800 dark:border-gray-800 dark:text-gray-100"
        >
          <ChevronDown className="size-3.5" />
          Contact Details
        </button>

        <div className="flex flex-col gap-3 px-4 py-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
              {contactInitial}
            </div>
            <div>
              <p className="font-medium text-blue-600">{contactName}</p>
              <p className="text-xs text-gray-500">
                {ticket.contact?.email ?? "—"}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-xs text-gray-600 dark:text-gray-400">
            <div className="flex gap-2">
              <span className="shrink-0 font-medium">Work Phone:</span>
              <span>{ticket.contact?.phone ?? "—"}</span>
            </div>
            <div className="flex gap-2">
              <span className="shrink-0 font-medium">Company:</span>
              <span>
                {ticket.contact?.organisation?.name ??
                  ticket.organisation?.name ??
                  "—"}
              </span>
            </div>
            <div className="flex gap-2">
              <span className="shrink-0 font-medium">Department:</span>
              <span>{ticket.department?.name ?? "—"}</span>
            </div>
          </div>
        </div>

        {/* Similar Tickets */}
        {ticket.similarTickets && ticket.similarTickets.length > 0 && (
          <div className="border-t border-gray-200 px-4 py-3 dark:border-gray-800">
            <span className="mb-2 block text-xs font-semibold tracking-wide text-gray-500 uppercase">
              Similar Tickets
            </span>
            <div className="flex flex-col gap-1">
              {ticket.similarTickets.map((st) => (
                <p
                  key={st.documentId}
                  className="cursor-pointer truncate text-xs text-blue-500 hover:underline"
                >
                  {st.Subject}
                </p>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          className="flex items-center gap-2 border-t border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-800 dark:border-gray-800 dark:text-gray-100"
        >
          <ChevronDown className="size-3.5 -rotate-90" />
          <PlusCircle className="size-3.5 text-blue-500" />
          Time Entries
        </button>

        <button
          type="button"
          className="flex items-center gap-2 border-t border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-800 dark:border-gray-800 dark:text-gray-100"
        >
          <ChevronDown className="size-3.5 -rotate-90" />
          <PlusCircle className="size-3.5 text-blue-500" />
          Tasks To Do
        </button>
      </div>
    </div>
  );
}
