/** A channel remembered as a favorite or as recently watched. */
export type SavedChannel = {
  playlistId: string;
  /** Identifies the channel inside its playlist: its main stream address, or its id without one. */
  key: string;
  name: string;
  category: string;
  logo?: string;
  /** When it was saved or last watched. */
  at: number;
};
