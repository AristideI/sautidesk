import type { IComment, Relationship } from "./comment";
import type { BackendContact } from "./contact";
import type { User } from "./models/backendUser";
import type { Department } from "./models/department";
import type { INote } from "./note";
import type { ISLA } from "./sla";
import type { ITicketActivity } from "./ticketActivity";
import type { IHistoryEntry } from "./ticketDepartmentHistory";

export interface ITicket {
  id: string;
  documentId: string;
  Subject: string;
  description: string;
  transcription: string | null;
  state: TicketState;
  priority: TicketPriority;
  channel: TicketChannel;
  tags: string;
  slaFirstResponseDueAt: Date | null;
  slaResolutionDueAt: Date | null;
  slaFirstResponseMetAt: Date | null;
  slaResolvedAt: Date | null;
  resolvedAt: Date | null;
  closedAt: Date | null;
  resolvedBy: User | null;
  closedBy: User | null;
  ownedBy: User | null;
  type: TicketType;
  reopenedCount: number;
  recording: { url: string } | null;
  organisation: Relationship & { name?: string };
  contact: BackendContact | null;
  department: Department;
  slaPolicy: ISLA;
  history: IHistoryEntry[];
  comments: IComment[];
  notes: INote[];
  ticketActivities: ITicketActivity[];
  cc: string;
  similarTickets: { id: number; documentId: string; Subject: string }[];
  createdAt: string;
  updatedAt: string;
}

export enum TicketState {
  OPEN = "open",
  PENDING = "pending",
  ON_HOLD = "on_hold",
  IN_PROGRESS = "in_progress",
  RESOLVED = "resolved",
  CLOSED = "closed",
}

export enum TicketPriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  URGENT = "urgent",
}

export enum TicketChannel {
  EMAIL = "email",
  SMS = "sms",
  VOICE = "voice",
  CHAT = "chat",
  WEB = "web",
  API = "api",
}

export enum TicketType {
  INCIDENT = "INCIDENT",
  QUESTION = "QUESTION",
  REQUEST = "REQUEST",
  PROBLEM = "PROBLEM",
  SUGGESTION = "SUGGESTION",
  CHANGE = "CHANGE",
  OTHER = "OTHER",
}
