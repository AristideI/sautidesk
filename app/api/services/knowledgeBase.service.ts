import strapi from "../instance";

import type { IKnowledgeBase } from "~/types/knowledgeBase";

function unwrapList(data: unknown): IKnowledgeBase[] {
  if (Array.isArray(data)) return data as IKnowledgeBase[];
  if (
    data &&
    typeof data === "object" &&
    "data" in data &&
    Array.isArray((data as { data: unknown }).data)
  ) {
    return (data as { data: IKnowledgeBase[] }).data;
  }
  return [];
}

function unwrapOne(data: unknown): IKnowledgeBase | null {
  if (data && typeof data === "object" && "data" in data) {
    return (data as { data: IKnowledgeBase }).data ?? null;
  }
  if (data && typeof data === "object" && "id" in data) {
    return data as IKnowledgeBase;
  }
  return null;
}

export type CreateKnowledgeBaseInput = {
  title: string;
  content: string;
  state: string;
  tags?: string;
  organisation: string;
};

export const knowledgeBaseService = {
  async create(input: CreateKnowledgeBaseInput): Promise<IKnowledgeBase> {
    const response = await strapi.post<unknown>("/knowledge-bases", {
      data: input,
    });
    const result = unwrapOne(response.data);
    if (!result) throw new Error("Failed to create article.");
    return result;
  },

  async getKnowledgeBase(organisationId: string): Promise<IKnowledgeBase[]> {
    const response = await strapi.get<unknown>("/knowledge-bases", {
      params: {
        populate: "*",
        "filters[organisation][documentId][$eq]": organisationId,
      },
    });

    return unwrapList(response.data);
  },

  async getOne(documentId: string): Promise<IKnowledgeBase | null> {
    const response = await strapi.get<unknown>(
      `/knowledge-bases/${documentId}`,
      { params: { populate: "*" } },
    );
    return unwrapOne(response.data);
  },
};
