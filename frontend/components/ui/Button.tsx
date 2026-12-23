import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/** `mark` and `outline` are for blue backgrounds. */
type Variant = "primary" | "secondary" | "ghost" | "danger" | "mark" | "outline";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-deep",
  secondary: "border border-line-strong bg-surface text-ink hover:border-ink-3 hover:bg-canvas",
  ghost: "text-ink-2 hover:bg-sunken hover:text-ink",
  danger: "bg-risk-high text-white hover:bg-risk-critical",
  mark: "bg-mark text-ink hover:bg-white",
  outline: "border border-white/40 text-white hover:border-white hover:bg-white/10",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-[0.875rem]",
  md: "h-11 px-4 text-[0.9375rem]",
  lg: "h-[3.25rem] px-6 text-base",
};

function cls(variant: Variant, size: Size, extra?: string) {
  return [base, variants[variant], sizes[size], extra].filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: { variant?: Variant; size?: Size; children: ReactNode } & ComponentProps<"button">) {
  return (
    <button className={cls(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: { variant?: Variant; size?: Size; children: ReactNode } & ComponentProps<typeof Link>) {
  return (
    <Link className={cls(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
