import { useCallback, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router";

export function meta() {
  return [{ title: "Sautidesk | Agents" }];
}

import { API } from "~/api";
import { AddAgentPanel } from "~/components/teams/AddAgentPanel";
import {
  filterUsersByToolbarQuery,
  sortUsers,
  type UserSortField,
} from "~/components/teams/teamsListHelpers";
import { TeamsToolbar } from "~/components/teams/TeamsToolbar";
import { TeamsUserTable } from "~/components/teams/TeamsUserTable";
import { useOrganisation } from "~/contexts/organisationContext";
import { useAgents } from "~/hooks/useAgents";

import type { TeamUserStatus } from "~/hooks/useUsersByRole";
import type { Department } from "~/types/models/department";

const VALID = new Set(["all", "suspended", "deleted"]);

const USER_SORT_OPTIONS: { value: UserSortField; label: string }[] = [
  { value: "username", label: "Contact Name" },
  { value: "email", label: "Email" },
  { value: "department", label: "Department" },
  { value: "phone", label: "Phone" },
];

export default function TeamsAgents() {
  const { status: raw } = useParams();
  const status: TeamUserStatus =
    raw && VALID.has(raw) ? (raw as TeamUserStatus) : "all";
  const { users, loading, error, refetch } = useAgents(status);
  const {
    organisation,
    isLoading: orgLoading,
    error: orgError,
  } = useOrganisation();
  const [addOpen, setAddOpen] = useState(false);
  const [addPanelKey, setAddPanelKey] = useState(0);
  const [addDepartments, setAddDepartments] = useState<Department[]>([]);

  const openAddPanel = useCallback(async () => {
    if (!organisation?.documentId) return;
    try {
      const list = await API.departmentService.getDepartmentsByOrganisation(
        organisation.documentId,
      );
      setAddDepartments(list);
    } catch (err) {
      console.error(err);
      setAddDepartments([]);
    }
    setAddPanelKey((k) => k + 1);
    setAddOpen(true);
  }, [organisation]);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<UserSortField>("username");
  const [sortAscending, setSortAscending] = useState(true);

  const displayUsers = useMemo(() => {
    const filtered = filterUsersByToolbarQuery(users, searchQuery);
    return sortUsers(filtered, sortBy, sortAscending);
  }, [users, searchQuery, sortBy, sortAscending]);

  const total = displayUsers.length;
  const rangeStart = total === 0 ? 0 : 1;
  const rangeEnd = total;

  if (!raw || !VALID.has(raw)) {
    return <Navigate to="/teams/agents/all" replace />;
  }

  const canAdd = !orgLoading && !orgError && organisation != null;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <TeamsToolbar
        searchPlaceholder="Search Contact Name or Email or Title"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortOptions={USER_SORT_OPTIONS}
        sortBy={sortBy}
        onSortByChange={(v) => setSortBy(v as UserSortField)}
        sortAscending={sortAscending}
        onSortDirectionToggle={() => setSortAscending((a) => !a)}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        totalCount={total}
        addLabel="Add agent"
        onAdd={canAdd ? () => void openAddPanel() : undefined}
        addDisabled={!canAdd}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <TeamsUserTable
          key={status}
          users={displayUsers}
          loading={loading}
          error={error}
          onRetry={refetch}
        />
      </div>
      {addOpen ? (
        <AddAgentPanel
          key={addPanelKey}
          departments={addDepartments}
          onClose={() => setAddOpen(false)}
          onCreated={() => void refetch()}
        />
      ) : null}
    </div>
  );
}
