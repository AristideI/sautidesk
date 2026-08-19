/**
 * Axios instance for public, unauthenticated endpoints (the customer portal).
 *
 * Deliberately has NO JWT interceptor — a visitor has no token, and a logged-in
 * staff member browsing the portal must not have theirs attached either.
 * The long timeout accommodates AI agent turns, which involve tool calls.
 */

import axios from "axios";

import { BACKEND_URL } from "../config";

const publicApi = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 120000,
});

export default publicApi;
