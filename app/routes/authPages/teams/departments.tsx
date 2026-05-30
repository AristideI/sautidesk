import { useMemo, useState } from "react";
import { Navigate, useParams } from "react-router";

export function meta() {
  return [{ title: "Sautidesk | Departments" }];
}

import { TeamsDepartmentTable } from "~/components/teams/TeamsDepartmentTable";
import {
  filterDepartmentsByToolbarQuery,
  sortDepartments,
  type DepartmentSortField,
} from "~/components/teams/teamsListHelpers";
import { TeamsToolbar } from "~/components/teams/TeamsToolbar";
import { useDepartments } from "~/hooks/useDepartments";

import type { TeamUserStatus } from "~/hooks/useUsersByRole";

const VALID = new Set(["all", "suspended", "deleted"]);

const DEPT_SORT_OPTIONS: { value: DepartmentSortField; label: string }[] = [
  { value: "name", label: "Department Name" },
  { value: "description", label: "Description" },
];

export default function TeamsDepartments() {
  const { status: raw } = useParams();
  const status: TeamUserStatus =
    raw && VALID.has(raw) ? (raw as TeamUserStatus) : "all";
  const { departments, loading, error, refetch } = useDepartments(status);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<DepartmentSortField>("name");
  const [sortAscending, setSortAscending] = useState(true);

  const displayDepartments = useMemo(() => {
    const filtered = filterDepartmentsByToolbarQuery(departments, searchQuery);
    return sortDepartments(filtered, sortBy, sortAscending);
  }, [departments, searchQuery, sortBy, sortAscending]);

  const total = displayDepartments.length;
  const rangeStart = total === 0 ? 0 : 1;
  const rangeEnd = total;

  if (!raw || !VALID.has(raw)) {
    return <Navigate to="/teams/departments/all" replace />;
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <TeamsToolbar
        searchPlaceholder="Search department name or description"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortOptions={DEPT_SORT_OPTIONS}
        sortBy={sortBy}
        onSortByChange={(v) => setSortBy(v as DepartmentSortField)}
        sortAscending={sortAscending}
        onSortDirectionToggle={() => setSortAscending((a) => !a)}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        totalCount={total}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <TeamsDepartmentTable
          key={status}
          departments={displayDepartments}
          loading={loading}
          error={error}
          onRetry={refetch}
        />
      </div>
    </div>
  );
}
