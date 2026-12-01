import {
  BookOpen,
  Briefcase,
  Bus,
  Film,
  Folder,
  GraduationCap,
  Home,
  Tag,
  Tv,
  Utensils,
  Wallet,
} from "lucide-react";

const ICON_MAP = {
  "graduation-cap": GraduationCap,
  home: Home,
  utensils: Utensils,
  book: BookOpen,
  bus: Bus,
  tv: Tv,
  film: Film,
  wallet: Wallet,
  briefcase: Briefcase,
  tag: Tag,
} as const;

type PresetIconKey = keyof typeof ICON_MAP;

/** Renders Lucide icons for college preset icon keys, or falls back to custom emoji/text icons. */
export function CategoryIcon({ icon, className = "h-4 w-4" }: { icon?: string; className?: string }) {
  if (!icon) {
    return <Folder className={className} aria-hidden="true" />;
  }
  if (icon in ICON_MAP) {
    const Icon = ICON_MAP[icon as PresetIconKey];
    return <Icon className={className} aria-hidden="true" />;
  }
  return (
    <span className="inline-flex items-center justify-center leading-none" aria-hidden="true">
      {icon}
    </span>
  );
}
