import type { ComponentType } from "react";
import {
  CareerIcon,
  CodeIcon,
  HomeIcon,
  MapIcon,
  PortfolioIcon,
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

/** Every page, in the order the top bar and the phone menu list them. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", short: "Today", description: "The Learn button and today's plan", icon: HomeIcon },
  { href: "/lab", label: "Lab", short: "Workbench", description: "Write and run Python in the workbench", icon: CodeIcon },
  { href: "/map", label: "Map", short: "Every idea", description: "Every idea in teaching order, and where you stand", icon: MapIcon },
  { href: "/progress", label: "Progress", short: "Mastery", description: "Mastery, reviews and streaks", icon: ProgressIcon },
  { href: "/portfolio", label: "Portfolio", short: "Your work", description: "Every capstone you have passed, ready to print", icon: PortfolioIcon },
  { href: "/career", label: "Career", short: "Jobs", description: "Job readiness and your resume", icon: CareerIcon },
  { href: "/settings", label: "Settings", short: "Account", description: "Theme, installing, spending, devices and passphrase", icon: SettingsIcon },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
