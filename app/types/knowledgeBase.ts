import type { IActivity } from "./activity";
import type { IComment, Relationship } from "./comment";
import type { User } from "./models/backendUser";

export interface IKnowledgeBase {
  id: number;
  documentId: string;
  title: string;
  content: string;
  author: User;
  organisation: Relationship;
  comments: IComment[];
  activities: IActivity[];
  state: KnowledgeBaseState;
  tags: string;
  createdAt: string;
  updatedAt: string;
}

export enum KnowledgeBaseState {
  Published = "published",
  Public = "PUBLIC",
  Draft = "draft",
  Archived = "archived",
}
