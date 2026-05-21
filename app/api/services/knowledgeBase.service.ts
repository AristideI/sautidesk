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

export const knowledgeBaseService = {
  async getKnowledgeBase(organisationId: string): Promise<IKnowledgeBase[]> {
    const response = await strapi.get<unknown>("/knowledge-bases", {
      params: {
        populate: "*",
        "filters[organisation][documentId][$eq]": organisationId,
      },
    });

    return unwrapList(response.data);
  },
};
