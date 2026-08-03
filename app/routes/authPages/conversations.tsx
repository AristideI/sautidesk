import { MessageSquare, Plus, Search, Send, User } from "lucide-react";
import { useRef, useState } from "react";

import { cn } from "~/helper/cn";

export function meta() {
  return [{ title: "Sautidesk | Conversations" }];
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  sender: "agent" | "contact";
  senderName: string;
  content: string;
  timestamp: string;
}

interface Conversation {
  id: string;
  contactName: string;
  contactInitials: string;
  subject: string;
  preview: string;
  timestamp: string;
  unread: number;
  messages: Message[];
}

// ── Dummy data ─────────────────────────────────────────────────────────────────

const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: "c1",
    contactName: "Alice Mwangi",
    contactInitials: "AM",
    subject: "Issue with invoice #4821",
    preview: "I haven't received the updated invoice yet.",
    timestamp: "10:32 AM",
    unread: 2,
    messages: [
      {
        id: "m1",
        sender: "contact",
        senderName: "Alice Mwangi",
        content:
          "Hello, I wanted to follow up on invoice #4821. It was supposed to be resent last week.",
        timestamp: "10:15 AM",
      },
      {
        id: "m2",
        sender: "agent",
        senderName: "You",
        content:
          "Hi Alice, thanks for reaching out. Let me check on that for you right away.",
        timestamp: "10:18 AM",
      },
      {
        id: "m3",
        sender: "contact",
        senderName: "Alice Mwangi",
        content: "I haven't received the updated invoice yet.",
        timestamp: "10:32 AM",
      },
    ],
  },
  {
    id: "c2",
    contactName: "James Oduya",
    contactInitials: "JO",
    subject: "Password reset not working",
    preview: "The link expired before I could use it.",
    timestamp: "Yesterday",
    unread: 0,
    messages: [
      {
        id: "m1",
        sender: "contact",
        senderName: "James Oduya",
        content:
          "I tried resetting my password but the link seems to have expired.",
        timestamp: "Yesterday, 3:40 PM",
      },
      {
        id: "m2",
        sender: "agent",
        senderName: "You",
        content:
          "I'm sorry about that, James. I'll generate a new reset link for you manually.",
        timestamp: "Yesterday, 3:55 PM",
      },
      {
        id: "m3",
        sender: "contact",
        senderName: "James Oduya",
        content: "The link expired before I could use it.",
        timestamp: "Yesterday, 4:10 PM",
      },
    ],
  },
  {
    id: "c3",
    contactName: "Fatima Diallo",
    contactInitials: "FD",
    subject: "Onboarding walkthrough request",
    preview: "Would Tuesday at 2 PM work for you?",
    timestamp: "Mon",
    unread: 0,
    messages: [
      {
        id: "m1",
        sender: "contact",
        senderName: "Fatima Diallo",
        content:
          "Hi! I just signed up and would love a walkthrough of the platform.",
        timestamp: "Mon, 9:00 AM",
      },
      {
        id: "m2",
        sender: "agent",
        senderName: "You",
        content:
          "Great to have you on board, Fatima! We can schedule a live walkthrough — what time works best?",
        timestamp: "Mon, 9:15 AM",
      },
      {
        id: "m3",
        sender: "contact",
        senderName: "Fatima Diallo",
        content: "Would Tuesday at 2 PM work for you?",
        timestamp: "Mon, 9:20 AM",
      },
    ],
  },
  {
    id: "c4",
    contactName: "David Kamau",
    contactInitials: "DK",
    subject: "Double charge on last statement",
    preview: "I was charged twice for the Pro plan.",
    timestamp: "Jul 22",
    unread: 1,
    messages: [
      {
        id: "m1",
        sender: "contact",
        senderName: "David Kamau",
        content:
          "I noticed a double charge on my statement for the Pro plan subscription.",
        timestamp: "Jul 22, 11:00 AM",
      },
      {
        id: "m2",
        sender: "contact",
        senderName: "David Kamau",
        content: "I was charged twice for the Pro plan.",
        timestamp: "Jul 22, 11:02 AM",
      },
    ],
  },
];

// ── Small shared components ────────────────────────────────────────────────────

function ContactAvatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      className={cn(
        "bg-primary/10 text-primary flex shrink-0 items-center justify-center rounded-full font-medium",
        size === "sm" ? "size-8 text-xs" : "size-9 text-sm",
      )}
    >
      {initials}
    </div>
  );
}

