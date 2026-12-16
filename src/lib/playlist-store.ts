// The only place that reads or writes saved playlists. Everything stays on this device,
// in the browser's IndexedDB. Call these from effects and event handlers only.
import { del, get, set } from "idb-keyval";

import type { Channel } from "@/data/channel";
import type { Playlist } from "@/data/playlists";

const INDEX_KEY = "playon:playlists";
const ACTIVE_KEY = "playon:active-playlist";
const channelsKey = (playlistId: string) => `playon:channels:${playlistId}`;

export async function loadPlaylistIndex(): Promise<Playlist[]> {
  const stored = await get<Playlist[]>(INDEX_KEY);
  return Array.isArray(stored) ? stored : [];
}

export async function savePlaylistIndex(playlists: Playlist[]): Promise<void> {
  await set(INDEX_KEY, playlists);
}

export async function loadActivePlaylistId(): Promise<string | undefined> {
  const stored = await get<string>(ACTIVE_KEY);
  return typeof stored === "string" ? stored : undefined;
}

export async function saveActivePlaylistId(playlistId: string | undefined): Promise<void> {
  if (playlistId === undefined) await del(ACTIVE_KEY);
  else await set(ACTIVE_KEY, playlistId);
}

export async function loadPlaylistChannels(playlistId: string): Promise<Channel[]> {
  const stored = await get<Channel[]>(channelsKey(playlistId));
  return Array.isArray(stored) ? stored : [];
}

export async function savePlaylistChannels(playlistId: string, channels: Channel[]): Promise<void> {
  await set(channelsKey(playlistId), channels);
}

export async function deletePlaylistChannels(playlistId: string): Promise<void> {
  await del(channelsKey(playlistId));
}
