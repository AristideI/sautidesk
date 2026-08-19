import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeftRight,
  BarChart2,
  BookOpen,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Inbox,
  LayoutList,
  ListChecks,
  Lock,
  Mail,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingUp,
  UserX,
  Users,
  Eye,
} from "lucide-react";

import { API } from "~/api";
import { Button } from "~/components/ui/button";

import type {
  AgentStat,
  DepartmentStat,
  PitfallTicket,
} from "~/types/dashboard";

export function meta() {
  return [{ title: "Sautidesk | Dashboard" }];
}

// ── KPI Card ──────────────────────────────────────────────────────────────────

function KpiCard({
  label,
  value,
  icon: Icon,
  color,
  iconBg,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  iconBg: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-start justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <span
          className={`flex size-8 items-center justify-center rounded-full ${iconBg}`}
        >
          <Icon className={`size-4 ${color}`} />
        </span>
      </div>
      <p className={`mt-3 text-4xl font-bold ${color}`}>{value}</p>
      <p className="mt-2 text-xs text-gray-400">
        {value === 0
          ? "No tickets today"
          : `${value} ticket${value !== 1 ? "s" : ""} today`}
      </p>
    </div>
  );
}

// ── KPI Skeleton ──────────────────────────────────────────────────────────────

function KpiSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="h-4 w-20 rounded bg-gray-200 dark:bg-gray-700" />
      <div className="mt-3 h-10 w-12 rounded bg-gray-200 dark:bg-gray-700" />
      <div className="mt-2 h-3 w-24 rounded bg-gray-200 dark:bg-gray-700" />
    </div>
  );
}

// ── Pro Badge ─────────────────────────────────────────────────────────────────

function ProBadge() {
  return (
    <span className="flex items-center gap-1 rounded border border-gray-200 px-1.5 py-0.5 text-[10px] font-medium text-gray-400 dark:border-gray-600">
      <Lock className="size-3" />
      Pro
    </span>
  );
}

// ── Pro Locked Content ────────────────────────────────────────────────────────

function ProLockedContent({ description }: { description: string }) {
  const bars = [35, 50, 42, 65, 48, 58, 72];
  return (
    <div className="flex flex-col items-center gap-3 py-2 text-center">
      <div className="flex w-full items-end gap-1.5 px-2" aria-hidden>
        {bars.map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded-sm ${i === bars.length - 1 ? "bg-[#334192]" : "bg-gray-200 dark:bg-gray-700"}`}
            style={{ height: `${h}px` }}
          />
        ))}
      </div>
      <p className="px-2 text-xs leading-relaxed text-gray-400">
        {description}
      </p>
      <Button variant="outline" size="sm" className="mt-1 text-xs">
        Upgrade to unlock
      </Button>
    </div>
  );
}

// ── KB Category Row ───────────────────────────────────────────────────────────

function KbCategoryRow({ name, count }: { name: string; count: number }) {
  return (
    <div className="flex items-center justify-between rounded border border-gray-100 px-3 py-2 text-sm dark:border-gray-700">
      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
        <LayoutList className="size-4 text-gray-400" />
        {name}
      </div>
      <span className="text-xs text-gray-400">{count} articles</span>
    </div>
  );
}

// ── Quick Overview Row ────────────────────────────────────────────────────────

function QuickOverviewRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor: string;
}) {
  return (
    <div className="flex items-center justify-between rounded border border-gray-100 px-3 py-2.5 text-sm dark:border-gray-700">
      <span className="text-gray-600 dark:text-gray-400">{label}</span>
      <span className={`font-semibold ${valueColor}`}>{value}</span>
    </div>
  );
}

// ── Priority Badge ────────────────────────────────────────────────────────────

const PRIORITY_BADGE: Record<string, string> = {
  urgent: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  medium:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
};

function PriorityBadge({ priority }: { priority: string | null }) {
  const key = (priority ?? "").toLowerCase();
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
        PRIORITY_BADGE[key] ??
        "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
      }`}
    >
      {priority ?? "none"}
    </span>
  );
}

// ── Pitfall Card ──────────────────────────────────────────────────────────────

