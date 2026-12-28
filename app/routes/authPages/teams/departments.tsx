import { useMemo, useState } from "react";
import { Navigate, useParams } from "react-router";

export function meta() {
  return [{ title: "Sautidesk | Departments" }];
}

import { TeamsDepartmentTable } from "~/components/teams/TeamsDepartmentTable";
import { filterDepartmentsByToolbarQuery } from "~/components/teams/teamsListHelpers";
import { TeamsToolbar } from "~/components/teams/TeamsToolbar";
import { useOrganisation } from "~/contexts/organisationContext";
import { useDepartments } from "~/hooks/useDepartments";

import type { TeamUserStatus } from "~/hooks/useUsersByRole";

const VALID = new Set(["all", "suspended", "deleted"]);

const PAGE_SIZE = 20;

export default function TeamsDepartments() {
  const { status: raw } = useParams();
  const status: TeamUserStatus =
    raw && VALID.has(raw) ? (raw as TeamUserStatus) : "all";
  const { organisation } = useOrganisation();
  const { departments, loading, error, refetch } = useDepartments(
    status,
    organisation?.documentId,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);

  const displayDepartments = useMemo(
    () => filterDepartmentsByToolbarQuery(departments, searchQuery),
    [departments, searchQuery],
  );

  const total = displayDepartments.length;
  const pagedDepartments = displayDepartments.slice(
    page * PAGE_SIZE,
    (page + 1) * PAGE_SIZE,
  );
  const rangeStart = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const rangeEnd = Math.min((page + 1) * PAGE_SIZE, total);

  if (!raw || !VALID.has(raw)) {
    return <Navigate to="/teams/departments/all" replace />;
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <TeamsToolbar
        searchPlaceholder="Search department name or description"
        searchQuery={searchQuery}
        onSearchChange={(v) => {
          setSearchQuery(v);
          setPage(0);
        }}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        totalCount={total}
        addLabel="Add Department"
        disablePrev={page === 0}
        disableNext={rangeEnd >= total}
        onPrevPage={() => setPage((p) => p - 1)}
        onNextPage={() => setPage((p) => p + 1)}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <TeamsDepartmentTable
          key={status}
          departments={pagedDepartments}
          loading={loading}
          error={error}
          onRetry={refetch}
        />
      </div>
    </div>
  );
}
