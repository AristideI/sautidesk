export interface CountByKey {
  key: string | null;
  count: number;
}

export interface OverviewMetrics {
  total: number;
  by_state: CountByKey[];
  by_priority: CountByKey[];
  by_channel: CountByKey[];
  by_type: CountByKey[];
  by_department: CountByKey[];
}

export interface SlaSection {
  total_with_sla: number;
  met: number;
  breached: number;
  compliance_rate: number;
  avg_minutes: number | null;
}

export interface SlaMetrics {
  first_response: SlaSection;
  resolution: SlaSection;
  breaches_by_priority: CountByKey[];
  breaches_by_department: CountByKey[];
}

export interface PitfallTicket {
  id: number;
  document_id: string | null;
  subject: string | null;
  state: string | null;
  priority: string | null;
  reopened_count: number | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface PitfallMetrics {
  unassigned: PitfallTicket[];
  stale_open: PitfallTicket[];
  high_reopen: PitfallTicket[];
  excessive_transfers: PitfallTicket[];
}

export interface AgentStat {
  username: string | null;
  email: string | null;
  total_assigned: number;
  resolved: number;
  resolution_rate: number;
  sla_first_response_met: number;
  sla_resolution_met: number;
  avg_resolution_hours: number | null;
  total_reopens: number;
}

export interface DepartmentStat {
  name: string | null;
  total_tickets: number;
  resolved: number;
  resolution_rate: number;
  avg_resolution_hours: number | null;
  sla_compliance_rate: number | null;
}

export interface AgentsMetrics {
  agents: AgentStat[];
  departments: DepartmentStat[];
}
