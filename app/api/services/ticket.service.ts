import { isAxiosError } from "axios";

import strapi from "../instance";

import type {
  ITicket,
  TicketChannel,
  TicketPriority,
  TicketState,
  TicketType,
} from "~/types/ticket";

export type TicketSearchQuery = {
  search?: string;
  status?: string;
  priority?: string;
  channel?: string;
  type?: string;
  assignedTo?: string;
  contacts?: string;
  company?: string;
  updatedBy?: string;
  closedBy?: string;
  notifiedAgents?: string;
  group?: string;
  tags?: string;
  slaTimer?: string;
  createdAfter?: string;
  dueBefore?: string;
  dueAfter?: string;
  firstResponseOverdue?: boolean;
  firstResponseBefore?: string;
};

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
  async getTicketsByOrganisation(
    orgDocumentId: string,
    query: TicketSearchQuery = {},
  ): Promise<ITicket[]> {
    const params: Record<string, string> = {
      populate: "*",
      "filters[organisation][documentId][$eq]": orgDocumentId,
    };

    if (query.search) {
      params["filters[$or][0][Subject][$containsi]"] = query.search;
      params["filters[$or][1][description][$containsi]"] = query.search;
    }
    if (query.status) {
      params["filters[state][$eq]"] = query.status;
    }
    if (query.priority) {
      params["filters[priority][$eq]"] = query.priority;
    }
    if (query.channel) {
      params["filters[channel][$eq]"] = query.channel;
    }
    if (query.type) {
      params["filters[type][$eq]"] = query.type;
    }
    if (query.assignedTo) {
      params["filters[ownedBy][documentId][$eq]"] = query.assignedTo;
    }
    if (query.contacts) {
      params["filters[contact][documentId][$eq]"] = query.contacts;
    }
    if (query.company) {
      params["filters[organisation][name][$containsi]"] = query.company;
    }
    if (query.updatedBy) {
      params["filters[updatedBy][documentId][$eq]"] = query.updatedBy;
    }
    if (query.closedBy) {
      params["filters[closedBy][documentId][$eq]"] = query.closedBy;
    }
    if (query.group) {
      params["filters[department][documentId][$eq]"] = query.group;
    }
    if (query.tags) {
      params["filters[tags][$containsi]"] = query.tags;
    }
    if (query.slaTimer) {
      params["filters[slaPolicy][documentId][$eq]"] = query.slaTimer;
    }
    if (query.createdAfter) {
      params["filters[createdAt][$gte]"] = query.createdAfter;
    }
    if (query.dueBefore) {
      params["filters[slaResolutionDueAt][$lt]"] = query.dueBefore;
    }
    if (query.dueAfter) {
      params["filters[slaResolutionDueAt][$gte]"] = query.dueAfter;
    }
    if (query.firstResponseOverdue) {
      params["filters[slaFirstResponseDueAt][$lt]"] = new Date().toISOString();
    }
    if (query.firstResponseBefore) {
      params["filters[slaFirstResponseDueAt][$lte]"] =
        query.firstResponseBefore;
    }

    const response = await strapi.get<unknown>("/tickets", { params });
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
