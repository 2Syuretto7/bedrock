import type { ComponentType } from "react";
import {
  CareerIcon,
  CodeIcon,
  CostsIcon,
  GraphIcon,
  HomeIcon,
  ProgressIcon,
  SettingsIcon,
} from "@/components/ui/icons";

export type NavGroup = "Study" | "You";

export type NavItem = {
  href: string;
  label: string;
  group: NavGroup;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
};

/** Primary destinations, shared by the sidebar, the phone menu and the command palette. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", group: "Study", description: "The Learn button and today's plan", icon: HomeIcon },
  { href: "/lab", label: "Lab", group: "Study", description: "Write and run Python in the workbench", icon: CodeIcon },
  { href: "/graph", label: "Graph", group: "Study", description: "Every concept and how they connect", icon: GraphIcon },
  { href: "/progress", label: "Progress", group: "Study", description: "Mastery, reviews and streaks", icon: ProgressIcon },
  { href: "/career", label: "Career", group: "You", description: "Job readiness and your resume", icon: CareerIcon },
  { href: "/costs", label: "Costs", group: "You", description: "AI and cloud spend against the caps", icon: CostsIcon },
  { href: "/settings", label: "Settings", group: "You", description: "Passphrase, devices, theme and caps", icon: SettingsIcon },
];

/** The sidebar's groups, in order, as in Axiom: what you study, then you. */
export const NAV_GROUPS: { group: NavGroup; items: NavItem[] }[] = (["Study", "You"] as const).map((group) => ({
  group,
  items: NAV_ITEMS.filter((item) => item.group === group),
}));

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Breadcrumb trail for a pathname, from the nav labels. */
export function crumbsFor(pathname: string): string[] {
  const item = NAV_ITEMS.find((candidate) => candidate.href !== "/" && isActive(pathname, candidate.href));
  if (item) return [item.label];
  if (pathname === "/kit") return ["Design kit"];
  return [];
}

/** Which frame a page sits in: none (home, signing in), a lesson's workbench, or the app shell. */
export type Shell = "none" | "lesson" | "app";

export function shellFor(pathname: string): Shell {
  if (pathname === "/" || pathname.startsWith("/sign-in") || pathname.startsWith("/claim")) return "none";
  if (pathname === "/lab" || pathname.startsWith("/lab/")) return "lesson";
  return "app";
}
