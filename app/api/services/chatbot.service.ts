import strapi from "../instance";

import type {
  ChatSession,
  CreateSessionResponse,
  SendMessageResponse,
} from "~/types/chatbot";

export const chatbotService = {
  listSessions: async (): Promise<ChatSession[]> => {
    const response = await strapi.get<ChatSession[]>("/sessions");
    return response.data;
  },

  createSession: async (title?: string): Promise<CreateSessionResponse> => {
    const response = await strapi.post<CreateSessionResponse>("/sessions", {
      ...(title ? { title } : {}),
    });
    return response.data;
  },

  getSession: async (sessionId: string): Promise<ChatSession> => {
    const response = await strapi.get<ChatSession>(`/sessions/${sessionId}`);
    return response.data;
  },

  sendMessage: async (
    sessionId: string,
    message: string,
  ): Promise<SendMessageResponse> => {
    const response = await strapi.post<SendMessageResponse>(
      `/sessions/${sessionId}/message`,
      { message },
    );
    return response.data;
  },

  deleteSession: async (sessionId: string): Promise<void> => {
    await strapi.delete(`/sessions/${sessionId}`);
  },
};
