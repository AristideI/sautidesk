import { useCallback, useEffect, useState } from "react";

import { ticketService } from "~/api/services/ticket.service";

import type { ITicket } from "~/types/ticket";

export function useTicketData(docId: string | null) {
  const [ticket, setTicket] = useState<ITicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!docId) {
      setTicket(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await ticketService.getTicketByDocumentId(docId);
      setTicket(data);
    } catch (err) {
      setTicket(null);
      setError(
        err instanceof Error
          ? err.message
          : "Could not load ticket. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [docId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void refetch();
    }, 0);
    return () => {
      clearTimeout(id);
    };
  }, [refetch]);

  return { ticket, loading, error, refetch };
}
