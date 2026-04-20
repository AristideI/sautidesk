import type { RoleType } from "./enums";

export interface Role {
  id: number;
  documentId: string;
  name: string;
  description: string;
  type: RoleType;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  nb_users: number;
}
