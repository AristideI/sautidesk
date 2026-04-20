// eslint-disable @typescript-eslint/no-unsafe-assignment

import axios from "axios";

import { BACKEND_URL, JWT_STORAGE_KEY } from "../config";

const strapi = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 10000,
});

strapi.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem(JWT_STORAGE_KEY);

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Error getting JWT token from localStorage:", error);
    }

    return config;
  },
  (error) => Promise.reject(error as Error),
);

export default strapi;
