import { Bot, Plus, Search, Send, Sparkles, Trash2, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { chatbotService } from "~/api/services/chatbot.service";
import { MarkdownMessage } from "~/components/ui/MarkdownMessage";
import { cn } from "~/helper/cn";

import type { ChatMessage, ChatSession } from "~/types/chatbot";

export function meta() {
  return [{ title: "Sautidesk | AI Chat" }];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatSessionTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 86_400_000)
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  if (diff < 172_800_000) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

/** Flattens Markdown to plain text for the one-line sidebar preview. */
function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ") // fenced code blocks
    .replace(/`([^`]*)`/g, "$1") // inline code
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images → alt text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links → label
    .replace(/^\s{0,3}#{1,6}\s+/gm, "") // ATX headings
    .replace(/^\s{0,3}>\s?/gm, "") // blockquotes
    .replace(/^\s{0,3}([-*_])\s*(?:\1\s*){2,}$/gm, " ") // thematic breaks
    .replace(/^\s*[-*+]\s+/gm, "") // bullet markers
    .replace(/^\s*\d+\.\s+/gm, "") // ordered markers
    .replace(/(\*\*|__)(.*?)\1/g, "$2") // bold
    .replace(/(\*|_)(.*?)\1/g, "$2") // italic
    .replace(/~~(.*?)~~/g, "$1") // strikethrough
    .replace(/\|/g, " ") // table pipes
    .replace(/\s+/g, " ")
    .trim();
}

function sessionPreview(session: ChatSession): string {
  const last = session.messages[session.messages.length - 1];
  if (!last) return "No messages yet";
  return stripMarkdown(last.content).slice(0, 60) || "No messages yet";
}

// ── Session list item ─────────────────────────────────────────────────────────

function SessionItem({
  session,
  isActive,
  onClick,
  onDelete,
}: {
  session: ChatSession;
  isActive: boolean;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group flex w-full items-start gap-3 border-b border-gray-100 px-4 py-3 text-left transition-colors dark:border-white/5",
        isActive
          ? "bg-primary/8 dark:bg-primary/10"
          : "hover:bg-gray-50 dark:hover:bg-white/5",
      )}
    >
      <div className="bg-primary/10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg">
        <Sparkles className="text-primary size-3.5" />
      </div>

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
            {session.title ?? "New chat"}
          </span>
          <span className="shrink-0 text-[11px] text-gray-400 dark:text-gray-500">
            {formatSessionTime(session.updated_at)}
          </span>
        </div>
        <p className="mt-0.5 truncate text-xs text-gray-400 dark:text-gray-500">
          {sessionPreview(session)}
        </p>
      </div>

      <button
        onClick={onDelete}
        className="ml-1 hidden shrink-0 rounded p-0.5 text-gray-400 transition-colors group-hover:flex hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400"
        title="Delete chat"
      >
        <Trash2 className="size-3.5" />
      </button>
    </button>
  );
}

// ── Message bubble ─────────────────────────────────────────────────────────────

function MessageBubble({
  message,
}: {
  message: ChatMessage & { _optimistic?: boolean };
}) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex items-end gap-2.5", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full",
          isUser
            ? "bg-gray-200 text-gray-500 dark:bg-white/10 dark:text-gray-300"
            : "bg-primary/10 text-primary",
        )}
      >
        {isUser ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
      </div>

      <div
        className={cn(
          "max-w-[68%] min-w-0 rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary rounded-br-sm text-white"
            : "rounded-bl-sm bg-gray-100 text-gray-900 dark:bg-white/10 dark:text-white",
          message._optimistic && "opacity-60",
        )}
      >
        <MarkdownMessage content={message.content} isUser={isUser} />
        <p
          className={cn(
            "mt-1 text-right text-[11px]",
            isUser ? "text-white/60" : "text-gray-400 dark:text-gray-500",
          )}
        >
          {message._optimistic ? "Sending…" : formatTime(message.created_at)}
        </p>
      </div>
    </div>
  );
}

// ── Typing indicator ──────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5">
      <div className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full">
        <Bot className="size-3.5" />
      </div>
      <div className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3 dark:bg-white/10">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 animate-bounce rounded-full bg-gray-400 dark:bg-gray-500"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Empty states ──────────────────────────────────────────────────────────────

function NoSelectionState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5">
        <Bot className="size-6 text-gray-400 dark:text-gray-500" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          No chat selected
        </p>
        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
          Pick a previous chat or start a new one.
        </p>
      </div>
    </div>
  );
}

function NewChatEmptyState({
  onSuggestion,
}: {
  onSuggestion: (text: string) => void;
}) {
  const suggestions = [
    "Summarise open tickets by priority",
    "Draft a reply to a customer complaint",
    "Which tickets are at risk of breaching SLA?",
  ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
      <div className="bg-primary/10 flex size-14 items-center justify-center rounded-full">
        <Sparkles className="text-primary size-6" />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
          What can I help you with?
        </p>
        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
          Ask anything about your tickets, contacts, or team.
        </p>
      </div>
      <div className="flex w-full max-w-sm flex-col gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onSuggestion(s)}
            className="hover:border-primary/40 hover:bg-primary/5 hover:text-primary dark:hover:text-primary rounded-lg border border-gray-200 px-4 py-2.5 text-left text-xs text-gray-600 transition-colors dark:border-white/10 dark:text-gray-400"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Composer ──────────────────────────────────────────────────────────────────

function Composer({
  placeholder,
  disabled,
  onSend,
}: {
  placeholder: string;
  disabled: boolean;
  onSend: (content: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function submit() {
    const trimmed = draft.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setDraft("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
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
          disabled={disabled}
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none disabled:cursor-not-allowed dark:text-white dark:placeholder-gray-500"
          style={{ maxHeight: 128 }}
        />
        <button
          onClick={submit}
          disabled={!draft.trim() || disabled}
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

// ── Chat thread ───────────────────────────────────────────────────────────────

function ChatThread({
  session,
  isNew,
  isSending,
  onSend,
}: {
  session: ChatSession | null;
  isNew: boolean;
  isSending: boolean;
  onSend: (content: string) => void;
}) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages.length, isSending]);

  const messages = session?.messages ?? [];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {!isNew && session && (
        <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-3.5 dark:border-white/10">
          <div className="bg-primary/10 flex size-8 shrink-0 items-center justify-center rounded-lg">
            <Sparkles className="text-primary size-4" />
          </div>
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
            {session.title ?? "New chat"}
          </p>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        {isNew ? (
          <NewChatEmptyState onSuggestion={onSend} />
        ) : messages.length > 0 ? (
          <>
            {messages.map((msg, i) => (
              <MessageBubble key={i} message={msg} />
            ))}
            {isSending && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
            <Bot className="size-6 text-gray-300 dark:text-gray-600" />
            <p className="text-xs text-gray-400 dark:text-gray-500">
              No messages yet.
            </p>
          </div>
        )}
      </div>

      <Composer
        placeholder={isNew ? "Ask me anything…" : "Continue the conversation…"}
        disabled={isSending}
        onSend={onSend}
      />
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Ai() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [search, setSearch] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load sessions on mount
  useEffect(() => {
    chatbotService
      .listSessions()
      .then((data) => {
        setSessions(data);
        if (data.length > 0) setSelectedId(data[0].id);
      })
      .catch(() => setError("Failed to load chat history."))
      .finally(() => setIsLoadingSessions(false));
  }, []);

  const filtered = sessions.filter((s) => {
    const q = search.toLowerCase();
    return (
      (s.title ?? "").toLowerCase().includes(q) ||
      sessionPreview(s).toLowerCase().includes(q)
    );
  });

  const selectedSession = isNewMode
    ? null
    : (sessions.find((s) => s.id === selectedId) ?? null);

  function handleSelect(id: string) {
    setIsNewMode(false);
    setSelectedId(id);
    setError(null);
  }

  function handleNew() {
    setIsNewMode(true);
    setSelectedId(null);
    setError(null);
  }

  async function handleSend(content: string) {
    setError(null);
    setIsSending(true);

    try {
      if (isNewMode) {
        // 1. Create a new session in MongoDB via backend
        const newSession = await chatbotService.createSession(
          content.slice(0, 48),
        );

        // 2. Send the first message using the generated session ID
        const updated = await chatbotService.sendMessage(
          newSession.id,
          content,
        );

        setSessions((prev) => [updated, ...prev]);
        setSelectedId(updated.id);
        setIsNewMode(false);
      } else {
        if (!selectedId) return;

        // Send message to existing session
        const updated = await chatbotService.sendMessage(selectedId, content);

        setSessions((prev) =>
          prev.map((s) => (s.id === selectedId ? updated : s)),
        );
      }
    } catch {
      setError("Failed to send message. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  async function handleDelete(e: React.MouseEvent, sessionId: string) {
    e.stopPropagation();
    try {
      await chatbotService.deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (selectedId === sessionId) {
        setSelectedId(null);
        setIsNewMode(false);
      }
    } catch {
      setError("Failed to delete chat.");
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full overflow-hidden">
      {/* ── Aside ─────────────────────────────────────────────────────────── */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-gray-200 bg-white dark:border-white/10 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3.5 dark:border-white/10">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
            AI Chat
          </h2>
          <button
            onClick={handleNew}
            title="New chat"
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

        <div className="border-b border-gray-200 p-3 dark:border-white/10">
          <div className="focus-within:border-primary/40 focus-within:ring-primary/15 flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 focus-within:ring-2 dark:border-white/10 dark:bg-white/5">
            <Search className="size-3.5 shrink-0 text-gray-400 dark:text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chats…"
              className="w-full bg-transparent text-xs text-gray-700 placeholder-gray-400 outline-none dark:text-gray-300 dark:placeholder-gray-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoadingSessions ? (
            <div className="flex flex-col gap-2 p-3">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-lg bg-gray-100 dark:bg-white/5"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-xs text-gray-400 dark:text-gray-500">
              {sessions.length === 0
                ? "No chats yet. Start a new one!"
                : "No chats match your search."}
            </p>
          ) : (
            filtered.map((s) => (
              <SessionItem
                key={s.id}
                session={s}
                isActive={!isNewMode && s.id === selectedId}
                onClick={() => handleSelect(s.id)}
                onDelete={(e) => handleDelete(e, s.id)}
              />
            ))
          )}
        </div>
      </aside>

      {/* ── Main area ─────────────────────────────────────────────────────── */}
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-gray-950">
        {error && (
          <div className="border-b border-red-100 bg-red-50 px-5 py-2.5 text-xs text-red-600 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400">
            {error}
          </div>
        )}

        {!isNewMode && !selectedSession ? (
          <NoSelectionState />
        ) : (
          <ChatThread
            session={selectedSession}
            isNew={isNewMode}
            isSending={isSending}
            onSend={handleSend}
          />
        )}
      </main>
    </div>
  );
}
