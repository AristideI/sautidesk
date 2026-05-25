import { CircleCheck, Loader2, Paperclip } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { knowledgeBaseService } from "~/api/services/knowledgeBase.service";
import { mediaService } from "~/api/services/media.service";
import { Button } from "~/components/ui/button";
import { inputCls, labelCls } from "~/constants/ticketConstants";
import { useAuth } from "~/contexts/authContext";
import { useOrganisation } from "~/contexts/organisationContext";
import { KnowledgeBaseState } from "~/types/knowledgeBase";

// ── Hardcoded categories (matches knowledgeBase.tsx) ─────────────────────────
const CATEGORIES = ["General", "FAQ", "Billing"];

// ── Quill toolbar config ──────────────────────────────────────────────────────
const TOOLBAR_OPTIONS = [
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ color: [] }, { background: [] }],
  [{ list: "ordered" }, { list: "bullet" }],
  [{ align: [] }],
  ["link", "image"],
  ["blockquote", "code-block"],
  ["clean"],
];

// ── Rich text editor ──────────────────────────────────────────────────────────
function QuillEditor({
  id,
  value,
  onChange,
  disabled,
}: {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const quillRef = useRef<any>(null);
  const onChangeRef = useRef(onChange);

  // Keep the callback ref current without triggering re-renders
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (!containerRef.current || quillRef.current) return;

    // Dynamic import keeps Quill out of the SSR bundle entirely
    Promise.all([import("quill"), import("quill/dist/quill.snow.css")]).then(
      ([{ default: Quill }]) => {
        if (!containerRef.current || quillRef.current) return;

        const quill = new Quill(containerRef.current, {
          theme: "snow",
          placeholder: "Enter description here…",
          modules: { toolbar: { container: TOOLBAR_OPTIONS } },
        });

        // Register image handler after instantiation to avoid circular reference
        const toolbar = quill.getModule("toolbar") as {
          addHandler: (name: string, handler: () => void) => void;
        };
        toolbar.addHandler(
          "image",
          mediaService.createQuillImageHandler(quill, (html) =>
            onChangeRef.current(html),
          ),
        );

        if (value) {
          quill.clipboard.dangerouslyPasteHTML(value);
        }

        quill.on("text-change", () => {
          onChangeRef.current(quill.getSemanticHTML());
        });

        quillRef.current = quill;
      },
    );
    // value intentionally excluded — we only seed once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!quillRef.current) return;
    quillRef.current.enable(!disabled);
  }, [disabled]);

  return <div ref={containerRef} id={id} className="min-h-64" />;
}

// ── Page ──────────────────────────────────────────────────────────────────────
export function meta() {
  return [{ title: "SautiDesk - New Article" }];
}

export default function CreateKnowledgeBase() {
  const formId = useId();
  const navigate = useNavigate();
  const { organisation } = useOrganisation();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [tags, setTags] = useState("");
  const [articleState, setArticleState] = useState<KnowledgeBaseState>(
    KnowledgeBaseState.Public,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isContentEmpty = content === "<p><br></p>" || content.trim() === "";

  async function handleSave(state: KnowledgeBaseState) {
    if (!organisation) {
      setError("Organisation not available.");
      return;
    }
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (isContentEmpty) {
      setError("Description is required.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await knowledgeBaseService.create({
        title: title.trim(),
        content,
        state,
        tags: tags.trim() || undefined,
        organisation: organisation.documentId,
      });
      void navigate("/knowledge-base");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save article.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto bg-gray-50 dark:bg-gray-950">
      {/* Top action bar */}
      <div className="sticky top-0 z-10 flex shrink-0 items-center justify-end gap-2 border-b border-gray-200 bg-white px-6 py-2.5 dark:border-gray-800 dark:bg-gray-950">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={submitting}
          onClick={() => void handleSave(KnowledgeBaseState.Draft)}
        >
          {submitting ? (
            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
          ) : null}
          Save as Draft
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={submitting}
          leftIcon={
            submitting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CircleCheck className="size-3.5" />
            )
          }
          onClick={() => void handleSave(articleState)}
        >
          Publish
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={submitting}
          onClick={() => void navigate("/knowledge-base")}
        >
          Cancel
        </Button>
      </div>

      {/* Content + sidebar */}
      <div className="flex flex-1 gap-0">
        {/* Main editor area */}
        <div className="flex flex-1 flex-col gap-5 px-8 py-6">
          {error && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </p>
          )}

          {/* Title */}
          <div>
            <label htmlFor={`${formId}-title`} className={labelCls}>
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id={`${formId}-title`}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
              placeholder="Article title"
              className={inputCls}
            />
          </div>

          {/* Attachment trigger */}
          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={submitting}
              className="text-primary hover:text-primary/70 transition-colors disabled:opacity-50"
              aria-label="Attach file"
            >
              <Paperclip className="size-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              aria-hidden
            />
          </div>

          {/* Description — Quill */}
          <div>
            <label htmlFor={`${formId}-description`} className={labelCls}>
              Description <span className="text-red-500">*</span>
            </label>
            <div className="overflow-hidden rounded border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
              <QuillEditor
                id={`${formId}-description`}
                value={content}
                onChange={setContent}
                disabled={submitting}
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label htmlFor={`${formId}-tags`} className={labelCls}>
              Tags
            </label>
            <input
              id={`${formId}-tags`}
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              disabled={submitting}
              placeholder="e.g. billing, refund, setup"
              className={inputCls}
            />
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              Separate tags with &ldquo;,&rdquo;
            </p>
          </div>
        </div>

        {/* Article Properties sidebar */}
        <aside className="w-64 shrink-0 border-l border-gray-200 bg-white px-5 py-6 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
            Article Properties
          </h2>

          {/* State */}
          <div className="mb-4">
            <label
              htmlFor={`${formId}-state`}
              className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400"
            >
              State:
            </label>
            <select
              id={`${formId}-state`}
              value={articleState}
              onChange={(e) =>
                setArticleState(e.target.value as KnowledgeBaseState)
              }
              disabled={submitting}
              className="focus:border-primary focus:ring-primary/30 w-full rounded border border-gray-200 bg-white px-2.5 py-1.5 text-sm text-gray-900 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
            >
              <option value={KnowledgeBaseState.Public}>Public</option>
              <option value={KnowledgeBaseState.Private}>Private</option>
            </select>
          </div>

          {/* Category */}
          <div className="mb-4">
            <label
              htmlFor={`${formId}-category`}
              className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400"
            >
              Category:
            </label>
            <select
              id={`${formId}-category`}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={submitting}
              className="focus:border-primary focus:ring-primary/30 w-full rounded border border-gray-200 bg-white px-2.5 py-1.5 text-sm text-gray-900 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Author (read-only) */}
          {user && (
            <div>
              <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                Author:
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {user.firstName && user.lastName
                  ? `${user.firstName} ${user.lastName}`
                  : user.username}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
