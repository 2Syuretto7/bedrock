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
  /** A word or two for the phone menu's mono detail. */
  short: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
};

/** Every page, in the order the top bar, the phone menu and search list them. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", short: "Today", description: "The Learn button and today's plan", icon: HomeIcon },
  { href: "/lab", label: "Lab", short: "Workbench", description: "Write and run Python in the workbench", icon: CodeIcon },
  { href: "/graph", label: "Graph", short: "Concepts", description: "Every concept and how they connect", icon: GraphIcon },
  { href: "/progress", label: "Progress", short: "Mastery", description: "Mastery, reviews and streaks", icon: ProgressIcon },
  { href: "/career", label: "Career", short: "Jobs", description: "Job readiness and your resume", icon: CareerIcon },
  { href: "/costs", label: "Costs", short: "Spend", description: "AI and cloud spend against the caps", icon: CostsIcon },
  { href: "/settings", label: "Settings", short: "Account", description: "Passphrase, devices, theme and caps", icon: SettingsIcon },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
