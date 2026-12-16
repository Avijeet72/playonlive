import {
  Clock,
  DatabaseBackup,
  HardDrive,
  Heart,
  Info,
  ListVideo,
  Settings,
  type LucideIcon,
} from "lucide-react";

import type { MenuSectionId } from "@/data/menu-sections";

export const MENU_ICONS: Record<MenuSectionId, LucideIcon> = {
  playlists: ListVideo,
  favorites: Heart,
  recent: Clock,
  settings: Settings,
  backup: DatabaseBackup,
  storage: HardDrive,
  about: Info,
};
