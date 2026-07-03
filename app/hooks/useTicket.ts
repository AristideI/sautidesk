import { useCallback, useEffect, useState } from "react";

import { ticketService } from "~/api/services/ticket.service";
import { usersService } from "~/api/services/users.service";
import { useOrganisation } from "~/contexts/organisationContext";
import { useDepartments } from "~/hooks/useDepartments";
import { useSla } from "~/hooks/useSla";
import { useTicketData } from "~/hooks/useTicketData";
import { RoleType } from "~/types/enums";

import type { CreateTicketInput } from "~/api/services/ticket.service";
import type { SelectOption } from "~/components/tickets/customSelect";
import type { User } from "~/types/models/backendUser";
import type {
  TicketChannel,
  TicketPriority,
  TicketState,
  TicketType,
} from "~/types/ticket";

export function useTicket(docId: string | null) {
  const { ticket, loading, error, refetch } = useTicketData(docId);
  const { organisation } = useOrganisation();
  const { slas } = useSla(organisation?.documentId ?? null);
  const { departments } = useDepartments("all", organisation?.documentId);

  // Draft editable fields — empty string means "unchanged from ticket"
  const [draftSlaId, setDraftSlaId] = useState("");
  const [draftState, setDraftState] = useState("");
  const [draftPriority, setDraftPriority] = useState("");
  const [draftType, setDraftType] = useState("");
  const [draftChannel, setDraftChannel] = useState("");
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [selectedAssignToId, setSelectedAssignToId] = useState("");
  const [assignToUsers, setAssignToUsers] = useState<User[]>([]);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Draft takes priority; falls back to the ticket's current value
  const effectiveSlaId = draftSlaId || (ticket?.slaPolicy?.documentId ?? "");
  const effectiveState = draftState || ticket?.state || "";
  const effectivePriority = draftPriority || ticket?.priority || "";
  const effectiveType = draftType || ticket?.type || "";
  const effectiveChannel = draftChannel || ticket?.channel || "";
  const effectiveDeptId =
    selectedDeptId || (ticket?.department?.documentId ?? "");
  const effectiveAssignToId =
    selectedAssignToId || String(ticket?.ownedBy?.id ?? "");

  // Fetch agents + managers whenever the effective department changes
  useEffect(() => {
    if (!effectiveDeptId) return;
    let cancelled = false;
    void (async () => {
      try {
        const [agents, managers] = await Promise.all([
          usersService.getUsersByRoleType(RoleType.AGENT, {
            organisationId: organisation?.documentId,
            departmentDocumentId: effectiveDeptId,
          }),
          usersService.getUsersByRoleType(RoleType.DEPARTMENT_MANAGER, {
            organisationId: organisation?.documentId,
            departmentDocumentId: effectiveDeptId,
          }),
        ]);
        if (!cancelled) setAssignToUsers([...agents, ...managers]);
      } catch {
        if (!cancelled) setAssignToUsers([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [effectiveDeptId, organisation?.documentId]);

  const handleUpdate = useCallback(async () => {
    if (!docId) return;

    // Build patch with only the fields the user explicitly changed
    const input: Partial<CreateTicketInput> = {};
    if (draftState) input.state = draftState as TicketState;
    if (draftPriority) input.priority = draftPriority as TicketPriority;
    if (draftChannel) input.channel = draftChannel as TicketChannel;
    if (draftType) input.type = draftType as TicketType;
    if (draftSlaId) input.slaPolicy = draftSlaId;
    if (selectedDeptId) input.department = selectedDeptId;
    if (selectedAssignToId) input.ownedBy = Number(selectedAssignToId);

    if (Object.keys(input).length === 0) return;

    setUpdating(true);
    setUpdateError(null);
    try {
      const result = await ticketService.updateTicket(docId, input);
      if (result) void refetch();
    } catch (err) {
      setUpdateError(
        err instanceof Error ? err.message : "Failed to update ticket.",
      );
    } finally {
      setUpdating(false);
    }
  }, [
    docId,
    refetch,
    draftState,
    draftPriority,
    draftChannel,
    draftType,
    draftSlaId,
    selectedDeptId,
    selectedAssignToId,
  ]);

  const slaOptions: SelectOption<string>[] = slas.map((s) => ({
    value: s.documentId,
    label: s.name,
  }));

  const deptOptions: SelectOption<string>[] = departments.map((d) => ({
    value: d.documentId ?? String(d.id),
    label: d.name,
  }));

  const assignToOptions: SelectOption<string>[] = assignToUsers.map((u) => ({
    value: String(u.id),
    label: u.username,
  }));

  return {
    ticket,
    loading,
    error,
    refetch,
    // Effective (display) values
    effectiveSlaId,
    effectiveState,
    effectivePriority,
    effectiveType,
    effectiveChannel,
    effectiveDeptId,
    effectiveAssignToId,
    // Setters
    setDraftSlaId,
    setDraftState,
    setDraftPriority,
    setDraftType,
    setDraftChannel,
    setSelectedDeptId,
    setSelectedAssignToId,
    // Options for selects
    slaOptions,
    deptOptions,
    assignToOptions,
    // Update state
    handleUpdate,
    updating,
    updateError,
  };
}
