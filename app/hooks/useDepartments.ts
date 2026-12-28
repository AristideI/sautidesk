import { useCallback, useEffect, useState } from "react";

import { departmentService } from "~/api/services/department.service";

import type { TeamUserStatus } from "./useUsersByRole";
import type { Department } from "~/types/models/department";

export function useDepartments(
  status: TeamUserStatus,
  organisationId?: string,
) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = organisationId
        ? await departmentService.getDepartmentsByOrganisation(organisationId, {
            status,
          })
        : await departmentService.getDepartments({ status });
      setDepartments(list);
    } catch (err) {
      setDepartments([]);
      setError(
        err instanceof Error
          ? err.message
          : "Could not load departments. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [status, organisationId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void refetch();
    }, 0);
    return () => {
      clearTimeout(id);
    };
  }, [refetch]);

  return { departments, loading, error, refetch };
}
