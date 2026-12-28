import type { User } from "./models/backendUser";

export type TicketActivityType =
  | "CREATED"
  | "STATUS_CHANGED"
  | "PRIORITY_CHANGED"
  | "OWNER_CHANGED"
  | "DEPARTMENT_CHANGED"
  | "COMMENT_ADDED"
  | "NOTE_ADDED"
  | "ATTACHMENT_UPLOADED"
  | "SLA_STARTED"
  | "SLA_PAUSED"
  | "SLA_RESUMED"
  | "SLA_BREACHED"
  | "TAG_ADDED"
  | "TAG_REMOVED"
  | "CUSTOM_FIELD_UPDATED"
  | "MERGED"
  | "REOPENED"
  | "RESOLVED"
  | "CLOSED";

export interface ITicketActivityMetadata {
  field?: string;
  old?: unknown;
  new?: unknown;
  [key: string]: unknown;
}

export interface ITicketActivity {
  id: string;
  documentId: string;
  type: TicketActivityType;
  metadata: ITicketActivityMetadata;
  performedBy: User | null;
  createdAt: string;
  updatedAt: string;
}
