import { useCallback, useEffect, useRef, useState } from "react";

import type { SavedChannel } from "@/data/saved-channel";
import { addRecent, toggleFavorite, withoutChannel, withoutPlaylist } from "@/lib/channel-library";
import { loadFavorites, loadRecents, saveFavorites, saveRecents } from "@/lib/library-store";

// Favorites and recently watched channels, kept on this device.
export function useChannelLibrary() {
  const [favorites, setFavoritesState] = useState<SavedChannel[]>([]);
  const [recents, setRecentsState] = useState<SavedChannel[]>([]);
  const favoritesRef = useRef<SavedChannel[]>([]);
  const recentsRef = useRef<SavedChannel[]>([]);
  // Nothing is written before the saved lists were read, so a slow read cannot be overwritten.
  const loaded = useRef(false);

  const setFavorites = useCallback((next: SavedChannel[]) => {
    favoritesRef.current = next;
    setFavoritesState(next);
    if (loaded.current) void saveFavorites(next).catch(() => {});
  }, []);
  const setRecents = useCallback((next: SavedChannel[]) => {
    recentsRef.current = next;
    setRecentsState(next);
    if (loaded.current) void saveRecents(next).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [storedFavorites, storedRecents] = await Promise.all([loadFavorites(), loadRecents()]);
        if (cancelled) return;
        favoritesRef.current = storedFavorites;
        recentsRef.current = storedRecents;
        setFavoritesState(storedFavorites);
        setRecentsState(storedRecents);
        loaded.current = true;
      } catch {
        // Storage is unavailable: the lists work until the page is closed.
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = useCallback(
    (entry: SavedChannel) => setFavorites(toggleFavorite(favoritesRef.current, entry)),
    [setFavorites],
  );
  const removeFavorite = useCallback(
    (entry: SavedChannel) => setFavorites(withoutChannel(favoritesRef.current, entry)),
    [setFavorites],
  );
  const recordWatched = useCallback(
    (entry: SavedChannel) => setRecents(addRecent(recentsRef.current, entry)),
    [setRecents],
  );
  const removeRecent = useCallback(
    (entry: SavedChannel) => setRecents(withoutChannel(recentsRef.current, entry)),
    [setRecents],
  );
  const clearRecents = useCallback(() => setRecents([]), [setRecents]);
  const forgetPlaylist = useCallback(
    (playlistId: string) => {
      setFavorites(withoutPlaylist(favoritesRef.current, playlistId));
      setRecents(withoutPlaylist(recentsRef.current, playlistId));
    },
    [setFavorites, setRecents],
  );

  return {
    favorites,
    recents,
    toggle,
    removeFavorite,
    recordWatched,
    removeRecent,
    clearRecents,
    forgetPlaylist,
  };
}
