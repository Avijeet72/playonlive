// The sections reachable from the three-dot menu. All secondary navigation lives here.

export type MenuSectionId =
  | "playlists"
  | "favorites"
  | "recent"
  | "settings"
  | "backup"
  | "storage"
  | "about";

export type MenuSection = {
  id: MenuSectionId;
  label: string;
  description: string;
  // The roadmap phase that builds this section's features; omitted when it is already complete.
  plannedPhase?: number;
  group: "library" | "app";
};

export const MENU_SECTIONS: MenuSection[] = [
  {
    id: "playlists",
    label: "My Playlists",
    description: "Add, rename, refresh and switch between your M3U playlists.",
    plannedPhase: 4,
    group: "library",
  },
  {
    id: "favorites",
    label: "Favorites",
    description: "Channels you mark as favorites, kept in one place.",
    plannedPhase: 5,
    group: "library",
  },
  {
    id: "recent",
    label: "Recently Watched",
    description: "The channels you watched most recently.",
    plannedPhase: 5,
    group: "library",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Theme, language, volume, playback and card appearance preferences.",
    plannedPhase: 6,
    group: "app",
  },
  {
    id: "backup",
    label: "Backup & Restore",
    description: "Save everything to a file and restore it later.",
    plannedPhase: 7,
    group: "app",
  },
  {
    id: "storage",
    label: "Storage Management",
    description: "See how much space PlayON uses on this device.",
    plannedPhase: 6,
    group: "app",
  },
  {
    id: "about",
    label: "About PlayON",
    description: "What PlayON is and which version you are using.",
    group: "app",
  },
];
