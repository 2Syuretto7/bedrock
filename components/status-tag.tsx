export type Status = "live" | "building" | "failed" | "idle";

const styles: Record<Status, string> = {
  live: "bg-success-fill text-success-ink",
  building: "bg-gray-700 text-white",
  failed: "bg-error-fill text-error",
  idle: "bg-idle-fill text-idle",
};

const words: Record<Status, string> = {
  live: "Live",
  building: "Building",
  failed: "Failed",
  idle: "Idle",
};

function StatusIcon({ status }: { status: Status }) {
  const common = {
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    "aria-hidden": true,
    className: "size-3.5 shrink-0",
  } as const;

  switch (status) {
    case "live":
      return (
        <svg {...common}>
          <path d="M3 8.5l3 3 7-7" />
        </svg>
      );
    case "building":
      return (
        <svg {...common} className={`${common.className} motion-safe:animate-spin-status`}>
          <path d="M8 2a6 6 0 1 0 6 6" />
        </svg>
      );
    case "failed":
      return (
        <svg {...common}>
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      );
    case "idle":
      return (
        <svg {...common}>
          <path d="M6 4v8M10 4v8" />
        </svg>
      );
  }
}

/**
 * A square status tag. Status is never shown by colour alone: every tag
 * carries an icon and a word.
 */
export function StatusTag({
  status,
  label,
}: {
  status: Status;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 px-2 text-small font-medium ${styles[status]}`}
    >
      <StatusIcon status={status} />
      <span>{words[status]}</span>
      {label ? (
        <span className="font-mono text-mono-label uppercase opacity-80">
          {label}
        </span>
      ) : null}
    </span>
  );
}
