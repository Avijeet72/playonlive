import { useCallback, useEffect, useRef, useState } from "react";

import type { Channel } from "@/data/channel";
import type { Playlist, PlaylistActionResult, PlaylistSource } from "@/data/playlists";
import { mergeDuplicateChannels } from "@/lib/channel-merge";
import { parseM3u } from "@/lib/m3u-parser";
import {
  buildChannels,
  channelCountLabel,
  nameFromFile,
  nameFromUrl,
  PARSE_FAILURE_TEXT,
} from "@/lib/playlist-build";
import { fetchPlaylistText, parsePlaylistUrl } from "@/lib/playlist-fetch";
import {
  deletePlaylistChannels,
  loadActivePlaylistId,
  loadPlaylistChannels,
  loadPlaylistIndex,
  saveActivePlaylistId,
  savePlaylistChannels,
  savePlaylistIndex,
} from "@/lib/playlist-store";

const STORAGE_FAILED =
  "The playlist could not be saved on this device. The browser's storage may be full or turned off. Nothing was changed.";

function newId(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function combinedNote(entries: number, channels: number): string {
  const combined = entries - channels;
  if (combined <= 0) return "";
  return combined === 1
    ? " 1 repeated entry was combined as an extra server."
    : ` ${combined} repeated entries were combined as extra servers.`;
}

// Playlists saved before channels could have several servers still hold repeated
// entries. They are combined when read, and the combined list is saved back.
async function loadCombinedChannels(
  playlistId: string,
  index: Playlist[],
): Promise<{ list: Channel[]; index: Playlist[] }> {
  const stored = await loadPlaylistChannels(playlistId);
  const list = mergeDuplicateChannels(stored);
  if (list.length === stored.length) return { list, index };
  const nextIndex = index.map((playlist) =>
    playlist.id === playlistId ? { ...playlist, channelCount: list.length } : playlist,
  );
  await savePlaylistChannels(playlistId, list);
  await savePlaylistIndex(nextIndex);
  return { list, index: nextIndex };
}

function skippedNote(skipped: number): string {
  if (skipped === 0) return "";
  return skipped === 1
    ? " 1 entry was skipped because it had no stream address."
    : ` ${skipped} entries were skipped because they had no stream address.`;
}

export function usePlaylists() {
  const [ready, setReady] = useState(false);
  const [playlists, setPlaylistsState] = useState<Playlist[]>([]);
  const [activeId, setActiveIdState] = useState<string | undefined>(undefined);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelsLoading, setChannelsLoading] = useState(false);
  // Mirrors of the state above so that actions always work on the latest saved list.
  const playlistsRef = useRef<Playlist[]>([]);
  const activeIdRef = useRef<string | undefined>(undefined);

  const setPlaylists = useCallback((next: Playlist[]) => {
    playlistsRef.current = next;
    setPlaylistsState(next);
  }, []);
  const setActiveId = useCallback((next: string | undefined) => {
    activeIdRef.current = next;
    setActiveIdState(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const index = await loadPlaylistIndex();
        const storedActive = await loadActivePlaylistId();
        const active = index.find((playlist) => playlist.id === storedActive) ?? index[0];
        const loaded = active
          ? await loadCombinedChannels(active.id, index)
          : { list: [], index };
        if (cancelled) return;
        setPlaylists(loaded.index);
        setActiveId(active?.id);
        setChannels(loaded.list);
      } catch {
        // Storage is unavailable (for example in some private windows): start with nothing saved.
      } finally {
        if (!cancelled) setReady(true);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [setPlaylists, setActiveId]);

  const activate = useCallback(
    // Resolves to the opened playlist's channels, or to undefined when it could not be opened.
    async (playlistId: string): Promise<Channel[] | undefined> => {
      if (!playlistsRef.current.some((playlist) => playlist.id === playlistId)) return undefined;
      if (activeIdRef.current === playlistId) return undefined;
      setChannelsLoading(true);
      try {
        const loaded = await loadCombinedChannels(playlistId, playlistsRef.current);
        setPlaylists(loaded.index);
        setActiveId(playlistId);
        setChannels(loaded.list);
        await saveActivePlaylistId(playlistId);
        return loaded.list;
      } catch {
        // Keep showing the playlist that was open.
        return undefined;
      } finally {
        setChannelsLoading(false);
      }
    },
    [setActiveId, setPlaylists],
  );

  const addFromText = useCallback(
    async (name: string, source: PlaylistSource, text: string): Promise<PlaylistActionResult> => {
      const parsed = parseM3u(text);
      if (!parsed.ok) return { ok: false, message: PARSE_FAILURE_TEXT[parsed.reason] };

      const id = newId();
      const now = Date.now();
      const list = buildChannels(id, parsed.channels);
      const playlist: Playlist = {
        id,
        name,
        source,
        channelCount: list.length,
        createdAt: now,
        updatedAt: now,
      };
      const next = [...playlistsRef.current, playlist];
      try {
        await savePlaylistChannels(id, list);
        await savePlaylistIndex(next);
        await saveActivePlaylistId(id);
      } catch {
        return { ok: false, message: STORAGE_FAILED };
      }
      setPlaylists(next);
      setActiveId(id);
      setChannels(list);
      return {
        ok: true,
        message: `Added “${name}” with ${channelCountLabel(list.length)}.${combinedNote(parsed.channels.length, list.length)}${skippedNote(parsed.skipped)}`,
      };
    },
    [setPlaylists, setActiveId],
  );

  const addFromUrl = useCallback(
    async (input: string): Promise<PlaylistActionResult> => {
      const url = parsePlaylistUrl(input);
      if (!url) {
        return {
          ok: false,
          message: "Enter a full playlist address starting with http:// or https://.",
        };
      }
      const existing = playlistsRef.current.find(
        (playlist) => playlist.source.kind === "url" && playlist.source.url === url.href,
      );
      if (existing) {
        return {
          ok: false,
          message: `This address is already saved as “${existing.name}”. Use Refresh to update it.`,
        };
      }
      const fetched = await fetchPlaylistText(url.href);
      if (!fetched.ok) return fetched;
      return addFromText(nameFromUrl(url), { kind: "url", url: url.href }, fetched.text);
    },
    [addFromText],
  );

  const addFromFile = useCallback(
    async (file: File): Promise<PlaylistActionResult> => {
      let text: string;
      try {
        text = await file.text();
      } catch {
        return { ok: false, message: "The file could not be read." };
      }
      return addFromText(nameFromFile(file.name), { kind: "file", fileName: file.name }, text);
    },
    [addFromText],
  );

  const refresh = useCallback(
    async (playlistId: string): Promise<PlaylistActionResult> => {
      const playlist = playlistsRef.current.find((entry) => entry.id === playlistId);
      if (!playlist) return { ok: false, message: "This playlist no longer exists." };
      if (playlist.source.kind !== "url") {
        return {
          ok: false,
          message:
            "Only playlists added by address can be refreshed. Upload the newer file as a new playlist.",
        };
      }
      const kept = `“${playlist.name}” was left as it was.`;
      const fetched = await fetchPlaylistText(playlist.source.url);
      if (!fetched.ok) return { ok: false, message: `${fetched.message} ${kept}` };
      const parsed = parseM3u(fetched.text);
      if (!parsed.ok) return { ok: false, message: `${PARSE_FAILURE_TEXT[parsed.reason]} ${kept}` };

      const list = buildChannels(playlistId, parsed.channels);
      const next = playlistsRef.current.map((entry) =>
        entry.id === playlistId
          ? { ...entry, channelCount: list.length, updatedAt: Date.now() }
          : entry,
      );
      try {
        await savePlaylistChannels(playlistId, list);
        await savePlaylistIndex(next);
      } catch {
        return { ok: false, message: STORAGE_FAILED };
      }
      setPlaylists(next);
      if (activeIdRef.current === playlistId) setChannels(list);
      return {
        ok: true,
        message: `Refreshed “${playlist.name}”: ${channelCountLabel(list.length)}.${combinedNote(parsed.channels.length, list.length)}${skippedNote(parsed.skipped)}`,
      };
    },
    [setPlaylists],
  );

  const rename = useCallback(
    async (playlistId: string, input: string): Promise<PlaylistActionResult> => {
      const name = input.trim();
      if (name === "") return { ok: false, message: "A playlist name cannot be empty." };
      if (!playlistsRef.current.some((entry) => entry.id === playlistId)) {
        return { ok: false, message: "This playlist no longer exists." };
      }
      const next = playlistsRef.current.map((entry) =>
        entry.id === playlistId ? { ...entry, name } : entry,
      );
      try {
        await savePlaylistIndex(next);
      } catch {
        return { ok: false, message: STORAGE_FAILED };
      }
      setPlaylists(next);
      return { ok: true, message: `Renamed to “${name}”.` };
    },
    [setPlaylists],
  );

  const remove = useCallback(
    async (playlistId: string): Promise<PlaylistActionResult> => {
      const playlist = playlistsRef.current.find((entry) => entry.id === playlistId);
      if (!playlist) return { ok: false, message: "This playlist no longer exists." };
      const next = playlistsRef.current.filter((entry) => entry.id !== playlistId);
      const wasActive = activeIdRef.current === playlistId;
      const nextActive = wasActive ? next[0] : undefined;
      try {
        const nextChannels = nextActive
          ? (await loadCombinedChannels(nextActive.id, next)).list
          : [];
        await savePlaylistIndex(next);
        await deletePlaylistChannels(playlistId);
        if (wasActive) {
          await saveActivePlaylistId(nextActive?.id);
          setActiveId(nextActive?.id);
          setChannels(nextChannels);
        }
      } catch {
        return { ok: false, message: "The playlist could not be deleted from this device." };
      }
      setPlaylists(next);
      return { ok: true, message: `Deleted “${playlist.name}”.` };
    },
    [setPlaylists, setActiveId],
  );

  return {
    ready,
    playlists,
    activeId,
    channels,
    channelsLoading,
    activate,
    addFromUrl,
    addFromFile,
    refresh,
    rename,
    remove,
  };
}
