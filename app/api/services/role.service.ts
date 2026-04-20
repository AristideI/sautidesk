import strapi from "../instance";

import type { Role } from "../../types/role.type";

type GetRolesResponse = { roles: Role[] } | Role[];

export const roleService = {
  getRoles: async (): Promise<Role[]> => {
    const response = await strapi.get<GetRolesResponse>(
      "/users-permissions/roles",
    );
    const data = response.data;
    return Array.isArray(data) ? data : (data?.roles ?? []);
  },
};
