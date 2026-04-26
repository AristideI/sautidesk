import { ChevronDown, Check } from "lucide-react";
import { useState, useRef, useEffect } from "react";

import { triggerCls } from "~/constants/ticketConstants";
import { cn } from "~/helper/cn";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  dot?: string;
};

export default function CustomSelect<T extends string>({
  id,
  value,
  onChange,
  options,
  placeholder = "—",
  disabled,
}: {
  id: string;
  value: T | "";
  onChange: (v: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value) ?? null;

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
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={triggerCls}
      >
        {selected ? (
          <span className="flex items-center gap-2">
            {selected.dot && (
              <span
                className={cn("inline-block size-2.5 rounded-sm", selected.dot)}
                aria-hidden
              />
            )}
            <span className="text-gray-900 dark:text-gray-100">
              {selected.label}
            </span>
          </span>
        ) : (
          <span className="text-gray-400">{placeholder}</span>
        )}
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-gray-400 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute top-full left-0 z-20 mt-1 max-h-52 w-full overflow-y-auto rounded border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-left text-sm",
                    isSelected
                      ? "text-primary bg-primary/5 font-medium"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800",
                  )}
                >
                  {opt.dot && (
                    <span
                      className={cn(
                        "inline-block size-2.5 shrink-0 rounded-sm",
                        opt.dot,
                      )}
                      aria-hidden
                    />
                  )}
                  {opt.label}
                  {isSelected && (
                    <Check className="text-primary ml-auto size-3.5" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
