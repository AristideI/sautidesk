/**
 * Strapi department collection — align fields with your CMS if they differ.
 */
export type Department = {
  id: number;
  documentId?: string;
  name: string;
  description?: string | null;
  /** Mirrors user state when your API exposes it; adjust if you use different fields. */
  state?: "active" | "inactive" | "suspended";
  createdAt?: string;
  updatedAt?: string;
};
