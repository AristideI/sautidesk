import { Check, Copy } from "lucide-react";
import { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "~/helper/cn";

/** Copy-to-clipboard button shown on fenced code blocks. */
function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable (insecure context / denied permission) — ignore.
    }
  }

  return (
    <button
      onClick={handleCopy}
      title={copied ? "Copied" : "Copy code"}
      className="absolute top-2 right-2 flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-gray-300 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white/10"
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/**
 * Renders assistant replies written in Markdown.
 *
 * `isUser` inverts the palette so the same renderer works inside the primary
 * coloured user bubble as well as the light assistant bubble.
 */
export function MarkdownMessage({
  content,
  isUser = false,
}: {
  content: string;
  isUser?: boolean;
}) {
  return (
    <div
      className={cn(
        "text-sm leading-relaxed break-words",
        // Vertical rhythm: space between block children, but never leading/trailing.
        "[&>*]:my-2 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
      )}
    >
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p>{children}</p>,

          h1: ({ children }) => (
            <h1
              className={cn(
                "mt-3 text-base font-semibold",
                isUser ? "text-white" : "text-gray-900 dark:text-white",
              )}
            >
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2
              className={cn(
                "mt-3 text-[15px] font-semibold",
                isUser ? "text-white" : "text-gray-900 dark:text-white",
              )}
            >
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3
              className={cn(
                "mt-3 text-sm font-semibold",
                isUser ? "text-white" : "text-gray-900 dark:text-white",
              )}
            >
              {children}
            </h3>
          ),

          strong: ({ children }) => (
            <strong
              className={cn(
                "font-semibold",
                isUser ? "text-white" : "text-gray-900 dark:text-white",
              )}
            >
              {children}
            </strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          del: ({ children }) => (
            <del className="line-through opacity-70">{children}</del>
          ),

          ul: ({ children }) => (
            <ul className="list-disc space-y-1 pl-5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-1 pl-5">{children}</ol>
          ),
          li: ({ children }) => <li className="pl-0.5">{children}</li>,

          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "underline underline-offset-2",
                isUser
                  ? "text-white decoration-white/50 hover:decoration-white"
                  : "text-primary decoration-primary/40 hover:decoration-primary",
              )}
            >
              {children}
            </a>
          ),

          blockquote: ({ children }) => (
            <blockquote
              className={cn(
                "border-l-2 pl-3 italic",
                isUser
                  ? "border-white/40 text-white/80"
                  : "border-primary/30 text-gray-600 dark:text-gray-400",
              )}
            >
              {children}
            </blockquote>
          ),

          hr: () => (
            <hr
              className={cn(
                "border-t",
                isUser
                  ? "border-white/25"
                  : "border-gray-200 dark:border-white/10",
              )}
            />
          ),

          code: ({ className, children, ...props }) => {
            // react-markdown renders fenced blocks as <pre><code class="language-x">
            // and inline spans as a bare <code> with no className.
            const isBlock = Boolean(className?.startsWith("language-"));

            if (isBlock) {
              return (
                <code className={cn(className, "font-mono text-xs")} {...props}>
                  {children}
                </code>
              );
            }

            return (
              <code
                className={cn(
                  "rounded px-1.5 py-0.5 font-mono text-[0.85em]",
                  isUser
                    ? "bg-white/20 text-white"
                    : "bg-gray-200/70 text-gray-800 dark:bg-white/10 dark:text-gray-100",
                )}
                {...props}
              >
                {children}
              </code>
            );
          },

          pre: ({ children }) => {
            // Pull the raw text out of the nested <code> so Copy sends source,
            // not React elements.
            const codeText = extractText(children);

            return (
              <div className="group relative">
                <pre className="overflow-x-auto rounded-lg bg-gray-900 p-3 text-gray-100 dark:bg-black/50">
                  {children}
                </pre>
                {codeText && <CopyButton value={codeText} />}
              </div>
            );
          },

          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table
                className={cn(
                  "w-full border-collapse text-left text-xs",
                  isUser ? "text-white" : "text-gray-700 dark:text-gray-300",
                )}
              >
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead
              className={cn(
                isUser ? "bg-white/10" : "bg-gray-100 dark:bg-white/5",
              )}
            >
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th
              className={cn(
                "border px-2.5 py-1.5 font-semibold",
                isUser
                  ? "border-white/20 text-white"
                  : "border-gray-200 text-gray-900 dark:border-white/10 dark:text-white",
              )}
            >
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td
              className={cn(
                "border px-2.5 py-1.5 align-top",
                isUser
                  ? "border-white/20"
                  : "border-gray-200 dark:border-white/10",
              )}
            >
              {children}
            </td>
          ),
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}

/** Recursively collects text content out of a React children tree. */
function extractText(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (typeof node === "object" && "props" in node) {
    return extractText(
      (node as { props?: { children?: React.ReactNode } }).props?.children,
    );
  }
  return "";
}
