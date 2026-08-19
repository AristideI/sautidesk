import strapi from "../instance";

import type {
  AgentsMetrics,
  OverviewMetrics,
  PitfallMetrics,
  SlaMetrics,
} from "~/types/dashboard";

export const dashboardService = {
  async getOverview(): Promise<OverviewMetrics> {
    const response = await strapi.get<OverviewMetrics>("/metrics/overview");
    return response.data;
  },

  async getSla(): Promise<SlaMetrics> {
    const response = await strapi.get<SlaMetrics>("/metrics/sla");
    return response.data;
  },

  async getPitfalls(): Promise<PitfallMetrics> {
    const response = await strapi.get<PitfallMetrics>("/metrics/pitfalls");
    return response.data;
  },

  async getAgents(): Promise<AgentsMetrics> {
    const response = await strapi.get<AgentsMetrics>("/metrics/agents");
    return response.data;
  },
};
