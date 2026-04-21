import { RoleType } from "~/types/enums";

import { useUsersByRole, type TeamUserStatus } from "./useUsersByRole";

export type { TeamUserStatus };

export function useAgents(status: TeamUserStatus) {
  return useUsersByRole(RoleType.AGENT, status);
}
