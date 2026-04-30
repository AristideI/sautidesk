import type { Relationship } from "./comment";
import type { TicketPriority } from "./ticket";

export interface ISLA {
  id: string;
  documentId: string;
  organisation: Relationship;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SlaTimeTarget {
  priority: TicketPriority;
  responseTime: number;
  resolutionTime: number;
  responceTimeUnit: "mins" | "hours" | "days";
  resolutionTimeUnit: "mins" | "hours" | "days";
  responseReminder: SlaRule;
  resolutionReminder: SlaRule;
  resolutionEscalation: SlaRule;
  responseEscalation: SlaRule;
}

export interface SlaRule {
  time: number;
  unit: "mins" | "hours" | "days";
  recipients: string;
}
