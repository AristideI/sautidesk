export enum OrganisationStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  PENDING = "pending",
  CANCELLED = "cancelled",
  EXPIRED = "expired",
}

export enum SubscriptionStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  PENDING = "pending",
  CANCELLED = "cancelled",
  EXPIRED = "expired",
}

export enum TrialStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  PENDING = "pending",
  CANCELLED = "cancelled",
  EXPIRED = "expired",
}

export enum SubscriptionPlan {
  FREE = "FREE",
  STARTER = "STARTER",
  PRO = "PRO",
  ENTERPRISE = "ENTERPRISE",
}

export enum RoleType {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
  DEPARTMENT_MANAGER = "department_manager",
  AGENT = "agent",
}

export type ViewKey =
  | "all"
  | "my_open_pending"
  | "unassigned"
  | "watching"
  | "unresolved"
  | "archived"
  | "spam"
  | "trash";
