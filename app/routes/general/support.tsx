import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Building2,
  CheckCircle2,
  Loader2,
  Search,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  portalErrorMessage,
  portalService,
} from "~/api/services/portal.service";
import { MarkdownMessage } from "~/components/ui/MarkdownMessage";
import { cn } from "~/helper/cn";

import type { ChatMessage } from "~/types/chatbot";
import type { PortalOrganisation, PortalSession } from "~/types/portal";

export function meta() {
  return [
    { title: "Customer Support — SautiDesk" },
    {
      name: "description",
      content:
        "Get help from the SautiDesk support team. Describe your issue and we'll raise a ticket.",
    },
  ];
}

const SESSION_STORAGE_KEY = "sautidesk.portal.session";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

type OptimisticMessage = ChatMessage & { _optimistic?: boolean };

// ── Organisation picker ───────────────────────────────────────────────────────

function OrganisationPicker({
  onSelect,
  starting,
}: {
  onSelect: (org: PortalOrganisation) => void;
  starting: string | null;
}) {
  const [orgs, setOrgs] = useState<PortalOrganisation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await portalService.listOrganisations();
        if (!cancelled) {
          setOrgs(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            portalErrorMessage(
              err,
              "Could not load organisations. Please try again.",
            ),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const filtered = orgs.filter((o) => {
    const q = search.toLowerCase();
    return (
      o.name.toLowerCase().includes(q) ||
      (o.industry ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-10">
      <div className="mb-8 text-center">
        <div className="bg-primary/10 mx-auto mb-4 flex size-14 items-center justify-center rounded-full">
          <Sparkles className="text-primary size-6" />
        </div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
          How can we help?
        </h1>
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          Choose who you need support from, and our assistant will take it from
          there.
        </p>
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-17 animate-pulse rounded-xl bg-gray-100 dark:bg-white/5"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-8 text-center dark:border-red-500/20 dark:bg-red-500/10">
          <AlertCircle className="size-5 text-red-500" />
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              setError(null);
              setRetryCount((c) => c + 1);
            }}
            className="bg-primary rounded-lg px-4 py-2 text-xs font-medium text-white"
          >
            Try again
          </button>
        </div>
      ) : orgs.length === 0 ? (
        <div className="rounded-xl border border-gray-200 px-5 py-10 text-center dark:border-white/10">
          <Building2 className="mx-auto mb-3 size-6 text-gray-300 dark:text-gray-600" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No organisations are accepting support requests right now.
          </p>
        </div>
      ) : (
        <>
          {orgs.length > 5 && (
            <div className="focus-within:border-primary/40 focus-within:ring-primary/15 mb-4 flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 focus-within:ring-2 dark:border-white/10 dark:bg-white/5">
              <Search className="size-4 shrink-0 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search organisations…"
                className="w-full bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none dark:text-gray-300"
              />
            </div>
          )}

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">
              No organisations match your search.
            </p>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((org) => (
                <button
                  key={org.documentId}
                  onClick={() => onSelect(org)}
                  disabled={starting !== null}
                  className="hover:border-primary/40 hover:bg-primary/5 flex w-full items-center gap-3.5 rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-left transition-colors disabled:opacity-50 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-lg">
                    <Building2 className="text-primary size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                      {org.name}
                    </p>
                    {org.industry && (
                      <p className="truncate text-xs text-gray-400 dark:text-gray-500">
                        {org.industry}
                      </p>
                    )}
                  </div>
                  {starting === org.documentId && (
                    <Loader2 className="text-primary size-4 shrink-0 animate-spin" />
                  )}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── Message bubble ────────────────────────────────────────────────────────────

function Bubble({ message }: { message: OptimisticMessage }) {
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
          "max-w-[75%] min-w-0 rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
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

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5">
      <div className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full">
        <Bot className="size-3.5" />
      </div>
      <div className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3 dark:bg-white/10">
        <div className="flex gap-1">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="size-1.5 animate-bounce rounded-full bg-gray-400 dark:bg-gray-500"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Chat view ─────────────────────────────────────────────────────────────────

function ChatView({
  session,
  organisationName,
  onBack,
  onSessionUpdate,
}: {
  session: PortalSession;
  organisationName: string;
  onBack: () => void;
  onSessionUpdate: (s: PortalSession) => void;
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [pending, setPending] = useState<OptimisticMessage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const ticketCreated = Boolean(session.ticket_reference);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [session.messages.length, pending, sending]);

  async function handleSend() {
    const trimmed = draft.trim();
    if (!trimmed || sending) return;

    setDraft("");
    setError(null);
    setSending(true);
    setPending({
      role: "user",
      content: trimmed,
      created_at: new Date().toISOString(),
      _optimistic: true,
    });
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    try {
      const updated = await portalService.sendMessage(session.id, trimmed);
      onSessionUpdate(updated);
      setPending(null);
    } catch (err) {
      setPending(null);
      // Put the text back so the visitor does not lose what they typed.
      setDraft(trimmed);
      setError(
        portalErrorMessage(err, "Message failed to send. Please try again."),
      );
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  }

  return (
    <div className="mx-auto flex h-screen w-full max-w-3xl flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3.5 dark:border-white/10">
        <button
          onClick={onBack}
          title="Back to organisations"
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-white/5"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="bg-primary/10 flex size-8 shrink-0 items-center justify-center rounded-lg">
          <Sparkles className="text-primary size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
            {organisationName} Support
          </p>
          <p className="text-[11px] text-gray-400 dark:text-gray-500">
            {ticketCreated ? "Ticket raised" : "AI assistant"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
        {session.messages.map((msg, i) => (
          <Bubble key={`${msg.created_at}-${i}`} message={msg} />
        ))}
        {pending && <Bubble message={pending} />}
        {sending && <TypingIndicator />}

        {ticketCreated && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-5 text-center dark:border-green-500/20 dark:bg-green-500/10">
            <CheckCircle2 className="size-5 text-green-600 dark:text-green-400" />
            <div>
              <p className="text-sm font-medium text-green-800 dark:text-green-300">
                Ticket {session.ticket_reference} created
              </p>
              <p className="mt-1 text-xs text-green-700 dark:text-green-400">
                Our team will get back to you
                {session.customer.email ? ` at ${session.customer.email}` : ""}.
              </p>
            </div>
            <button
              onClick={onBack}
              className="rounded-lg border border-green-300 bg-white px-4 py-2 text-xs font-medium text-green-700 transition-colors hover:bg-green-50 dark:border-green-500/30 dark:bg-transparent dark:text-green-300"
            >
              Start another request
            </button>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mx-5 mb-2 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 dark:bg-red-500/10">
          <AlertCircle className="size-3.5 shrink-0 text-red-500" />
          <p className="text-xs text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {/* Composer */}
      <div className="border-t border-gray-200 p-4 dark:border-white/10">
        <div className="focus-within:border-primary/40 focus-within:ring-primary/15 flex items-end gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 focus-within:ring-2 dark:border-white/10 dark:bg-white/5">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
            }}
            placeholder={
              ticketCreated ? "Add anything else…" : "Describe your issue…"
            }
            rows={1}
            disabled={sending}
            className="flex-1 resize-none bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none disabled:opacity-60 dark:text-white"
            style={{ maxHeight: 128 }}
          />
          <button
            onClick={() => void handleSend()}
            disabled={!draft.trim() || sending}
            className="bg-primary flex size-8 shrink-0 items-center justify-center rounded-lg text-white transition-opacity disabled:opacity-35"
          >
            {sending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
          </button>
        </div>
        <p className="mt-1.5 text-center text-[11px] text-gray-400 dark:text-gray-500">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CustomerSupport() {
  const [session, setSession] = useState<PortalSession | null>(null);
  const [orgName, setOrgName] = useState("");
  const [starting, setStarting] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(
    () => sessionStorage.getItem(SESSION_STORAGE_KEY) !== null,
  );

  // Restore an in-progress chat across reloads.
  useEffect(() => {
    const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) return;

    let cancelled = false;
    void (async () => {
      try {
        const restored = await portalService.getSession(stored);
        if (cancelled) return;
        setSession(restored);
        setOrgName(restored.organisation_name ?? "");
      } catch {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } finally {
        if (!cancelled) setRestoring(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSelectOrg(org: PortalOrganisation) {
    setStarting(org.documentId);
    setStartError(null);
    try {
      const created = await portalService.createSession(org.documentId);
      sessionStorage.setItem(SESSION_STORAGE_KEY, created.id);
      setSession(created);
      setOrgName(org.name);
    } catch (err) {
      setStartError(
        portalErrorMessage(err, "Could not start a chat. Please try again."),
      );
    } finally {
      setStarting(null);
    }
  }

  function handleBack() {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    setSession(null);
    setOrgName("");
  }

  if (restoring) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
        <Loader2 className="text-primary size-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {session ? (
        <ChatView
          session={session}
          organisationName={orgName || session.organisation_name || "SautiDesk"}
          onBack={handleBack}
          onSessionUpdate={setSession}
        />
      ) : (
        <>
          {startError && (
            <div className="mx-auto mt-5 flex max-w-2xl items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 dark:bg-red-500/10">
              <AlertCircle className="size-4 shrink-0 text-red-500" />
              <p className="text-xs text-red-700 dark:text-red-300">
                {startError}
              </p>
            </div>
          )}
          <OrganisationPicker onSelect={handleSelectOrg} starting={starting} />
        </>
      )}
    </div>
  );
}
