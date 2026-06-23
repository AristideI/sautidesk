import { ChevronDown, Info } from "lucide-react";
import { useState } from "react";

import { cn } from "~/helper/cn";
import { TicketState, type ITicket } from "~/types/ticket";

import type { ViewKey } from "~/types/enums";

const VIEWS: { key: ViewKey; label: string; info?: true }[] = [
  { key: "all", label: "All Tickets" },
  { key: "my_open_pending", label: "My Open and Pending" },
  { key: "unassigned", label: "Unassigned" },
  { key: "watching", label: "Tickets I'm Watching" },
  { key: "unresolved", label: "All Unresolved" },
  { key: "archived", label: "Archived", info: true },
  { key: "spam", label: "Spam" },
  { key: "trash", label: "Trash" },
];

export default function ViewsSidebar({
  tickets,
  activeView,
  onViewChange,
}: {
  tickets: ITicket[];
  activeView: ViewKey;
  onViewChange: (v: ViewKey) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);

  const counts: Record<ViewKey, number> = {
    all: tickets.length,
    my_open_pending: tickets.filter(
      (t) => t.state === TicketState.OPEN || t.state === TicketState.PENDING,
    ).length,
    unassigned: tickets.filter((t) => !t.ownedBy).length,
    watching: 0,
    unresolved: tickets.filter(
      (t) => t.state !== TicketState.RESOLVED && t.state !== TicketState.CLOSED,
    ).length,
    archived: 0,
    spam: 0,
    trash: 0,
  };

  return (
    <aside className="flex w-52 shrink-0 flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="flex items-center gap-1.5 px-3 py-2.5 text-sm font-semibold tracking-wide text-gray-600 uppercase hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-900"
      >
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 transition-transform",
            collapsed && "-rotate-90",
          )}
        />
        Views
      </button>

      {!collapsed && (
        <ul className="flex flex-col py-1">
          {VIEWS.map((view) => {
            const isActive = view.key === activeView;
            return (
              <li key={view.key}>
                <button
                  type="button"
                  onClick={() => onViewChange(view.key)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-1.5 text-xs transition-colors",
                    isActive
                      ? "text-primary font-semibold"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-900",
                  )}
                >
                  <span className="flex items-center gap-1">
                    {view.label}
                    {view.info && (
                      <Info className="size-3 text-gray-400" aria-hidden />
                    )}
                  </span>
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      isActive ? "text-primary font-bold" : "text-gray-400",
                    )}
                  >
                    {counts[view.key]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
