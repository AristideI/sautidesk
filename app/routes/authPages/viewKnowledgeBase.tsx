import dayjs from "dayjs";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Link2,
  Loader2,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Markdown from "react-markdown";
import { Link, useParams } from "react-router";

import { knowledgeBaseService } from "~/api/services/knowledgeBase.service";
import { Button } from "~/components/ui/button";
import { IconButton } from "~/components/ui/iconButton";
import { cn } from "~/helper/cn";
import { KnowledgeBaseState } from "~/types/knowledgeBase";

import type { IKnowledgeBase } from "~/types/knowledgeBase";

// ── Sub-header ───────────────────────────────────────────────────────────────

function SubHeader({ article }: { article: IKnowledgeBase }) {
  const isLive =
    article.state === KnowledgeBaseState.Published ||
    article.state === KnowledgeBaseState.Public;
  const isDraft = article.state === KnowledgeBaseState.Draft;

  const stateLabel =
    article.state === KnowledgeBaseState.Public
      ? "Published"
      : article.state.charAt(0).toUpperCase() +
        article.state.slice(1).toLowerCase();

  return (
    <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 py-2 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-2">
        <Link
          to="/knowledge-base"
          className="flex size-7 items-center justify-center rounded border border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <ChevronLeft className="size-4" />
        </Link>

        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          v1.0
        </span>

        <span
          className={cn(
            "rounded-full border px-2 py-0.5 text-xs font-medium",
            isDraft
              ? "border-gray-300 text-gray-500 dark:border-gray-600 dark:text-gray-400"
              : "border-green-300 text-green-700 dark:border-green-800 dark:text-green-400",
          )}
        >
          {stateLabel}
        </span>

        {isLive && (
          <span className="rounded-full bg-violet-600 px-2 py-0.5 text-xs font-medium text-white">
            Live
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Link2 className="size-3.5" />}
        >
          Share URL
        </Button>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Pencil className="size-3.5" />}
        >
          Edit
        </Button>
        <Button variant="secondary" size="sm">
          {isLive ? "Unpublish" : "Publish"}
        </Button>
        <IconButton
          icon={<Trash2 />}
          label="Delete article"
          variant="ghost"
          size="sm"
        />
      </div>
    </div>
  );
}

// ── Article Properties aside ─────────────────────────────────────────────────

function ArticleProperties({ article }: { article: IKnowledgeBase }) {
  const authorName = article.author?.username ?? article.author?.email ?? "—";
  const publishedOn = dayjs(article.updatedAt).format("MM/DD/YY");
  const isLive =
    article.state === KnowledgeBaseState.Published ||
    article.state === KnowledgeBaseState.Public;

  return (
    <aside className="flex w-64 shrink-0 flex-col gap-px overflow-y-auto border-l border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
      {/* Article Properties */}
      <section className="bg-white dark:bg-gray-900">
        <h3 className="border-b border-gray-100 px-4 py-2.5 text-xs font-semibold tracking-wide text-gray-600 uppercase dark:border-gray-800 dark:text-gray-400">
          Article Properties
        </h3>
        <dl className="flex flex-col gap-3 px-4 py-3 text-sm">
          <div>
            <dt className="text-xs text-gray-500 dark:text-gray-400">Author</dt>
            <dd className="text-primary font-medium">{authorName}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500 dark:text-gray-400">
              Category
            </dt>
            <dd className="flex items-center gap-1 font-medium text-gray-800 dark:text-gray-200">
              General
              <button
                type="button"
                className="rounded p-0.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Edit category"
              >
                <Pencil className="size-3" />
              </button>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500 dark:text-gray-400">Folder</dt>
            <dd className="flex items-center gap-1 font-medium text-gray-800 dark:text-gray-200">
              —
              <button
                type="button"
                className="rounded p-0.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="Edit folder"
              >
                <Pencil className="size-3" />
              </button>
            </dd>
          </div>
          {article.tags && (
            <div>
              <dt className="text-xs text-gray-500 dark:text-gray-400">Tags</dt>
              <dd className="mt-1 flex flex-wrap gap-1">
                {article.tags.split(",").map((tag) => (
                  <span
                    key={tag.trim()}
                    className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  >
                    {tag.trim()}
                  </span>
                ))}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-xs text-gray-500 dark:text-gray-400">
              Support Portal Visibility
            </dt>
            <dd className="font-semibold text-gray-900 dark:text-gray-100">
              All visitors to the Support Portal
            </dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500 dark:text-gray-400">
              Agent Portal Visibility
            </dt>
            <dd className="font-semibold text-gray-900 dark:text-gray-100">
              Visible to All Agents
            </dd>
          </div>
        </dl>
      </section>

      {/* Article Versions */}
      <section className="bg-white dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5 dark:border-gray-800">
          <h3 className="text-xs font-semibold tracking-wide text-gray-600 uppercase dark:text-gray-400">
            Article Versions
          </h3>
          <button
            type="button"
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <RotateCcw className="size-3" />
            Restore
          </button>
        </div>
        <div className="px-4 py-3">
          <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900 dark:text-gray-100">
                <CheckCircle2 className="text-primary size-4 shrink-0" />
                v1.0 - Published
              </div>
              {isLive && (
                <span className="rounded-full bg-violet-600 px-2 py-0.5 text-xs font-medium text-white">
                  Live
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              Published By: {authorName}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Published On: {publishedOn}
            </p>
          </div>
        </div>
      </section>
    </aside>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function ViewKnowledgeBase() {
  const { docId } = useParams<{ docId: string }>();
  const [article, setArticle] = useState<IKnowledgeBase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!docId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await knowledgeBaseService.getOne(docId);
      setArticle(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load article.");
    } finally {
      setLoading(false);
    }
  }, [docId]);

  useEffect(() => {
    const id = window.setTimeout(() => void load(), 0);
    return () => clearTimeout(id);
  }, [load]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 text-sm text-gray-500">
        <Loader2 className="size-5 animate-spin" />
        Loading…
      </div>
    );
  }

  if (error || !article) {
    return (
      <div
        role="alert"
        className="m-8 flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
      >
        <AlertCircle className="size-5" />
        <span>{error ?? "Article not found."}</span>
        <Button variant="secondary" size="sm" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <SubHeader article={article} />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Article body */}
        <div className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-10 py-10">
            <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">
              {article.title}
            </h1>
            <div className="prose prose-sm prose-gray dark:prose-invert max-w-none">
              <Markdown
                components={{
                  img: ({ src, alt }) => (
                    <img
                      src={src}
                      alt={alt ?? ""}
                      className="my-4 max-w-full rounded-lg border border-gray-200 dark:border-gray-700"
                    />
                  ),
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline underline-offset-2"
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {article.content}
              </Markdown>
            </div>
          </div>
        </div>

        <ArticleProperties article={article} />
      </div>
    </div>
  );
}