function PitfallCard({
  title,
  icon: Icon,
  tickets,
  color,
  iconBg,
  loading,
}: {
  title: string;
  icon: React.ElementType;
  tickets: PitfallTicket[];
  color: string;
  iconBg: string;
  loading: boolean;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
          <Icon className={`size-4 ${color}`} />
          {title}
        </div>
        <span
          className={`flex size-7 items-center justify-center rounded-full text-sm font-bold ${iconBg} ${color}`}
        >
          {loading ? "—" : tickets.length}
        </span>
      </div>
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-8 animate-pulse rounded bg-gray-100 dark:bg-gray-700"
            />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <p className="py-4 text-center text-xs text-gray-400 dark:text-gray-500">
          No issues — looking good
        </p>
      ) : (
        <ul className="max-h-44 space-y-1.5 overflow-y-auto">
          {tickets.slice(0, 6).map((t) => (
            <li
              key={t.id}
              className="flex items-center gap-2 rounded border border-gray-100 px-2.5 py-1.5 dark:border-gray-700"
            >
              <PriorityBadge priority={t.priority} />
              <span className="flex-1 truncate text-xs text-gray-700 dark:text-gray-300">
                {t.subject ?? `Ticket #${t.id}`}
              </span>
            </li>
          ))}
          {tickets.length > 6 && (
            <li className="px-2.5 text-xs text-gray-400 dark:text-gray-500">
              +{tickets.length - 6} more
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

// ── Score Bar ─────────────────────────────────────────────────────────────────

function ScoreBar({ value }: { value: number }) {
  const pct = Math.min(100, Math.max(0, value));
  const color =
    pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-400" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-8 text-right text-xs text-gray-500">
        {Math.round(pct)}%
      </span>
    </div>
  );
}

// ── Agent Row ─────────────────────────────────────────────────────────────────

function AgentRow({ agent }: { agent: AgentStat }) {
  return (
    <tr className="border-t border-gray-100 text-sm hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/30">
      <td className="px-4 py-3">
        <p className="font-medium text-gray-900 dark:text-white">
          {agent.username ?? "—"}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {agent.email ?? ""}
        </p>
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {agent.total_assigned}
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {agent.resolved}
      </td>
      <td className="w-36 px-4 py-3">
        <ScoreBar value={agent.resolution_rate} />
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {agent.sla_first_response_met}
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {agent.sla_resolution_met}
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {agent.avg_resolution_hours != null
          ? `${agent.avg_resolution_hours.toFixed(1)}h`
          : "—"}
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {agent.total_reopens}
      </td>
    </tr>
  );
}

// ── Department Row ────────────────────────────────────────────────────────────

function DepartmentRow({ dept }: { dept: DepartmentStat }) {
  return (
    <tr className="border-t border-gray-100 text-sm hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/30">
      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
        {dept.name ?? "—"}
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {dept.total_tickets}
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {dept.resolved}
      </td>
      <td className="w-36 px-4 py-3">
        <ScoreBar value={dept.resolution_rate} />
      </td>
      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
        {dept.avg_resolution_hours != null
          ? `${dept.avg_resolution_hours.toFixed(1)}h`
          : "—"}
      </td>
      <td className="w-36 px-4 py-3">
        {dept.sla_compliance_rate != null ? (
          <ScoreBar value={dept.sla_compliance_rate} />
        ) : (
          <span className="text-xs text-gray-400">—</span>
        )}
      </td>
    </tr>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: () => API.dashboardService.getOverview(),
    staleTime: 60_000,
  });

  const { data: sla } = useQuery({
    queryKey: ["dashboard-sla"],
    queryFn: () => API.dashboardService.getSla(),
    staleTime: 60_000,
  });

  const { data: pitfalls, isLoading: pitfallsLoading } = useQuery({
    queryKey: ["dashboard-pitfalls"],
    queryFn: () => API.dashboardService.getPitfalls(),
    staleTime: 60_000,
  });

  const { data: agents, isLoading: agentsLoading } = useQuery({
    queryKey: ["dashboard-agents"],
    queryFn: () => API.dashboardService.getAgents(),
    staleTime: 60_000,
  });

  const openCount =
    overview?.by_state.find((s) => s.key?.toLowerCase() === "open")?.count ?? 0;
  const pendingCount =
    overview?.by_state.find((s) => s.key?.toLowerCase() === "pending")?.count ??
    0;
  const unresolvedCount =
    overview?.by_state
      .filter(
        (s) =>
          s.key?.toLowerCase() !== "resolved" &&
          s.key?.toLowerCase() !== "closed",
      )
      .reduce((sum, s) => sum + s.count, 0) ?? 0;
  const unassignedCount = pitfalls?.unassigned.length ?? 0;

  const avgResponseMins = sla?.first_response.avg_minutes;
  const avgResponseDisplay =
    avgResponseMins !== undefined && avgResponseMins !== null
      ? avgResponseMins < 60
        ? `${Math.round(avgResponseMins)}m`
        : `${(avgResponseMins / 60).toFixed(1)}h`
      : "—";
  const resolutionRate = sla?.resolution.compliance_rate;
  const resolutionDisplay =
    resolutionRate !== undefined ? `${resolutionRate.toFixed(0)}%` : "—";

  const kpiLoading = overviewLoading || pitfallsLoading;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">
            Tickets
          </h1>
          <button className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700">
            <Users className="size-3.5 text-gray-400" />
            All Sales Agents
            <ChevronDown className="size-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <Eye className="size-4" />
            All Agents
          </button>
          <button className="flex size-8 items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700">
            <Pencil className="size-4" />
          </button>
          <Button
            size="sm"
            className="bg-[#334192] text-xs text-white hover:bg-[#2a3478]"
          >
            Ticket Activities
          </Button>
        </div>
      </div>

      <div className="space-y-4 p-6">
        {/* ── KPI Row ── */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {kpiLoading ? (
            Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
          ) : (
            <>
              <KpiCard
                label="Unresolved"
                value={unresolvedCount}
                icon={AlertCircle}
                color="text-violet-600"
                iconBg="bg-violet-50 dark:bg-violet-900/20"
              />
              <KpiCard
                label="Open"
                value={openCount}
                icon={Inbox}
                color="text-blue-500"
                iconBg="bg-blue-50 dark:bg-blue-900/20"
              />
              <KpiCard
                label="Pending"
                value={pendingCount}
                icon={Clock}
                color="text-amber-500"
                iconBg="bg-amber-50 dark:bg-amber-900/20"
              />
              <KpiCard
                label="Unassigned"
                value={unassignedCount}
                icon={UserX}
                color="text-red-500"
                iconBg="bg-red-50 dark:bg-red-900/20"
              />
            </>
          )}
        </div>

        {/* ── Process Pitfalls ── */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <AlertCircle className="size-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Process Pitfalls
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <PitfallCard
              title="Stale Open Tickets"
              icon={Clock}
              tickets={pitfalls?.stale_open ?? []}
              color="text-amber-500"
              iconBg="bg-amber-50 dark:bg-amber-900/20"
              loading={pitfallsLoading}
            />
            <PitfallCard
              title="High Reopen Rate"
              icon={RefreshCw}
              tickets={pitfalls?.high_reopen ?? []}
              color="text-orange-500"
              iconBg="bg-orange-50 dark:bg-orange-900/20"
              loading={pitfallsLoading}
            />
            <PitfallCard
              title="Excessive Transfers"
              icon={ArrowLeftRight}
              tickets={pitfalls?.excessive_transfers ?? []}
              color="text-violet-500"
              iconBg="bg-violet-50 dark:bg-violet-900/20"
              loading={pitfallsLoading}
            />
          </div>
        </div>

        {/* ── Middle Row ── */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Left 2/3: Knowledge Base + Email/Portal */}
          <div className="space-y-4 lg:col-span-2">
            {/* Knowledge Base */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                  <BookOpen className="size-4 text-[#334192]" />
                  Knowledge Base
                </div>
                <Button
                  size="sm"
                  className="gap-1 bg-[#334192] text-xs text-white hover:bg-[#2a3478]"
                >
                  <Plus className="size-3.5" />
                  Create New Article
                </Button>
              </div>
              <div className="flex gap-4">
                <div className="flex flex-col gap-3">
                  <div className="flex w-24 flex-col items-center justify-center rounded-lg border border-gray-200 p-4 text-center dark:border-gray-700">
                    <p className="text-2xl font-bold text-[#334192]">9</p>
                    <p className="mt-0.5 text-xs text-gray-500">Articles</p>
                  </div>
                  <div className="flex w-24 flex-col items-center justify-center rounded-lg border border-gray-200 p-4 text-center dark:border-gray-700">
                    <p className="text-2xl font-bold text-[#334192]">3</p>
                    <p className="mt-0.5 text-xs text-gray-500">Categories</p>
                  </div>
                </div>
                <div className="flex-1 space-y-2">
                  <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Categories
                  </p>
                  <KbCategoryRow name="General" count={4} />
                  <KbCategoryRow name="FAQ" count={3} />
                  <KbCategoryRow name="Billing" count={2} />
                </div>
              </div>
            </div>

            {/* Email + Portal */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-3 flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                  <Mail className="size-4 text-[#334192]" />
                  Primary Support Email
                </div>
                <div className="mb-3 flex items-center gap-1.5">
                  <span className="rounded border border-gray-200 px-2 py-1 font-mono text-xs text-gray-600 dark:border-gray-700 dark:text-gray-400">
                    support@sautidesk.com
                  </span>
                  <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    <Copy className="size-3.5" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-gray-400">
                  Emails sent here are automatically converted into tickets. Set
                  up a custom email in settings.
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-3 flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                  <Globe className="size-4 text-[#334192]" />
                  Support Portal
                </div>
                <div className="mb-3 flex items-center gap-1.5">
                  <span className="flex items-center gap-1 rounded border border-gray-200 px-2 py-1 font-mono text-xs text-[#334192] dark:border-gray-700">
                    sautidesk.io/support
                    <ExternalLink className="size-3" />
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-gray-400">
                  An online portal for customers to log tickets, browse
                  articles, and manage requests.
                </p>
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* Tasks To Do */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                  <ListChecks className="size-4 text-[#334192]" />
                  Tasks To Do
                </div>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                  Pro Plan
                </span>
              </div>
              <div className="flex flex-col items-center gap-3 py-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
                  <Lock className="size-5 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Organize and track your support tasks
                </p>
                <Button
                  size="sm"
                  className="gap-1 bg-[#334192] text-xs text-white hover:bg-[#2a3478]"
                >
                  <Sparkles className="size-3.5" />
                  Upgrade to unlock
                </Button>
              </div>
            </div>

            {/* Quick Overview */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-4 flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                <BarChart2 className="size-4 text-[#334192]" />
                Quick Overview
              </div>
              <div className="space-y-2">
                <QuickOverviewRow
                  label="Resolution Rate"
                  value={resolutionDisplay}
                  valueColor="text-green-500"
                />
                <QuickOverviewRow
                  label="Avg Response Time"
                  value={avgResponseDisplay}
                  valueColor="text-blue-500"
                />
                <QuickOverviewRow
                  label="Customer Satisfaction"
                  value="—"
                  valueColor="text-amber-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Agent Performance ── */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-2 border-b border-gray-200 px-5 py-4 dark:border-gray-700">
            <TrendingUp className="text-primary size-4" />
            <h2 className="font-semibold text-gray-800 dark:text-white">
              Agent Performance
            </h2>
          </div>
          {agentsLoading ? (
            <div className="space-y-2 p-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-10 animate-pulse rounded bg-gray-100 dark:bg-gray-700"
                />
              ))}
            </div>
          ) : !agents?.agents.length ? (
            <p className="p-5 text-center text-sm text-gray-400 dark:text-gray-500">
              No agent data available
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-left dark:bg-gray-700/40">
                    {[
                      "Agent",
                      "Assigned",
                      "Resolved",
                      "Resolution Rate",
                      "SLA FR Met",
                      "SLA Res Met",
                      "Avg Time",
                      "Reopens",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {agents.agents.map((a, i) => (
                    <AgentRow key={i} agent={a} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Department Performance ── */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center gap-2 border-b border-gray-200 px-5 py-4 dark:border-gray-700">
            <Users className="text-primary size-4" />
            <h2 className="font-semibold text-gray-800 dark:text-white">
              Department Performance
            </h2>
          </div>
          {agentsLoading ? (
            <div className="space-y-2 p-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-10 animate-pulse rounded bg-gray-100 dark:bg-gray-700"
                />
              ))}
            </div>
          ) : !agents?.departments.length ? (
            <p className="p-5 text-center text-sm text-gray-400 dark:text-gray-500">
              No department data available
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-left dark:bg-gray-700/40">
                    {[
                      "Department",
                      "Total",
                      "Resolved",
                      "Resolution Rate",
                      "Avg Time",
                      "SLA Compliance",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {agents.departments.map((d, i) => (
                    <DepartmentRow key={i} dept={d} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Bottom Row (Pro locked) ── */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[
            {
              icon: Clock,
              title: "Average Times",
              description:
                "Track first response, resolution, and handle time across your team. Upgrade to access.",
            },
            {
              icon: Inbox,
              title: "Tickets By Status",
              description:
                "Visualize ticket volume and distribution across all statuses. Upgrade to access.",
            },
            {
              icon: MessageSquare,
              title: "Surveys",
              description:
                "Collect and analyze customer satisfaction scores from closed tickets. Upgrade to access.",
            },
          ].map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
                  <Icon className="size-4 text-[#334192]" />
                  {title}
                </div>
                <ProBadge />
              </div>
              <ProLockedContent description={description} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
