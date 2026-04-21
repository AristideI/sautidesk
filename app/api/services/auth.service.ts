import strapi from "../instance";

import type { User } from "~/types/models/backendUser";

export type LoginResponse = {
  jwt: string;
  user: User;
};

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await strapi.post<LoginResponse>(
      "/auth/local",
      {
        identifier: email,
        password,
      },
      {
        params: { populate: "profile,role" },
      },
    );
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await strapi.get<User>("/users/me", {
      params: { populate: "profile,role" },
    });
    return response.data;
  },
};
