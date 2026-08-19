import publicApi from "../publicInstance";

import type { PortalOrganisation, PortalSession } from "~/types/portal";

/** Pulls a human-readable message out of an axios error for display. */
export function portalErrorMessage(error: unknown, fallback: string): string {
  const err = error as {
    response?: { status?: number; data?: { error?: { message?: string } } };
    code?: string;
  };
  const apiMessage = err?.response?.data?.error?.message;
  if (apiMessage) return apiMessage;
  if (err?.code === "ECONNABORTED") {
    return "That took too long. Please try again.";
  }
  return fallback;
}

export const portalService = {
  listOrganisations: async (): Promise<PortalOrganisation[]> => {
    const response = await publicApi.get<{ data: PortalOrganisation[] }>(
      "/portal/organisations",
    );
    return response.data.data;
  },

  createSession: async (organisationId: string): Promise<PortalSession> => {
    const response = await publicApi.post<PortalSession>("/portal/sessions", {
      organisation_id: organisationId,
    });
    return response.data;
  },

  getSession: async (sessionId: string): Promise<PortalSession> => {
    const response = await publicApi.get<PortalSession>(
      `/portal/sessions/${sessionId}`,
    );
    return response.data;
  },

  sendMessage: async (
    sessionId: string,
    message: string,
  ): Promise<PortalSession> => {
    const response = await publicApi.post<PortalSession>(
      `/portal/sessions/${sessionId}/message`,
      { message },
    );
    return response.data;
  },
};
