// The only place that reads or writes favorites and the recently watched list.
// Both stay on this device, in the browser's IndexedDB.
import { get, set } from "idb-keyval";

import type { SavedChannel } from "@/data/saved-channel";

const FAVORITES_KEY = "playon:favorites";
const RECENTS_KEY = "playon:recents";

async function load(key: string): Promise<SavedChannel[]> {
  const stored = await get<SavedChannel[]>(key);
  return Array.isArray(stored) ? stored : [];
}

export const loadFavorites = () => load(FAVORITES_KEY);
export const loadRecents = () => load(RECENTS_KEY);
export const saveFavorites = (list: SavedChannel[]) => set(FAVORITES_KEY, list);
export const saveRecents = (list: SavedChannel[]) => set(RECENTS_KEY, list);
