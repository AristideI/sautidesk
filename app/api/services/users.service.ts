import { isAxiosError } from "axios";

import strapi from "../instance";

import { roleService } from "./role.service";

import type { RoleType } from "~/types/enums";
import type { User } from "~/types/models/backendUser";

export type ListUsersByRoleOptions = {
  /** Filters `User.state` when listing teams views. */
  status?: "all" | "suspended" | "deleted";
  /** Only return users belonging to this organisation (documentId). */
  organisationId?: string;
  /** Only return users belonging to this department (documentId). */
  departmentDocumentId?: string;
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

function unwrapOneUser(data: unknown): User {
  if (!data || typeof data !== "object")
    throw new Error("Empty user response from API");
  const root = "data" in data ? (data as { data: unknown }).data : data;
  if (!root || typeof root !== "object")
    throw new Error("Invalid user response");
  if (
    "attributes" in (root as object) &&
    root &&
    typeof root === "object" &&
    "id" in root
  ) {
    const item = root as { id: number; attributes: Record<string, unknown> };
    return { id: item.id, ...item.attributes } as User;
  }
  return root as User;
}

export type CreateAgentInput = {
  email: string;
  /** Display name; Strapi `username` (e.g. combined first + last in the form). */
  username: string;
  phone: string;
  password: string;
  roleId: string;
  /** Organisation entity id (as required by `POST /add_user`). */
  organisationId: string | number;
  /** Department entity id. */
  departmentId: number;
};

function toStrapiUserPayload(input: CreateAgentInput): Record<string, unknown> {
  return {
    username: input.username.trim() || input.email,
    email: input.email,
    password: input.password,
    phone: input.phone,
    role: input.roleId,
    organisation: input.organisationId,
    department: input.departmentId,
  };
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
    if (options?.organisationId) {
      params["filters[organisation][documentId][$eq]"] = options.organisationId;
    }
    if (options?.departmentDocumentId) {
      params["filters[department][documentId][$eq]"] =
        options.departmentDocumentId;
    }

    const response = await strapi.get<unknown>("/users", { params });
    return unwrapList<User>(response.data);
  },

  /**
   * Creates a user via the custom `POST /add_user` route (served under `/api` from `BACKEND_URL`).
   */
  async createAgent(input: CreateAgentInput): Promise<User> {
    const body = toStrapiUserPayload(input);
    try {
      const response = await strapi.post<unknown>("/add_user", body, {
        params: { populate: "*" },
      });
      return unwrapOneUser(response.data);
    } catch (err) {
      if (isAxiosError(err) && err.response?.data) {
        const d = err.response.data as { error?: { message?: string } };
        const msg = d.error?.message;
        if (msg) throw new Error(msg);
      }
      throw err;
    }
  },
};
