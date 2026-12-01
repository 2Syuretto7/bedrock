import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ChevronRightIcon } from "./icons";

type Variant = "primary" | "secondary" | "tertiary" | "ghost";
type Size = "md" | "sm";

const base =
  "group relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none " +
  "disabled:cursor-not-allowed aria-disabled:cursor-not-allowed";

/*
 * As in Axiom: the primary button is an inverse fill (white in the dark
 * theme) that the accent wipes across on hover while the label rolls; the
 * secondary is the canvas with a 1 px border in the text colour. Disabled
 * buttons turn to the hairline colour rather than fading.
 */
const variants: Record<Variant, string> = {
  primary:
    "wipe rounded-control bg-button text-button-ink [--wipe:var(--button-wipe)] " +
    "disabled:bg-hairline disabled:text-disabled aria-disabled:bg-hairline aria-disabled:text-disabled",
  secondary:
    "rounded-control border border-ink bg-canvas text-ink hover:bg-raised " +
    "disabled:border-hairline disabled:text-disabled disabled:hover:bg-canvas " +
    "aria-disabled:border-hairline aria-disabled:text-disabled",
  // Icon and text, no fill, square.
  tertiary: "text-ink-secondary hover:text-ink disabled:text-disabled",
  // Quiet square control for toolbars.
  ghost:
    "border border-transparent text-ink-secondary hover:border-hairline hover:bg-raised hover:text-ink " +
    "disabled:text-disabled disabled:hover:border-transparent disabled:hover:bg-transparent",
};

const sizes: Record<Variant, Record<Size, string>> = {
  primary: { md: "h-10 pl-5 pr-4 text-body font-medium", sm: "h-9 px-3 text-small font-medium" },
  secondary: { md: "h-10 px-5 text-body font-medium", sm: "h-9 px-3 text-small font-medium" },
  tertiary: { md: "h-10 py-2 pr-4 pl-1 text-body", sm: "h-9 py-2 pr-3 pl-1 text-small" },
  ghost: { md: "h-10 px-3 text-small", sm: "h-8 px-2 text-small" },
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
}) {
  return `${base} ${variants[variant]} ${sizes[variant][size]} ${className}`.trim();
}

/** Renders a string label twice so it can roll on hover; other content renders once. */
function Label({ children, roll }: { children: ReactNode; roll: boolean }) {
  if (!roll || typeof children !== "string") return <>{children}</>;
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

type Common = {
  variant?: Variant;
  size?: Size;
  /** Leading icon, used by tertiary and ghost buttons. */
  icon?: ReactNode;
  /** Trailing chevron, on by default for primary buttons. */
  chevron?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  icon,
  chevron,
  className,
  children,
  type = "button",
  ...props
}: Common & ComponentProps<"button">) {
  const showChevron = chevron ?? variant === "primary";
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {icon}
      <Label roll={variant === "primary" || variant === "secondary"}>{children}</Label>
      {showChevron ? <ChevronRightIcon size={16} className="-mr-0.5 shrink-0" /> : null}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  chevron,
  className,
  children,
  ...props
}: Common & ComponentProps<typeof Link>) {
  const showChevron = chevron ?? variant === "primary";
  return (
    <Link className={buttonClasses({ variant, size, className })} {...props}>
      {icon}
      <Label roll={variant === "primary" || variant === "secondary"}>{children}</Label>
      {showChevron ? <ChevronRightIcon size={16} className="-mr-0.5 shrink-0" /> : null}
    </Link>
  );
}
