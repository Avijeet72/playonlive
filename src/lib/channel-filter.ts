import type { Channel } from "@/data/channel";

export const ALL_CATEGORIES = "All";

/** Keeps the channels of one category whose name contains the search text. */
export function filterChannels(channels: Channel[], category: string, search: string): Channel[] {
  const needle = search.trim().toLowerCase();
  if (category === ALL_CATEGORIES && needle === "") return channels;
  return channels.filter(
    (channel) =>
      (category === ALL_CATEGORIES || channel.category === category) &&
      (needle === "" || channel.name.toLowerCase().includes(needle)),
  );
}

export function categoriesOf(channels: Channel[]): string[] {
  return [ALL_CATEGORIES, ...new Set(channels.map((channel) => channel.category))];
}
