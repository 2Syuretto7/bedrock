import type { SVGProps } from "react";

/**
 * Bedrock's line icons: 20 px grid, 1.5 px stroke, square caps.
 * Drawn for Bedrock; decorative by default (aria-hidden).
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const HomeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 9.5L10 3.5l7 6V17H3z" />
    <path d="M8 17v-5h4v5" />
  </Icon>
);

export const GraphIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2.75" y="2.75" width="4.5" height="4.5" />
    <rect x="12.75" y="2.75" width="4.5" height="4.5" />
    <rect x="7.75" y="12.75" width="4.5" height="4.5" />
    <path d="M5 7.25v2.5h10v-2.5M10 9.75v3" />
  </Icon>
);

export const ProgressIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 17h14" />
    <path d="M5 17v-5M10 17V8M15 17V4" />
  </Icon>
);

export const CareerIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2.75" y="6.25" width="14.5" height="10.5" />
    <path d="M7.25 6.25v-2.5h5.5v2.5M2.75 10.75h14.5" />
  </Icon>
);

export const CostsIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10" cy="10" r="7.25" />
    <path d="M12.5 7.25h-3.75a1.5 1.5 0 0 0 0 3h2.5a1.5 1.5 0 0 1 0 3H7.5M10 5.5v1.75M10 13.25V15" />
  </Icon>
);

export const SettingsIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 5.5h8M15 5.5h2M3 14.5h2M9 14.5h8" />
    <rect x="11" y="3.5" width="4" height="4" />
    <rect x="5" y="12.5" width="4" height="4" />
  </Icon>
);

export const SearchIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="8.75" cy="8.75" r="5.5" />
    <path d="M13 13l4 4" />
  </Icon>
);

export const MenuIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 5.5h14M3 10h14M3 14.5h14" />
  </Icon>
);

export const CloseIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 5l10 10M15 5L5 15" />
  </Icon>
);

export const ChevronRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5l5 5-5 5" />
  </Icon>
);

export const ChevronDownIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 8l5 5 5-5" />
  </Icon>
);

export const ArrowRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 10h12M11 5.5l4.5 4.5-4.5 4.5" />
  </Icon>
);

export const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 10.5l4 4 8-9" />
  </Icon>
);

export const CopyIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="6.75" y="6.75" width="10.5" height="10.5" />
    <path d="M13.25 6.75v-4h-10.5v10.5h4" />
  </Icon>
);

export const PlayIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 4l10 6-10 6z" />
  </Icon>
);

export const CodeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 5.5L2.5 10 7 14.5M13 5.5l4.5 4.5-4.5 4.5" />
  </Icon>
);

export const TerminalIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2.75" y="3.75" width="14.5" height="12.5" />
    <path d="M6 8l2.5 2L6 12M10.5 12.5H14" />
  </Icon>
);

export const DownloadIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M10 3.5v9M6 9l4 4 4-4M3.75 16.25h12.5" />
  </Icon>
);

export const StopIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="5" y="5" width="10" height="10" />
  </Icon>
);

export const SidebarIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2.75" y="3.75" width="14.5" height="12.5" />
    <path d="M7.75 3.75v12.5" />
  </Icon>
);

export const LockIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4.25" y="8.75" width="11.5" height="8.5" />
    <path d="M6.75 8.75v-2.5a3.25 3.25 0 0 1 6.5 0v2.5" />
  </Icon>
);

export const ClockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10" cy="10" r="7.25" />
    <path d="M10 6v4.25l2.75 1.75" />
  </Icon>
);

export const BookIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M10 5.5c-1.5-1.25-4-1.75-7-1.75v12c3 0 5.5.5 7 1.75 1.5-1.25 4-1.75 7-1.75v-12c-3 0-5.5.5-7 1.75z" />
    <path d="M10 5.5v11.75" />
  </Icon>
);

export const SignOutIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 3.75H3.75v12.5H8M12 6.5l3.5 3.5-3.5 3.5M15.5 10H7.5" />
  </Icon>
);

export const AlertIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M10 3.5L17 16H3z" strokeLinejoin="miter" />
    <path d="M10 8.5v3.5M10 13.75v.25" />
  </Icon>
);
