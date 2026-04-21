import { Navigate, useParams } from "react-router";

import { TeamsUserTable } from "~/components/teams/TeamsUserTable";
import { useManagers } from "~/hooks/useManagers";

import type { TeamUserStatus } from "~/hooks/useUsersByRole";

const VALID = new Set(["all", "suspended", "deleted"]);

export default function TeamsManagers() {
  const { status: raw } = useParams();
  const status: TeamUserStatus =
    raw && VALID.has(raw) ? (raw as TeamUserStatus) : "all";
  const { users, loading, error, refetch } = useManagers(status);

  if (!raw || !VALID.has(raw)) {
    return <Navigate to="/teams/managers/all" replace />;
  }

  return (
    <TeamsUserTable
      key={status}
      users={users}
      loading={loading}
      error={error}
      onRetry={refetch}
    />
  );
}
