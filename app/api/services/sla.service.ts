import strapi from "../instance";

import type { ISLA } from "~/types/sla";

function unwrapList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (
    data &&
    typeof data === "object" &&
    "data" in data &&
    Array.isArray((data as { data: unknown }).data)
  ) {
    const rows = (data as { data: unknown[] }).data;
    return rows.map((row: unknown): T => {
      if (
        row &&
        typeof row === "object" &&
        "attributes" in row &&
        "id" in row
      ) {
        const item = row as { id: number; attributes: T };
        return { id: item.id, ...item.attributes };
      }
      return row as T;
    });
  }
  return [];
}

export const slaService = {
  async getSLAByOrganisation(orgDocumentId: string): Promise<ISLA[]> {
    const params: Record<string, string> = {
      populate: "*",
      "filters[organisation][documentId][$eq]": orgDocumentId,
    };

    const response = await strapi.get<unknown>("/slas", { params });
    return unwrapList<ISLA>(response.data);
  },
};
