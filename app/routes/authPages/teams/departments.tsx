import { Navigate, useParams } from "react-router";

import { TeamsDepartmentTable } from "~/components/teams/TeamsDepartmentTable";
import { useDepartments } from "~/hooks/useDepartments";

import type { TeamUserStatus } from "~/hooks/useUsersByRole";

const VALID = new Set(["all", "suspended", "deleted"]);

export default function TeamsDepartments() {
  const { status: raw } = useParams();
  const status: TeamUserStatus =
    raw && VALID.has(raw) ? (raw as TeamUserStatus) : "all";
  const { departments, loading, error, refetch } = useDepartments(status);

  if (!raw || !VALID.has(raw)) {
    return <Navigate to="/teams/departments/all" replace />;
  }

  return (
    <TeamsDepartmentTable
      key={status}
      departments={departments}
      loading={loading}
      error={error}
      onRetry={refetch}
    />
  );
}
