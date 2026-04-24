export interface IHistoryEntry {
  id: string;
  departmentId: string;
  changedBy: string;
  timestamp: string;
  changeType: "created" | "updated" | "deleted";
  details: Record<string, string>;
}
