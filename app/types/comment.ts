import type { User } from "./models/backendUser";
import type { IAttachment } from "./note";

export type Relationship = {
  id: number;
  documentId: string;
};

export interface IComment {
  id: number;
  documentId: string;
  content: string;
  ticket: Relationship;
  knowledgeBase: Relationship;
  author: User;
  attachments: IAttachment[];
}