// ── Aside: conversation list item ─────────────────────────────────────────────

function ConversationItem({
  conversation,
  isActive,
  onClick,
}: {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 border-b border-gray-100 px-4 py-3 text-left transition-colors dark:border-white/5",
        isActive
          ? "bg-primary/8 dark:bg-primary/10"
          : "hover:bg-gray-50 dark:hover:bg-white/5",
      )}
    >
      <ContactAvatar initials={conversation.contactInitials} size="sm" />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-sm",
              isActive
                ? "font-semibold text-gray-900 dark:text-white"
                : "font-medium text-gray-800 dark:text-gray-200",
            )}
          >
            {conversation.contactName}
          </span>
          <span className="shrink-0 text-[11px] text-gray-400 dark:text-gray-500">
            {conversation.timestamp}
          </span>
        </div>
        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
          {conversation.subject}
        </p>
        <p className="truncate text-xs text-gray-400 dark:text-gray-500">
          {conversation.preview}
        </p>
      </div>

      {conversation.unread > 0 && (
        <span className="bg-primary mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white">
          {conversation.unread}
        </span>
      )}
    </button>
  );
}

// ── Message bubble ─────────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }) {
  const isAgent = message.sender === "agent";
  const initials = message.senderName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={cn("flex items-end gap-2.5", isAgent && "flex-row-reverse")}
    >
      {isAgent ? (
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-500 dark:bg-white/10 dark:text-gray-300">
          <User className="size-3.5" />
        </div>
      ) : (
        <div className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
          {initials}
        </div>
      )}

      <div
        className={cn(
          "max-w-[62%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isAgent
            ? "bg-primary rounded-br-sm text-white"
            : "rounded-bl-sm bg-gray-100 text-gray-900 dark:bg-white/10 dark:text-white",
        )}
      >
        <p>{message.content}</p>
        <p
          className={cn(
            "mt-1 text-right text-[11px]",
            isAgent ? "text-white/60" : "text-gray-400 dark:text-gray-500",
          )}
        >
          {message.timestamp}
        </p>
      </div>
    </div>
  );
}

// ── Empty / placeholder states ─────────────────────────────────────────────────

function NoSelectionState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5">
        <MessageSquare className="size-6 text-gray-400 dark:text-gray-500" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          No conversation selected
        </p>
        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
          Select one from the list or start a new conversation.
        </p>
      </div>
    </div>
  );
}

function NewConversationEmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <div className="bg-primary/10 flex size-14 items-center justify-center rounded-full">
        <Plus className="text-primary size-6" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Start a new conversation
        </p>
        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
          Type your message below to begin.
        </p>
      </div>
    </div>
  );
}

function EmptyMessagesState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5">
        <MessageSquare className="size-6 text-gray-300 dark:text-gray-600" />
      </div>
      <p className="text-xs text-gray-400 dark:text-gray-500">
        No messages yet in this conversation.
      </p>
    </div>
  );
}

// ── Composer ──────────────────────────────────────────────────────────────────

