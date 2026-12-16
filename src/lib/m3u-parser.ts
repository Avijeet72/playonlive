// Reads the text of an M3U channel list. Pure: no browser APIs, so it can be unit-tested.

export type ParsedChannel = {
  name: string;
  group: string;
  url: string;
  logo?: string;
};

export type M3uFailure = "empty" | "html" | "single-stream" | "no-channels";

export type M3uParseResult =
  { ok: true; channels: ParsedChannel[]; skipped: number } | { ok: false; reason: M3uFailure };

export const DEFAULT_GROUP = "Uncategorized";

type PendingEntry = { name: string; group: string; logo: string };

function parseExtinf(line: string): PendingEntry {
  const body = line.slice(line.indexOf(":") + 1);

  // The channel name follows the first comma that is not inside a quoted attribute.
  let commaAt = -1;
  let inQuotes = false;
  for (let index = 0; index < body.length; index += 1) {
    const character = body[index];
    if (character === '"') inQuotes = !inQuotes;
    else if (character === "," && !inQuotes) {
      commaAt = index;
      break;
    }
  }
  if (commaAt === -1) commaAt = body.lastIndexOf(",");

  const attributeText = commaAt === -1 ? body : body.slice(0, commaAt);
  const title = commaAt === -1 ? "" : body.slice(commaAt + 1).trim();

  const attributes: Record<string, string> = {};
  for (const match of attributeText.matchAll(/([A-Za-z0-9_-]+)="([^"]*)"/g)) {
    const key = match[1];
    const value = match[2];
    if (key !== undefined && value !== undefined) attributes[key.toLowerCase()] = value.trim();
  }

  return {
    name: title || attributes["tvg-name"] || "",
    group: attributes["group-title"] ?? "",
    logo: attributes["tvg-logo"] ?? "",
  };
}

function nameFromUrl(url: string): string {
  const path = url.split(/[?#]/)[0] ?? "";
  const last = path.split("/").filter(Boolean).pop() ?? "";
  return last.replace(/\.[A-Za-z0-9]+$/, "");
}

export function parseM3u(input: string): M3uParseResult {
  const text = input.replace(/^\uFEFF/, "");
  const trimmed = text.trim();
  if (trimmed === "") return { ok: false, reason: "empty" };
  if (/^<(!doctype|html|\?xml|head|body)/i.test(trimmed)) return { ok: false, reason: "html" };
  // These tags belong to one HLS stream, not to a list of channels.
  if (/^#EXT-X-(STREAM-INF|TARGETDURATION|MEDIA-SEQUENCE)/m.test(text)) {
    return { ok: false, reason: "single-stream" };
  }

  const channels: ParsedChannel[] = [];
  let skipped = 0;
  let pending: PendingEntry | undefined;

  const add = (entry: PendingEntry, url: string) => {
    channels.push({
      name: entry.name || `Channel ${channels.length + 1}`,
      group: entry.group || DEFAULT_GROUP,
      url,
      ...(entry.logo ? { logo: entry.logo } : {}),
    });
  };

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "") continue;

    if (line.startsWith("#EXTINF")) {
      if (pending) skipped += 1;
      pending = parseExtinf(line);
      continue;
    }
    if (line.startsWith("#EXTGRP:")) {
      if (pending && !pending.group) pending.group = line.slice("#EXTGRP:".length).trim();
      continue;
    }
    if (line.startsWith("#")) continue;

    if (pending) {
      add(pending, line);
      pending = undefined;
    } else if (/^[a-z][a-z0-9+.-]*:\/\//i.test(line)) {
      // A bare address without an #EXTINF line still counts as a channel.
      add({ name: nameFromUrl(line), group: "", logo: "" }, line);
    }
  }
  if (pending) skipped += 1;

  if (channels.length === 0) return { ok: false, reason: "no-channels" };
  return { ok: true, channels, skipped };
}
