import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { API } from "~/api";

import { useAuth } from "./authContext";

import type { Organisation } from "~/types/models/backendOrganisation";

type OrganisationContextValue = {
  organisation: Organisation | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
};

const OrganisationContext = createContext<OrganisationContextValue | undefined>(
  undefined,
);

/** `User.organisation` as returned from the API (plain object, not always a class instance). */
type UserOrganisationField = {
  id?: string;
  documentId?: string;
  name?: string;
} | null;

function resolveOrganisationRefKey(
  userOrg: UserOrganisationField,
): string | null {
  if (!userOrg || typeof userOrg !== "object") return null;
  const documentId = (userOrg as { documentId?: string }).documentId;
  const id = (userOrg as { id?: string }).id;
  if (documentId) return String(documentId);
  if (id) return String(id);
  return null;
}

type OrganisationProviderProps = {
  children: ReactNode;
};

export function OrganisationProvider({ children }: OrganisationProviderProps) {
  const { user, isAuthenticated, token } = useAuth();
  const [organisation, setOrganisation] = useState<Organisation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const orgKey = useMemo(
    () =>
      isAuthenticated && user
        ? resolveOrganisationRefKey(
            user.organisation as unknown as UserOrganisationField,
          )
        : null,
    [isAuthenticated, user],
  );

  const fetchOrganisation = useCallback(async () => {
    if (!orgKey) {
      setOrganisation(null);
      setError(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await API.organisationService.getOrganisation(orgKey);
      setOrganisation(data);
    } catch (err) {
      const normalized =
        err instanceof Error
          ? err
          : new Error("Failed to load current organisation");
      setError(normalized);
      setOrganisation(null);
      console.error("Failed to fetch organisation:", normalized);
    } finally {
      setIsLoading(false);
    }
  }, [orgKey]);

  useEffect(() => {
    if (!token) return;
    // Defer so this effect does not synchronously run code that calls setState
    // (e.g. fetchOrganisation’s loading / reset path). See react-hooks/set-state-in-effect.
    const id = setTimeout(() => {
      void fetchOrganisation();
    }, 0);
    return () => clearTimeout(id);
  }, [token, orgKey, fetchOrganisation]);

  const value = useMemo<OrganisationContextValue>(
    () => ({
      // When logged out, expose empty state without syncing in an effect (avoids
      // setState in effect; internal state is ignored until the next session fetch).
      organisation: token ? organisation : null,
      isLoading: token ? isLoading : false,
      error: token ? error : null,
      refetch: fetchOrganisation,
    }),
    [token, organisation, isLoading, error, fetchOrganisation],
  );

  return (
    <OrganisationContext.Provider value={value}>
      {children}
    </OrganisationContext.Provider>
  );
}

export function useOrganisation() {
  const ctx = useContext(OrganisationContext);
  if (!ctx) {
    throw new Error(
      "useOrganisation must be used within an OrganisationProvider",
    );
  }
  return ctx;
}
