import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useLocation } from "react-router";

import { API } from "~/api";

import { useOrganisation } from "./organisationContext";

import type { ITicket } from "~/types/ticket";

const TICKETS_PATH = "/tickets";
export const TICKETS_QUERY_KEY = "tickets";
const REFETCH_INTERVAL_MS = 60_000;

type TicketContextValue = {
  tickets: ITicket[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
};

const TicketContext = createContext<TicketContextValue | undefined>(undefined);

type TicketProviderProps = {
  children: ReactNode;
};

export function TicketProvider({ children }: TicketProviderProps) {
  const { organisation } = useOrganisation();
  const location = useLocation();
  const isOnTicketsPage = location.pathname.startsWith(TICKETS_PATH);

  const orgDocumentId = organisation?.documentId ?? null;

  const { data, isFetching, error } = useQuery({
    queryKey: [TICKETS_QUERY_KEY, orgDocumentId],
    queryFn: () => API.ticketService.getTicketsByOrganisation(orgDocumentId!),
    enabled: !!orgDocumentId,
    refetchInterval: REFETCH_INTERVAL_MS,
    staleTime: REFETCH_INTERVAL_MS,
  });

  const queryClient = useQueryClient();

  const refetch = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: [TICKETS_QUERY_KEY, orgDocumentId],
    });
  }, [queryClient, orgDocumentId]);

  const value = useMemo<TicketContextValue>(
    () => ({
      tickets: data ?? [],
      isLoading: isOnTicketsPage ? isFetching : false,
      error:
        error instanceof Error
          ? error
          : error
            ? new Error(String(error))
            : null,
      refetch,
    }),
    [data, isOnTicketsPage, isFetching, error, refetch],
  );

  return createElement(TicketContext.Provider, { value }, children);
}

export function useTickets() {
  const ctx = useContext(TicketContext);
  if (!ctx) {
    throw new Error("useTickets must be used within a TicketProvider");
  }
  return ctx;
}
