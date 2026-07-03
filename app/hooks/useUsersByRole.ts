import { useCallback, useEffect, useState } from "react";

import { usersService } from "~/api/services/users.service";

import type { RoleType } from "~/types/enums";
import type { User } from "~/types/models/backendUser";

export type TeamUserStatus = "all" | "suspended" | "deleted";

/**
 * Loads users for a Strapi role type (e.g. managers, agents) with team tab filtering.
 */
export function useUsersByRole(
  roleType: RoleType,
  status: TeamUserStatus,
  organisationId?: string,
) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await usersService.getUsersByRoleType(roleType, {
        status,
        organisationId,
      });
      setUsers(list);
    } catch (err) {
      setUsers([]);
      setError(
        err instanceof Error ? err.message : "Could not load users. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [roleType, status, organisationId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void refetch();
    }, 0);
    return () => {
      clearTimeout(id);
    };
  }, [refetch]);

  return { users, loading, error, refetch };
}
