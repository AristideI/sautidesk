import type { IActivity } from "./activity";
import type { IComment } from "./comment";
import type { User } from "./models/backendUser";

export interface IKnowledgeBase {
  id: number;
  documentId: string;
  title: string;
  content: JSON[];
  author: User;
  comments: IComment[];
  activities: IActivity[];
  state: KnowledgeBaseState;
  tags: string;
  createdAt: string;
  updatedAt: string;
}

enum KnowledgeBaseState {
  Published = "published",
  Draft = "draft",
  Archived = "archived",
}
