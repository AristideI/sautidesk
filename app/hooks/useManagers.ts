import { RoleType } from "~/types/enums";

import { useUsersByRole, type TeamUserStatus } from "./useUsersByRole";

export type { TeamUserStatus };

export function useManagers(status: TeamUserStatus) {
  return useUsersByRole(RoleType.DEPARTMENT_MANAGER, status);
}
