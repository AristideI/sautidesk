import type { ChatMessage } from "./chatbot";

export interface PortalOrganisation {
  documentId: string;
  name: string;
  slug: string;
  industry: string | null;
  description: string | null;
}

export interface PortalCustomer {
  full_name: string | null;
  email: string | null;
  phone: string | null;
}

export interface PortalSession {
  id: string;
  user_id: string;
  kind: string;
  organisation_id: string;
  organisation_name: string | null;
  customer: PortalCustomer;
  messages: ChatMessage[];
  ticket_id: number | null;
  ticket_document_id: string | null;
  ticket_reference: string | null;
  created_at: string;
  updated_at: string;
}
