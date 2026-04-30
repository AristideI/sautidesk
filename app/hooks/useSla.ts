import { useCallback, useEffect, useState } from "react";

import { slaService } from "~/api/services/sla.service";

import type { ISLA } from "~/types/sla";

export function useSla(organisationDocumentId: string | null) {
  const [slas, setSlas] = useState<ISLA[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!organisationDocumentId) {
      setSlas([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await slaService.getSLAByOrganisation(
        organisationDocumentId,
      );
      setSlas(list);
    } catch (err) {
      setSlas([]);
      setError(
        err instanceof Error ? err.message : "Could not load SLAs. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [organisationDocumentId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void refetch();
    }, 0);
    return () => {
      clearTimeout(id);
    };
  }, [refetch]);

  return { slas, loading, error, refetch };
}