function Composer({
  placeholder,
  onSend,
}: {
  placeholder: string;
  onSend: (content: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleSend() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setDraft("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleInput(e: React.FormEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }

  return (
    <div className="border-t border-gray-200 p-4 dark:border-white/10">
      <div className="focus-within:border-primary/40 focus-within:ring-primary/15 flex items-end gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 transition-shadow focus-within:ring-2 dark:border-white/10 dark:bg-white/5">
        <textarea
          ref={textareaRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={placeholder}
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none dark:text-white dark:placeholder-gray-500"
          style={{ maxHeight: 128 }}
        />
        <button
          onClick={handleSend}
          disabled={!draft.trim()}
          className="bg-primary flex size-8 shrink-0 items-center justify-center rounded-lg text-white transition-opacity disabled:opacity-35"
        >
          <Send className="size-3.5" />
        </button>
      </div>
      <p className="mt-1.5 text-right text-[11px] text-gray-400 dark:text-gray-500">
        Enter to send · Shift + Enter for new line
      </p>
    </div>
  );
}

// ── Message thread (right panel) ──────────────────────────────────────────────

function MessageThread({
  conversation,
  isNew,
  onSend,
}: {
  conversation: Conversation | null;
  isNew: boolean;
  onSend: (content: string) => void;
}) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Thread header — only for existing conversations */}
      {!isNew && conversation && (
        <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-3.5 dark:border-white/10">
          <ContactAvatar initials={conversation.contactInitials} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
              {conversation.contactName}
            </p>
            <p className="truncate text-xs text-gray-400 dark:text-gray-500">
              {conversation.subject}
            </p>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        {isNew ? (
          <NewConversationEmptyState />
        ) : conversation && conversation.messages.length > 0 ? (
          <>
            {conversation.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </>
        ) : (
          <EmptyMessagesState />
        )}
      </div>

      {/* Composer */}
      <Composer
        placeholder={
          isNew ? "Write your first message…" : "Reply to this conversation…"
        }
        onSend={onSend}
      />
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Conversations() {
  const [conversations, setConversations] =
    useState<Conversation[]>(SEED_CONVERSATIONS);
  const [selectedId, setSelectedId] = useState<string | null>(
    SEED_CONVERSATIONS[0].id,
  );
  const [isNewMode, setIsNewMode] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = conversations.filter(
    (c) =>
      c.contactName.toLowerCase().includes(search.toLowerCase()) ||
      c.subject.toLowerCase().includes(search.toLowerCase()),
  );

  const selectedConversation = isNewMode
    ? null
    : (conversations.find((c) => c.id === selectedId) ?? null);

  function handleSelect(id: string) {
    setIsNewMode(false);
    setSelectedId(id);
  }

  function handleNew() {
    setIsNewMode(true);
    setSelectedId(null);
  }

  function handleSend(content: string) {
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (isNewMode) {
      const newConv: Conversation = {
        id: `c${Date.now()}`,
        contactName: "New Contact",
        contactInitials: "NC",
        subject: content.slice(0, 48),
        preview: content,
        timestamp: "Just now",
        unread: 0,
        messages: [
          {
            id: `m${Date.now()}`,
            sender: "agent",
            senderName: "You",
            content,
            timestamp: now,
          },
        ],
      };
      setConversations((prev) => [newConv, ...prev]);
      setSelectedId(newConv.id);
      setIsNewMode(false);
      return;
    }

    if (!selectedId) return;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === selectedId
          ? {
              ...c,
              preview: content,
              timestamp: "Just now",
              messages: [
                ...c.messages,
                {
                  id: `m${Date.now()}`,
                  sender: "agent" as const,
                  senderName: "You",
                  content,
                  timestamp: now,
                },
              ],
            }
          : c,
      ),
    );
  }

  return (
    <div className="flex h-full flex-1 overflow-hidden">
      {/* ── Aside ─────────────────────────────────────────────────────────── */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-gray-200 bg-white dark:border-white/10 dark:bg-gray-900">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3.5 dark:border-white/10">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
            Conversations
          </h2>
          <button
            onClick={handleNew}
            title="New conversation"
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
              isNewMode
                ? "bg-primary text-white"
                : "bg-primary/10 text-primary hover:bg-primary/20",
            )}
          >
            <Plus className="size-3.5" />
            New
          </button>
        </div>

        {/* Search */}
        <div className="border-b border-gray-200 p-3 dark:border-white/10">
          <div className="focus-within:border-primary/40 focus-within:ring-primary/15 flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 focus-within:ring-2 dark:border-white/10 dark:bg-white/5">
            <Search className="size-3.5 shrink-0 text-gray-400 dark:text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations…"
              className="w-full bg-transparent text-xs text-gray-700 placeholder-gray-400 outline-none dark:text-gray-300 dark:placeholder-gray-500"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-xs text-gray-400 dark:text-gray-500">
              No conversations match your search.
            </p>
          ) : (
            filtered.map((c) => (
              <ConversationItem
                key={c.id}
                conversation={c}
                isActive={!isNewMode && c.id === selectedId}
                onClick={() => handleSelect(c.id)}
              />
            ))
          )}
        </div>
      </aside>

      {/* ── Main area ─────────────────────────────────────────────────────── */}
      <main className="flex flex-1 flex-col overflow-hidden bg-white dark:bg-gray-950">
        {!isNewMode && !selectedConversation ? (
          <NoSelectionState />
        ) : (
          <MessageThread
            conversation={selectedConversation}
            isNew={isNewMode}
            onSend={handleSend}
          />
        )}
      </main>
    </div>
  );
}
