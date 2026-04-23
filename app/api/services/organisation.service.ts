import {
  Organisation,
  type BackendOrganisation,
} from "~/types/models/backendOrganisation";

import strapi from "../instance";

function unwrapOne(data: unknown): unknown {
  if (data && typeof data === "object" && "data" in data) {
    const inner = (data as { data: unknown }).data;
    if (
      inner &&
      typeof inner === "object" &&
      "attributes" in inner &&
      inner !== null
    ) {
      const o = inner as {
        id: unknown;
        documentId?: unknown;
        attributes: Record<string, unknown>;
      };
      return { id: o.id, documentId: o.documentId, ...o.attributes };
    }
    return inner;
  }
  return data;
}

function toDate(value: unknown): Date {
  if (value instanceof Date) return value;
  if (typeof value === "string" || typeof value === "number") {
    return new Date(value);
  }
  return new Date(NaN);
}

function toBackendOrganisation(
  raw: Record<string, unknown>,
): BackendOrganisation {
  return {
    id: Number(raw.id),
    documentId: String(raw.documentId ?? raw.id),
    name: String(raw.name ?? ""),
    slug: String(raw.slug ?? ""),
    description: String(raw.description ?? ""),
    organisation_status:
      raw.organisation_status as BackendOrganisation["organisation_status"],
    subscription_plan:
      raw.subscription_plan as BackendOrganisation["subscription_plan"],
    trial_ends_at: toDate(raw.trial_ends_at),
    trial_status: raw.trial_status as BackendOrganisation["trial_status"],
    subscription_ends_at: toDate(raw.subscription_ends_at),
    subscription_status:
      raw.subscription_status as BackendOrganisation["subscription_status"],
    createdAt: toDate(raw.createdAt),
    updatedAt: toDate(raw.updatedAt),
  };
}

export const organisationService = {
  /**
   * Loads a full organisation from Strapi by `documentId` (Strapi 5) or `id`.
   */
  getOrganisation: async (documentId: string): Promise<Organisation> => {
    if (!documentId) {
      throw new Error(
        "organisationService.getOrganisation: documentId is required",
      );
    }
    const response = await strapi.get<unknown>(
      `/organisations/${encodeURIComponent(documentId)}`,
      { params: { populate: "*" } },
    );
    const raw = unwrapOne(response.data) as Record<string, unknown> | null;
    if (!raw || typeof raw !== "object") {
      throw new Error("organisationService.getOrganisation: empty response");
    }
    return new Organisation(toBackendOrganisation(raw));
  },
};
