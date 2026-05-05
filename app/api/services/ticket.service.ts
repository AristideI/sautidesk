import { isAxiosError } from "axios";

import strapi from "../instance";

import type {
  ITicket,
  TicketChannel,
  TicketPriority,
  TicketState,
  TicketType,
} from "~/types/ticket";

export type CreateTicketInput = {
  Subject: string;
  description: string;
  priority: TicketPriority;
  channel: TicketChannel;
  type: TicketType;
  state?: TicketState;
  contact: string;
  department?: string;
  organisation: string;
  slaPolicy?: string;
  tags?: string;
  cc?: string;
  ownedBy?: number;
};

function unwrapList(data: unknown): ITicket[] {
  if (Array.isArray(data)) return data as ITicket[];
  if (
    data &&
    typeof data === "object" &&
    "data" in data &&
    Array.isArray((data as { data: unknown }).data)
  ) {
    return (data as { data: ITicket[] }).data;
  }
  return [];
}

function unwrapOne(data: unknown): ITicket {
  if (!data || typeof data !== "object")
    throw new Error("Empty ticket response from API");
  const root = "data" in data ? (data as { data: unknown }).data : data;
  if (!root || typeof root !== "object")
    throw new Error("Invalid ticket response");
  return root as ITicket;
}

export const ticketService = {
  async getTicketsByOrganisation(orgDocumentId: string): Promise<ITicket[]> {
    const response = await strapi.get<unknown>("/tickets", {
      params: {
        populate: "*",
        "filters[organisation][documentId][$eq]": orgDocumentId,
      },
    });

    return unwrapList(response.data);
  },

  async getTicketByDocumentId(docId: string): Promise<ITicket> {
    const response = await strapi.get<unknown>(`/tickets/${docId}`, {
      params: { populate: "*" },
    });
    return unwrapOne(response.data);
  },

  async updateTicket(
    docId: string,
    input: Partial<CreateTicketInput>,
  ): Promise<ITicket> {
    try {
      const response = await strapi.put<unknown>(
        `/tickets/${docId}`,
        { data: input },
        { params: { populate: "*" } },
      );
      return unwrapOne(response.data);
    } catch (err) {
      if (isAxiosError(err) && err.response?.data) {
        const d = err.response.data as { error?: { message?: string } };
        const msg = d.error?.message;
        if (msg) throw new Error(msg);
      }
      throw err;
    }
  },

  async createTicket(input: CreateTicketInput): Promise<ITicket> {
    try {
      const response = await strapi.post<unknown>(
        "/tickets",
        { data: input },
        { params: { populate: "*" } },
      );
      return unwrapOne(response.data);
    } catch (err) {
      if (isAxiosError(err) && err.response?.data) {
        const d = err.response.data as { error?: { message?: string } };
        const msg = d.error?.message;
        if (msg) throw new Error(msg);
      }
      throw err;
    }
  },
};
