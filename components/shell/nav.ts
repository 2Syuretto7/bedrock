import type { ComponentType } from "react";
import { HomeIcon, MapIcon, PortfolioIcon, SettingsIcon } from "@/components/ui/icons";

export type NavItem = {
  href: string;
  label: string;
  /** A word or two for the phone menu's mono detail. */
  short: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
};

/**
 * Every page, in the order the top bar and the phone menu list them:
 * Portfolio, then the Map, then Settings, as Arnav set. Home is the wordmark,
 * so the bar's links start at the Portfolio; the phone menu lists every page.
 * Lessons open from the Learn button.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Learn",
    short: "Your next step",
    description: "The Learn button, which opens your next step",
    icon: HomeIcon,
  },
  {
    href: "/portfolio",
    label: "Portfolio",
    short: "Your work",
    description: "Every capstone you have passed, ready to print",
    icon: PortfolioIcon,
  },
  {
    href: "/map",
    label: "Map",
    short: "Every idea",
    description: "Every idea in teaching order, and where you stand",
    icon: MapIcon,
  },
  {
    href: "/settings",
    label: "Settings",
    short: "Account",
    description: "Theme, installing, spending, devices and passphrase",
    icon: SettingsIcon,
  },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
