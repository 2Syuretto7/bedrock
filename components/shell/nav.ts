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

export type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
};

/** Primary destinations, shared by the sidebar, the phone menu and the command palette. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", description: "The Learn button and today's plan", icon: HomeIcon },
  { href: "/lab", label: "Lab", description: "Write and run Python in the workbench", icon: CodeIcon },
  { href: "/graph", label: "Graph", description: "Every concept and how they connect", icon: GraphIcon },
  { href: "/progress", label: "Progress", description: "Mastery, reviews and streaks", icon: ProgressIcon },
  { href: "/career", label: "Career", description: "Job readiness and your resume", icon: CareerIcon },
  { href: "/costs", label: "Costs", description: "AI and cloud spend against the caps", icon: CostsIcon },
  { href: "/settings", label: "Settings", description: "Passphrase, devices, theme and caps", icon: SettingsIcon },
];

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
