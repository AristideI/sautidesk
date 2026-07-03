import { useCallback, useMemo, useState } from "react";
import { Navigate, useParams } from "react-router";

export function meta() {
  return [{ title: "Sautidesk | Agents" }];
}

import { API } from "~/api";
import { AddAgentPanel } from "~/components/teams/AddAgentPanel";
import { filterUsersByToolbarQuery } from "~/components/teams/teamsListHelpers";
import { TeamsToolbar } from "~/components/teams/TeamsToolbar";
import { TeamsUserTable } from "~/components/teams/TeamsUserTable";
import { useOrganisation } from "~/contexts/organisationContext";
import { useAgents } from "~/hooks/useAgents";

import type { TeamUserStatus } from "~/hooks/useUsersByRole";
import type { Department } from "~/types/models/department";

const VALID = new Set(["all", "suspended", "deleted"]);

export default function TeamsAgents() {
  const { status: raw } = useParams();
  const status: TeamUserStatus =
    raw && VALID.has(raw) ? (raw as TeamUserStatus) : "all";
  const {
    organisation,
    isLoading: orgLoading,
    error: orgError,
  } = useOrganisation();
  const { users, loading, error, refetch } = useAgents(
    status,
    organisation?.documentId,
  );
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
  const [page, setPage] = useState(0);

  const PAGE_SIZE = 20;

  const displayUsers = useMemo(
    () => filterUsersByToolbarQuery(users, searchQuery),
    [users, searchQuery],
  );

  const total = displayUsers.length;
  const pagedUsers = displayUsers.slice(
    page * PAGE_SIZE,
    (page + 1) * PAGE_SIZE,
  );
  const rangeStart = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const rangeEnd = Math.min((page + 1) * PAGE_SIZE, total);

  if (!raw || !VALID.has(raw)) {
    return <Navigate to="/teams/agents/all" replace />;
  }

  const canAdd = !orgLoading && !orgError && organisation != null;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <TeamsToolbar
        searchPlaceholder="Search Contact Name or Email or Title"
        searchQuery={searchQuery}
        onSearchChange={(v) => {
          setSearchQuery(v);
          setPage(0);
        }}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        totalCount={total}
        disablePrev={page === 0}
        disableNext={rangeEnd >= total}
        onPrevPage={() => setPage((p) => p - 1)}
        onNextPage={() => setPage((p) => p + 1)}
        addLabel="Add agent"
        onAdd={canAdd ? () => void openAddPanel() : undefined}
        addDisabled={!canAdd}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <TeamsUserTable
          key={status}
          users={pagedUsers}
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
