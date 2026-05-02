import { useEffect, useRef, useState } from "react";

import { inputCls } from "~/constants/ticketConstants";

import type { Contact } from "~/types/contact";

export type ContactValue = {
  id: number;
  documentId: string;
  label: string;
} | null;

export function ContactSearch({
  id,
  contacts,
  value,
  onChange,
  disabled,
}: {
  id: string;
  contacts: Contact[];
  value: ContactValue;
  onChange: (v: ContactValue) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState(value?.label ?? "");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const filtered = contacts
    .filter((c) => {
      const q = query.toLowerCase();
      return (
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    })
    .slice(0, 20);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <input
        id={id}
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(null);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Type to Search"
        disabled={disabled}
        className={inputCls}
      />
      {open && filtered.length > 0 && (
        <ul className="absolute top-full left-0 z-20 mt-1 max-h-48 w-full overflow-y-auto rounded border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
          {filtered.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  const label = `${c.firstName} ${c.lastName}`;
                  onChange({ id: c.id, documentId: c.documentId, label });
                  setQuery(label);
                  setOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {c.firstName} {c.lastName}
                </span>
                <span className="ml-2 text-xs text-gray-500">{c.email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
