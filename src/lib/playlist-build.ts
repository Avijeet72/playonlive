// Pure helpers that turn parsed playlist text into what the app stores and shows.
import type { Channel } from "@/data/channel";

import { mergeDuplicateChannels } from "./channel-merge";
import type { M3uFailure, ParsedChannel } from "./m3u-parser";

export const PARSE_FAILURE_TEXT: Record<M3uFailure, string> = {
  empty: "This playlist is empty.",
  html: "This is a web page, not an M3U playlist. Check that the address points directly at the playlist file.",
  "single-stream":
    "This is a single video stream, not a list of channels. A playlist needs an M3U file that lists channels.",
  "no-channels": "No channels were found. This does not look like an M3U playlist.",
};

export function buildChannels(playlistId: string, parsed: ParsedChannel[]): Channel[] {
  const entries: Channel[] = parsed.map((entry, index) => ({
    id: `${playlistId}:${index}`,
    number: index + 1,
    name: entry.name,
    category: entry.group,
    streamUrl: entry.url,
    ...(entry.logo ? { logo: entry.logo } : {}),
  }));
  // Repeated entries of one channel become its extra servers.
  return mergeDuplicateChannels(entries);
}

export function nameFromFile(fileName: string): string {
  return fileName.replace(/\.[A-Za-z0-9]+$/, "").trim() || "Playlist";
}

// Provider addresses often carry a username and password, so only the file name
// or the host is ever used as a name.
export function nameFromUrl(url: URL): string {
  const last = url.pathname.split("/").filter(Boolean).pop() ?? "";
  const match = /^(.+)\.(m3u8?|txt)$/i.exec(last);
  return match?.[1] ? decodeURIComponent(match[1]) : url.hostname;
}

export function channelCountLabel(count: number): string {
  return `${count} ${count === 1 ? "channel" : "channels"}`;
}
