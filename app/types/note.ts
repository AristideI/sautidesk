import type { Relationship } from "./comment";
import type { User } from "./models/backendUser";

export interface IAttachment {
  id: string;
  filename: string;
  url: string;
}

export interface INote {
  id: string;
  documentId: string;
  content: string;
  ticket: Relationship;
  author: User;
  type: NoteType;
  attachments: IAttachment[];
}

enum NoteType {
  INTERNAL = "INTERNAL",
  EXTERNAL = "EXTERNAL",
  PRIVATE = "PRIVATE",
  SYSTEM = "SYSTEM",
}
