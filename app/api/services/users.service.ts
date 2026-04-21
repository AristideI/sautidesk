import strapi from "../instance";

import { roleService } from "./role.service";

import type { RoleType } from "~/types/enums";
import type { User } from "~/types/models/backendUser";

export type ListUsersByRoleOptions = {
  /** Filters `User.state` when listing teams views. */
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
    return (data as { data: T[] }).data;
  }
  return [];
}

function buildStateParams(
  status: ListUsersByRoleOptions["status"],
): Record<string, string> | undefined {
  if (!status || status === "all") return undefined;
  if (status === "suspended") return { "filters[state][$eq]": "suspended" };
  if (status === "deleted") return { "filters[state][$eq]": "inactive" };
  return undefined;
}

export const usersService = {
  /**
   * Lists users with the given Strapi role `type`, optionally filtered by `state`
   * (teams tabs: all / suspended / deleted mapping to inactive for deleted).
   */
  async getUsersByRoleType(
    roleType: RoleType,
    options?: ListUsersByRoleOptions,
  ): Promise<User[]> {
    const roles = await roleService.getRoles();
    const role = roles.find((r) => r.type === roleType);
    if (!role) {
      console.warn(`usersService: no role with type "${roleType}"`);
      return [];
    }

    const stateParams = buildStateParams(options?.status);
    const params: Record<string, string | number> = {
      "filters[role][id][$eq]": role.id,
      populate: "*",
      ...(stateParams ?? {}),
    };

    const response = await strapi.get<unknown>("/users", { params });
    return unwrapList<User>(response.data);
  },
};
