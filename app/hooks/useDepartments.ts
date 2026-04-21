import { useCallback, useEffect, useState } from "react";

import { departmentService } from "~/api/services/department.service";

import type { TeamUserStatus } from "./useUsersByRole";
import type { Department } from "~/types/models/department";

export function useDepartments(status: TeamUserStatus) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await departmentService.getDepartments({ status });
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
  }, [status]);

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
