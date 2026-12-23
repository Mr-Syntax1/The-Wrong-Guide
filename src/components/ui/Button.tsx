"use client";

import { forwardRef, type ReactNode, type MouseEventHandler } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "xl";

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  "aria-label"?: string;
}

interface ButtonAsButton extends BaseButtonProps {
  href?: undefined;
  type?: "button" | "submit" | "reset";
}

interface ButtonAsAnchor extends BaseButtonProps {
  href: string;
  target?: string;
  rel?: string;
  download?: string;
}

export type ButtonProps = ButtonAsButton | ButtonAsAnchor;

const baseStyles = `
  inline-flex items-center justify-center gap-2
  font-ui font-medium
  rounded-base
  transition-all duration-[250ms] ease-out
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary
  disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed
  select-none
`;

const variants: Record<ButtonVariant, string> = {
  primary: `
    bg-accent-red text-fg-primary
    hover:bg-accent-red-hover
    active:bg-accent-red-muted
    shadow-[0_4px_20px_-8px_rgba(220,38,38,0.4)]
    hover:shadow-[0_8px_30px_-10px_rgba(220,38,38,0.5)]
    border border-transparent
  `,
  secondary: `
    bg-bg-tertiary text-fg-primary
    border border-border-primary
    hover:bg-bg-elevated
    hover:border-border-secondary
    active:bg-bg-elevated
  `,
  ghost: `
    bg-transparent text-fg-primary
    hover:bg-bg-tertiary
    active:bg-bg-elevated
    border border-transparent
  `,
  danger: `
    bg-accent-red text-fg-primary
    hover:bg-accent-red-hover
    active:bg-accent-red-muted
    border border-transparent
  `,
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-sm gap-1.5",
  md: "px-6 py-3 text-base gap-2",
  lg: "px-8 py-4 text-lg gap-2.5",
  xl: "px-10 py-5 text-xl gap-3",
};

const Spinner = () => (
  <svg
    className="animate-spin h-4 w-4"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      className,
      children,
      disabled,
      onClick,
      ...props
    },
    ref
  ) => {
    const classes = cn(baseStyles, variants[variant], sizes[size], fullWidth && "w-full", className);
    const isDisabled = disabled || loading;

    if ("href" in props && props.href) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={props.href}
          target={props.target}
          rel={props.rel}
          download={props.download}
          className={classes}
          aria-disabled={isDisabled}
          aria-busy={loading}
          onClick={(event) => {
            if (isDisabled) {
              event.preventDefault();
              return;
            }
            onClick?.(event);
          }}
          aria-label={props["aria-label"]}
        >
          {loading && <Spinner />}
          {children}
        </a>
      );
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={("type" in props ? props.type : undefined) ?? "button"}
        className={classes}
        disabled={isDisabled}
        onClick={(event) => {
          if (isDisabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        aria-disabled={isDisabled}
        aria-busy={loading}
        aria-label={props["aria-label"]}
      >
        {loading && <Spinner />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
