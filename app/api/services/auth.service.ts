import strapi from "../instance";

export const authService = {
  login: async (email: string, password: string) => {
    const response = await strapi.post("/auth/local", {
      identifier: email,
      password,
    });
    return response.data;
  },
};
