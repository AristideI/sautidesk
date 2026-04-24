import type { Relationship } from "./comment";
import type { User } from "./models/backendUser";

export interface IActivity {
  id: string;
  documentId: string;
  content: string;
  type: ActivityType;
  user: User;
  knowledgeBase?: Relationship;
  ticket?: Relationship;
  createdAt: string;
  updatedAt: string;
}

enum ActivityType {
  TICKET = "TICKET",
  KNOWLEDGEBASE = "KNOWLEDGEBASE",
  FORUM = "FORUM",
  COMMENT = "COMMENT",
  REPLY = "REPLY",
  MENTION = "MENTION",
  NOTE_ADDED = "NOTE_ADDED",
  COMMENT_ADDED = "COMMENT_ADDED",
}
