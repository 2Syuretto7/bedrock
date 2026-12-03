import type { SVGProps } from "react";

/**
 * Line icons: 1.5 px stroke, square caps; decorative by default (aria-hidden).
 * Every icon Axiom also has is Axiom's own drawing on its 16 px grid
 * (`Glyph`), so a chevron, tick or lock looks exactly as it does there.
 * Icons Axiom has no need of are drawn for Bedrock on a 20 px grid.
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

/** Axiom's grid: 16 px, drawn at 16 px unless sized, as Axiom draws its icons. */
function Glyph({ size = 16, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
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

export const MapIcon = (p: IconProps) => (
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

export const PortfolioIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 5.25h5l1.5 1.75H17v9.75H3z" />
    <path d="M3 9.25h14" />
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

export const CloseIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M4 4l8 8M12 4l-8 8" />
  </Glyph>
);

export const ChevronRightIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M6 3.5 10.5 8 6 12.5" />
  </Glyph>
);

export const ChevronDownIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 8l5 5 5-5" />
  </Icon>
);

export const ArrowRightIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" />
  </Glyph>
);

export const CheckIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M3 8.5 6.5 12 13 4.5" />
  </Glyph>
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

export const LockIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M3.5 7.5h9v6h-9z" />
    <path d="M5.5 7.5V5.25a2.5 2.5 0 0 1 5 0V7.5" />
  </Glyph>
);

export const ClockIcon = (p: IconProps) => (
  <Glyph {...p}>
    <circle cx="8" cy="8" r="5.5" />
    <path d="M8 5v3.25l2 1.25" />
  </Glyph>
);

export const BookIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M8 4.5C6.5 3.25 4.5 3 2.5 3v9c2 0 4 .25 5.5 1.5 1.5-1.25 3.5-1.5 5.5-1.5V3c-2 0-4 .25-5.5 1.5Z" />
    <path d="M8 4.5v9" />
  </Glyph>
);

export const SignOutIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 3.75H3.75v12.5H8M12 6.5l3.5 3.5-3.5 3.5M15.5 10H7.5" />
  </Icon>
);

export const AlertIcon = (p: IconProps) => (
  <Glyph {...p}>
    <path d="M8 2.5 14 13H2L8 2.5Z" strokeLinejoin="miter" />
    <path d="M8 6.5v3M8 11.25v.25" />
  </Glyph>
);

/** Paused or idle: two bars in a circle, as Axiom draws it. */
export const PauseIcon = (p: IconProps) => (
  <Glyph {...p}>
    <circle cx="8" cy="8" r="5.5" />
    <path d="M6.75 6v4M9.25 6v4" />
  </Glyph>
);
