import {
  AlertCircle,
  ChevronDown,
  FileText,
  Loader2,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { Button } from "~/components/ui/button";
import { IconButton } from "~/components/ui/iconButton";
import { useOrganisation } from "~/contexts/organisationContext";
import { cn } from "~/helper/cn";
import { useKnowledgeBase } from "~/hooks/useKnowledgeBase";
import { KnowledgeBaseState } from "~/types/knowledgeBase";

import type { IKnowledgeBase } from "~/types/knowledgeBase";

export function meta() {
  return [{ title: "Sautidesk | Knowledge Base" }];
}

// ── Hardcoded categories (to be replaced later) ────────────────────────────

const CATEGORIES = ["General", "FAQ", "Billing"];

// ── Sidebar ────────────────────────────────────────────────────────────────

function CategoriesSidebar({
  activeCategory,
  onSelect,
}: {
  activeCategory: string;
  onSelect: (cat: string) => void;
}) {
  return (
    <aside className="flex w-52 shrink-0 flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <p className="px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
        Categories
      </p>
      <ul className="flex flex-col py-1">
        {CATEGORIES.map((cat) => {
          const isActive = cat === activeCategory;
          return (
            <li key={cat} className="flex items-center gap-1 px-4 py-2">
              <button
                type="button"
                className={cn(
                  "group flex min-w-0 flex-1 items-center justify-between text-sm transition-colors",
                  isActive
                    ? "text-primary font-semibold"
                    : "text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100",
                )}
                onClick={() => onSelect(cat)}
              >
                <span>{cat}</span>
              </button>
              <span className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  className="rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
                  aria-label={`Edit ${cat}`}
                >
                  <Pencil className="size-3" />
                </button>
                <button
                  type="button"
                  className="rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
                  aria-label={`More options for ${cat}`}
                >
                  <MoreVertical className="size-3" />
                </button>
              </span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

// ── Article row ────────────────────────────────────────────────────────────

function ArticleRow({ article }: { article: IKnowledgeBase }) {
  const isDraft = article.state === KnowledgeBaseState.Draft;
  const updatedAt = new Date(article.updatedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex items-center gap-4 border-b border-gray-100 px-5 py-3.5 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/50">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
        <FileText
          className="size-4 text-gray-500 dark:text-gray-400"
          aria-hidden
        />
      </div>

      <Link
        to={`/knowledge-base/${article.documentId}`}
        className="min-w-0 flex-1"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {article.title}
          </span>
          {isDraft && (
            <span className="rounded-full border border-gray-300 px-2 py-0.5 text-xs text-gray-500 dark:border-gray-600 dark:text-gray-400">
              Draft
            </span>
          )}
        </div>
        <p className="text-xs text-blue-500">Last Updated: {updatedAt}</p>
      </Link>

      <div className="flex shrink-0 items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <ThumbsUp className="size-3.5" />0
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <ThumbsDown className="size-3.5" />0
        </span>
        <IconButton
          icon={<MoreVertical />}
          label="Article options"
          variant="ghost"
          size="sm"
        />
      </div>
    </div>
  );
}

// ── Article list states ────────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="flex flex-1 items-center justify-center gap-2 py-16 text-sm text-gray-500 dark:text-gray-400">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      Loading articles…
    </div>
  );
}

function ErrorState({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="m-4 flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
    >
      <div className="flex items-start gap-2 text-left">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{error}</span>
      </div>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

function EmptyState() {
  return (
    <p className="py-16 text-center text-sm text-gray-500 dark:text-gray-400">
      No articles found.
    </p>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export default function KnowledgeBase() {
  const navigate = useNavigate();
  const { organisation } = useOrganisation();
  const { knowledgeBases, loading, error, refetch } = useKnowledgeBase(
    organisation?.documentId ?? null,
  );

  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [search, setSearch] = useState("");

  const filtered = knowledgeBases.filter((kb) =>
    kb.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center gap-3 border-b border-gray-200 px-4 py-2 dark:border-gray-800">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search Articles"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="focus:ring-primary/40 h-8 w-full rounded border border-gray-200 bg-white pr-3 pl-9 text-sm placeholder-gray-400 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
          />
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="size-3.5" />}
            onClick={() => navigate("/knowledge-base/new")}
          >
            New Article
          </Button>
          <button
            type="button"
            className="bg-primary flex h-8 w-8 items-center justify-center rounded-r border-l border-white/20 hover:brightness-90"
            aria-label="New article options"
          >
            <ChevronDown className="size-3.5 text-white" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <CategoriesSidebar
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
          {/* Section heading */}
          <div className="border-b border-gray-200 px-4 py-2 dark:border-gray-800">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              {activeCategory}
            </h2>
          </div>

          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            filtered.map((kb) => <ArticleRow key={kb.id} article={kb} />)
          )}
        </div>
      </div>
    </div>
  );
}
