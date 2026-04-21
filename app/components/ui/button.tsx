import { forwardRef } from "react";

import {
  getButtonClassNames,
  type ButtonClassNameOptions,
} from "~/components/ui/button-styles";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export type { ButtonSize, ButtonVariant } from "~/components/ui/button-styles";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonClassNameOptions & {
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
  };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "secondary",
      size = "md",
      leftIcon,
      rightIcon,
      fullWidth = false,
      className,
      type = "button",
      children,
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
        className={getButtonClassNames({
          variant,
          size,
          fullWidth,
          className,
        })}
      >
        {leftIcon ? (
          <span className="inline-flex shrink-0 items-center">{leftIcon}</span>
        ) : null}
        {children}
        {rightIcon ? (
          <span className="inline-flex shrink-0 items-center">{rightIcon}</span>
        ) : null}
      </button>
    );
  },
);
