import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ChevronRightIcon } from "./icons";

type Variant = "primary" | "secondary" | "tertiary" | "ghost";
type Size = "md" | "sm";

const base =
  "group relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none " +
  "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50";

const variants: Record<Variant, string> = {
  // White fill, near-black text; the accent wipes across on hover.
  primary:
    "wipe rounded-control bg-white text-gray-900 [--wipe:var(--color-accent-600)] " +
    "hover:text-white focus-visible:text-white",
  // Near-black fill with a 1 px white border.
  secondary:
    "wipe rounded-control border border-white bg-canvas text-ink [--wipe:var(--color-gray-700)]",
  // Icon and text, no fill, square.
  tertiary:
    "text-gray-200 transition-colors hover:text-ink",
  // Quiet square control for toolbars.
  ghost:
    "border border-transparent text-ink-secondary transition-colors hover:border-hairline hover:bg-raised hover:text-ink",
};

const sizes: Record<Variant, Record<Size, string>> = {
  primary: { md: "h-10 px-5 text-body font-medium", sm: "h-9 px-3 text-small font-medium" },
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
      {showChevron ? <ChevronRightIcon size={16} className="-mr-1" /> : null}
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
      {showChevron ? <ChevronRightIcon size={16} className="-mr-1" /> : null}
    </Link>
  );
}
