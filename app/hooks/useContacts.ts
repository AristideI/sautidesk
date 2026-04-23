import { useCallback, useEffect, useState } from "react";

import { contactService } from "~/api/services/contact.service";

import type { Contact } from "~/types/contact";

export function useContacts(organisationDocumentId: string | null) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!organisationDocumentId) {
      setContacts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await contactService.getContactsByOrganisation(
        organisationDocumentId,
      );
      setContacts(list);
    } catch (err) {
      setContacts([]);
      setError(
        err instanceof Error
          ? err.message
          : "Could not load contacts. Try again.",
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

  return { contacts, loading, error, refetch };
}
