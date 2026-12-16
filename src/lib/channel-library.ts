// Pure rules for favorites and the recently watched list.
import type { Channel } from "@/data/channel";
import type { SavedChannel } from "@/data/saved-channel";

export const RECENT_LIMIT = 30;

// A playlist refresh renumbers channels, so a channel is recognised by its main address.
export function channelKey(channel: Channel): string {
  return channel.streamUrl ?? channel.id;
}

export function toSavedChannel(playlistId: string, channel: Channel, at: number): SavedChannel {
  return {
    playlistId,
    key: channelKey(channel),
    name: channel.name,
    category: channel.category,
    ...(channel.logo ? { logo: channel.logo } : {}),
    at,
  };
}

function isSame(a: SavedChannel, b: SavedChannel): boolean {
  return a.playlistId === b.playlistId && a.key === b.key;
}

export function isSaved(list: SavedChannel[], entry: SavedChannel): boolean {
  return list.some((item) => isSame(item, entry));
}

/** Removes the channel when it is already a favorite, otherwise adds it at the top. */
export function toggleFavorite(list: SavedChannel[], entry: SavedChannel): SavedChannel[] {
  return isSaved(list, entry) ? list.filter((item) => !isSame(item, entry)) : [entry, ...list];
}

/** Puts the channel at the top, once, and keeps only the newest entries. */
export function addRecent(list: SavedChannel[], entry: SavedChannel): SavedChannel[] {
  return [entry, ...list.filter((item) => !isSame(item, entry))].slice(0, RECENT_LIMIT);
}

export function withoutChannel(list: SavedChannel[], entry: SavedChannel): SavedChannel[] {
  return list.filter((item) => !isSame(item, entry));
}

export function withoutPlaylist(list: SavedChannel[], playlistId: string): SavedChannel[] {
  return list.filter((item) => item.playlistId !== playlistId);
}
