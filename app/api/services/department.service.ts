import strapi from "../instance";

import type { Department } from "~/types/models/department";

export type ListDepartmentsOptions = {
  status?: "all" | "suspended" | "deleted";
};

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

function buildStateParams(
  status: ListDepartmentsOptions["status"],
): Record<string, string> | undefined {
  if (!status || status === "all") return undefined;
  if (status === "suspended") return { "filters[state][$eq]": "suspended" };
  if (status === "deleted") return { "filters[state][$eq]": "inactive" };
  return undefined;
}

function matchesOrganisation(
  d: Department,
  organisationDocumentId: string,
): boolean {
  const org = d.organisation;
  if (!org) return false;
  if (org.documentId === organisationDocumentId) return true;
  return String(org.id ?? "") === String(organisationDocumentId);
}

export const departmentService = {
  /**
   * Lists departments. If your Strapi schema uses different filters for
   * archived/removed rows, adjust `buildStateParams` or this path.
   */
  async getDepartments(
    options?: ListDepartmentsOptions,
  ): Promise<Department[]> {
    const stateParams = buildStateParams(options?.status);
    const params: Record<string, string> = {
      populate: "*",
      ...(stateParams ?? {}),
    };

    const response = await strapi.get<unknown>("/departments", { params });
    return unwrapList<Department>(response.data);
  },

  /**
   * Departments belonging to the given organisation (Strapi filter + client fallback).
   */
  async getDepartmentsByOrganisation(
    organisationDocumentId: string,
    options?: ListDepartmentsOptions,
  ): Promise<Department[]> {
    const stateParams = buildStateParams(options?.status);
    const params: Record<string, string> = {
      populate: "*",
      ...(stateParams ?? {}),
      "filters[organisation][documentId][$eq]": organisationDocumentId,
    };

    try {
      const response = await strapi.get<unknown>("/departments", { params });
      const list = unwrapList<Department>(response.data);
      if (list.length > 0) return list;
    } catch {
      /* fall through to unfiltered list */
    }

    const all = await this.getDepartments(options);
    const filtered = all.filter((d) =>
      matchesOrganisation(d, organisationDocumentId),
    );
    return filtered;
  },
};
