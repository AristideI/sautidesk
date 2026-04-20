import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { API } from "../api";

import type { Role } from "../types/role.type";

type RoleContextValue = {
  roles: Role[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  getRoleById: (id: number) => Role | undefined;
  getRoleByName: (name: string) => Role | undefined;
};

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

type RoleProviderProps = {
  children: ReactNode;
};

export function RoleProvider({ children }: RoleProviderProps) {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const hasFetchedRef = useRef(false);

  const fetchRoles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await API.roleService.getRoles();
      setRoles(data);
    } catch (err) {
      const normalized =
        err instanceof Error ? err : new Error("Failed to fetch roles");
      setError(normalized);
      console.error("Failed to fetch roles:", normalized);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    void fetchRoles();
  }, [fetchRoles]);

  const rolesById = useMemo(() => {
    const map = new Map<number, Role>();
    for (const role of roles) map.set(role.id, role);
    return map;
  }, [roles]);

  const rolesByName = useMemo(() => {
    const map = new Map<string, Role>();
    for (const role of roles) map.set(role.name.toLowerCase(), role);
    return map;
  }, [roles]);

  const getRoleById = useCallback(
    (id: number) => rolesById.get(id),
    [rolesById],
  );

  const getRoleByName = useCallback(
    (name: string) => rolesByName.get(name.toLowerCase()),
    [rolesByName],
  );

  const value = useMemo<RoleContextValue>(
    () => ({
      roles,
      isLoading,
      error,
      refetch: fetchRoles,
      getRoleById,
      getRoleByName,
    }),
    [roles, isLoading, error, fetchRoles, getRoleById, getRoleByName],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRoles() {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error("useRoles must be used within a RoleProvider");
  }
  return ctx;
}
