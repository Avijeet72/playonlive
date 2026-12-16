import type { Channel } from "@/data/channel";

type Entry = { channel: Channel; urls: string[] };

// Playlist entries with the same name inside the same group are one channel with
// several servers. The first entry gives the channel its place, id and logo.
export function mergeDuplicateChannels(channels: Channel[]): Channel[] {
  const byKey = new Map<string, Entry>();
  const ordered: Entry[] = [];

  for (const channel of channels) {
    const urls = channel.sources ?? (channel.streamUrl ? [channel.streamUrl] : []);
    if (urls.length === 0) {
      ordered.push({ channel, urls });
      continue;
    }
    const key = `${channel.category}\u0000${channel.name.trim().toLowerCase()}`;
    const existing = byKey.get(key);
    if (!existing) {
      const entry: Entry = { channel, urls: [...urls] };
      byKey.set(key, entry);
      ordered.push(entry);
      continue;
    }
    for (const url of urls) {
      if (!existing.urls.includes(url)) existing.urls.push(url);
    }
    if (!existing.channel.logo && channel.logo) {
      existing.channel = { ...existing.channel, logo: channel.logo };
    }
  }

  return ordered.map(({ channel, urls }, index) => {
    const first = urls[0];
    return {
      id: channel.id,
      number: index + 1,
      name: channel.name,
      category: channel.category,
      ...(first !== undefined ? { streamUrl: first } : {}),
      ...(urls.length > 1 ? { sources: urls } : {}),
      ...(channel.logo ? { logo: channel.logo } : {}),
    };
  });
}

/** Every address a channel can be played from, the first one being its main server. */
export function serversOf(channel: Channel | undefined): string[] {
  if (!channel) return [];
  return channel.sources ?? (channel.streamUrl ? [channel.streamUrl] : []);
}

// The next server to try after `current` failed: the following one that has not been
// tried yet, wrapping around. Undefined once every server has been tried.
export function nextServer(count: number, tried: number[], current: number): number | undefined {
  for (let step = 1; step < count; step += 1) {
    const candidate = (current + step) % count;
    if (!tried.includes(candidate)) return candidate;
  }
  return undefined;
}
