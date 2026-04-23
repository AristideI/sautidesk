import { isAxiosError } from "axios";

import {
  Contact as ContactClass,
  type BackendContact,
  type Contact,
} from "~/types/contact";

import strapi from "../instance";

export type CreateContactInput = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  organisation: number;
};

function unwrapList(data: unknown): Contact[] {
  if (Array.isArray(data)) {
    return (data as BackendContact[]).map((c) => new ContactClass(c));
  }
  if (
    data &&
    typeof data === "object" &&
    "data" in data &&
    Array.isArray((data as { data: unknown }).data)
  ) {
    return (data as { data: BackendContact[] }).data.map(
      (c) => new ContactClass(c),
    );
  }
  return [];
}

function unwrapOne(data: unknown): Contact {
  if (!data || typeof data !== "object")
    throw new Error("Empty contact response from API");
  const root = "data" in data ? (data as { data: unknown }).data : data;
  if (!root || typeof root !== "object")
    throw new Error("Invalid contact response");
  return new ContactClass(root as BackendContact);
}

function matchesOrganisation(
  contact: Contact,
  organisationDocumentId: string,
): boolean {
  const org = contact.organisation;
  if (!org) return false;
  if (org.documentID === organisationDocumentId) return true;
  return String(org.id ?? "") === String(organisationDocumentId);
}

export const contactService = {
  async getContacts(): Promise<Contact[]> {
    const response = await strapi.get<unknown>("/contacts", {
      params: { populate: "*" },
    });
    return unwrapList(response.data);
  },

  async getContactsByOrganisation(
    organisationDocumentId: string,
  ): Promise<Contact[]> {
    const params = {
      populate: "*",
      "filters[organisation][documentId][$eq]": organisationDocumentId,
    };

    try {
      const response = await strapi.get<unknown>("/contacts", { params });
      const list = unwrapList(response.data);
      if (list.length > 0) return list;
    } catch {
      /* fall through to unfiltered list */
    }

    const all = await this.getContacts();
    return all.filter((c) => matchesOrganisation(c, organisationDocumentId));
  },

  async createContact(input: CreateContactInput): Promise<Contact> {
    try {
      const response = await strapi.post<unknown>(
        "/contacts",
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
