import { useCallback, useEffect, useState } from "react";

import { knowledgeBaseService } from "~/api/services/knowledgeBase.service";

import type { IKnowledgeBase } from "~/types/knowledgeBase";

export function useKnowledgeBase(organisationDocumentId: string | null) {
  const [knowledgeBases, setKnowledgeBases] = useState<IKnowledgeBase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!organisationDocumentId) {
      setKnowledgeBases([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await knowledgeBaseService.getKnowledgeBase(
        organisationDocumentId,
      );
      setKnowledgeBases(list);
    } catch (err) {
      setKnowledgeBases([]);
      setError(
        err instanceof Error
          ? err.message
          : "Could not load knowledge bases. Try again.",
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

  return { knowledgeBases, loading, error, refetch };
}
