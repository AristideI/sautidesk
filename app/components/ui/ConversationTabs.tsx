import {
  ChevronDown,
  Edit2,
  Forward,
  MessageSquare,
  Pencil,
  Reply,
  Share2,
  UserPlus,
  Users,
} from "lucide-react";

import { cn } from "~/helper/cn";

import { Button } from "./button";

export type TabKey = "conversations" | "activities" | "approvals" | "assets";

export function ConversationTabs({
  active,
  onChange,
}: {
  active: TabKey;
  onChange: (t: TabKey) => void;
}) {
  const tabs: { key: TabKey; label: string; count?: number }[] = [
    { key: "conversations", label: "Conversations" },
    { key: "activities", label: "Activities" },
    { key: "approvals", label: "Approvals", count: 0 },
    { key: "assets", label: "Assets", count: 0 },
  ];

  return (
    <div className="flex shrink-0 items-center gap-6 border-b border-gray-200 px-4 dark:border-gray-800">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={cn(
            "pt-2.5 pb-2 text-sm font-medium transition-colors",
            active === tab.key
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-500 hover:text-gray-800 dark:text-gray-400",
          )}
        >
          {tab.label}
          {tab.count !== undefined && ` (${tab.count})`}
        </button>
      ))}
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

export function ActionBar() {
  return (
    <div className="flex shrink-0 items-center gap-1.5 border-b border-gray-200 bg-white px-4 py-2 dark:border-gray-800 dark:bg-gray-950">
      <Button
        variant="outline"
        size="sm"
        leftIcon={<Reply className="size-3.5" />}
      >
        Reply
      </Button>
      <Button
        variant="outline"
        size="sm"
        leftIcon={<Forward className="size-3.5" />}
      >
        Forward
      </Button>
      <Button
        variant="outline"
        size="sm"
        leftIcon={<Edit2 className="size-3.5" />}
      >
        Add Note
      </Button>
      <Button variant="ghost" size="sm">
        <Pencil className="size-3.5" />
      </Button>
      <Button variant="ghost" size="sm">
        <Share2 className="size-3.5" />
      </Button>
      <Button variant="ghost" size="sm">
        <MessageSquare className="size-3.5" />
      </Button>
      <Button variant="ghost" size="sm">
        <UserPlus className="size-3.5" />
      </Button>
      <Button variant="ghost" size="sm">
        <Users className="size-3.5" />
      </Button>
      <Button
        variant="outline"
        size="sm"
        rightIcon={<ChevronDown className="size-3.5" />}
      >
        More
      </Button>
    </div>
  );
}
