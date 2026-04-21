import { forwardRef } from "react";

import { cn } from "~/helper/cn";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export type IconButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "subtle";

export type IconButtonSize = "sm" | "md" | "lg";

export type IconButtonShape = "square" | "circle";

const variantClasses: Record<IconButtonVariant, string> = {
  primary:
    "bg-primary text-white border border-primary hover:bg-primary/90 focus-visible:ring-primary/40",
  secondary:
    "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 dark:bg-gray-900 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-800 focus-visible:ring-gray-300",
  outline:
    "bg-transparent text-primary border border-primary/40 hover:bg-primary/5 focus-visible:ring-primary/40",
  ghost:
    "bg-transparent text-gray-700 border border-transparent hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 focus-visible:ring-gray-300",
  destructive:
    "bg-red-600 text-white border border-red-600 hover:bg-red-700 focus-visible:ring-red-400",
  subtle:
    "bg-gray-100 text-gray-700 border border-transparent hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 focus-visible:ring-gray-300",
};

const sizeClasses: Record<IconButtonSize, string> = {
  sm: "h-7 w-7 [&>svg]:h-3.5 [&>svg]:w-3.5",
  md: "h-8 w-8 [&>svg]:h-4 [&>svg]:w-4",
  lg: "h-10 w-10 [&>svg]:h-5 [&>svg]:w-5",
};

const shapeClasses: Record<IconButtonShape, string> = {
  square: "rounded-md",
  circle: "rounded-full",
};

export type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> & {
  icon: ReactNode;
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  shape?: IconButtonShape;
  showBadge?: boolean;
  badgeColor?: string;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    {
      icon,
      label,
      variant = "secondary",
      size = "md",
      shape = "square",
      showBadge = false,
      badgeColor = "bg-red-500",
      className,
      type = "button",
      disabled,
      ...rest
    },
    ref,
  ) {
    return (
      <button
        {...rest}
        ref={ref}
        type={type}
        disabled={disabled}
        aria-label={label}
        title={label}
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center transition-colors",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-900",
          "disabled:cursor-not-allowed disabled:opacity-60",
          variantClasses[variant],
          sizeClasses[size],
          shapeClasses[shape],
          className,
        )}
      >
        {icon}
        {showBadge ? (
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-1 right-1 h-1.5 w-1.5 rounded-full ring-2 ring-white dark:ring-gray-900",
              badgeColor,
            )}
          />
        ) : null}
      </button>
    );
  },
);
