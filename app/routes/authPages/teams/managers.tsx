import { useMemo, useState } from "react";
import { Navigate, useParams } from "react-router";

import { filterUsersByToolbarQuery } from "~/components/teams/teamsListHelpers";
import { TeamsToolbar } from "~/components/teams/TeamsToolbar";
import { TeamsUserTable } from "~/components/teams/TeamsUserTable";
import { useOrganisation } from "~/contexts/organisationContext";
import { useManagers } from "~/hooks/useManagers";

import type { TeamUserStatus } from "~/hooks/useUsersByRole";

const VALID = new Set(["all", "suspended", "deleted"]);

export function meta() {
  return [{ title: "Sautidesk | Managers" }];
}

export default function TeamsManagers() {
  const { status: raw } = useParams();
  const status: TeamUserStatus =
    raw && VALID.has(raw) ? (raw as TeamUserStatus) : "all";
  const { organisation } = useOrganisation();
  const { users, loading, error, refetch } = useManagers(
    status,
    organisation?.documentId,
  );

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
    return <Navigate to="/teams/managers/all" replace />;
  }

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
        addLabel="Add Manager"
        disablePrev={page === 0}
        disableNext={rangeEnd >= total}
        onPrevPage={() => setPage((p) => p - 1)}
        onNextPage={() => setPage((p) => p + 1)}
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
    </div>
  );
}
