import { useMemo, useState } from "react";
import { Navigate, useParams } from "react-router";

import {
  filterUsersByToolbarQuery,
  sortUsers,
  type UserSortField,
} from "~/components/teams/teamsListHelpers";
import { TeamsToolbar } from "~/components/teams/TeamsToolbar";
import { TeamsUserTable } from "~/components/teams/TeamsUserTable";
import { useManagers } from "~/hooks/useManagers";

import type { TeamUserStatus } from "~/hooks/useUsersByRole";

const VALID = new Set(["all", "suspended", "deleted"]);

const USER_SORT_OPTIONS: { value: UserSortField; label: string }[] = [
  { value: "username", label: "Contact Name" },
  { value: "email", label: "Email" },
  { value: "department", label: "Department" },
  { value: "phone", label: "Phone" },
];

export function meta() {
  return [{ title: "Sautidesk | Managers" }];
}

export default function TeamsManagers() {
  const { status: raw } = useParams();
  const status: TeamUserStatus =
    raw && VALID.has(raw) ? (raw as TeamUserStatus) : "all";
  const { users, loading, error, refetch } = useManagers(status);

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
    return <Navigate to="/teams/managers/all" replace />;
  }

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
    </div>
  );
}
