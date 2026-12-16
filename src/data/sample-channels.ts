// SAMPLE DATA — temporary, visual-only channels for the Phase 1 layout.
// None of these are real streams. Replaced by real playlist data in Phase 4.

export type Channel = {
  id: string;
  number: number;
  name: string;
  category: string;
};

const SAMPLE_SOURCE: ReadonlyArray<readonly [name: string, category: string]> = [
  ["Aurora News", "News"],
  ["Metro 24", "News"],
  ["World Desk", "News"],
  ["Capital Live", "News"],
  ["Morning Wire", "News"],
  ["Pulse Report", "News"],
  ["Arena One", "Sports"],
  ["Goal Zone", "Sports"],
  ["Pitch Side", "Sports"],
  ["Velocity", "Sports"],
  ["Court Vision", "Sports"],
  ["Final Whistle", "Sports"],
  ["Cine Prime", "Movies"],
  ["Reel Classic", "Movies"],
  ["Midnight Cinema", "Movies"],
  ["Action Max", "Movies"],
  ["Indie Frame", "Movies"],
  ["Silver Screen", "Movies"],
  ["Tiny Planet", "Kids"],
  ["Doodle Club", "Kids"],
  ["Story Tree", "Kids"],
  ["Jump Kids", "Kids"],
  ["Pixel Pals", "Kids"],
  ["Sunny Toons", "Kids"],
  ["Beat Box", "Music"],
  ["Vinyl Room", "Music"],
  ["Echo Hits", "Music"],
  ["Raga Lounge", "Music"],
  ["Night Groove", "Music"],
  ["Top Forty", "Music"],
  ["Wild Earth", "Documentary"],
  ["Deep Space", "Documentary"],
  ["Time Capsule", "Documentary"],
  ["Ocean Deep", "Documentary"],
  ["Maker Lab", "Documentary"],
  ["Origins", "Documentary"],
];

export const SAMPLE_PLAYLIST_NAME = "Sample Playlist";

export const SAMPLE_CHANNELS: Channel[] = SAMPLE_SOURCE.map(([name, category], index) => ({
  id: `sample-${index + 1}`,
  number: index + 1,
  name,
  category,
}));

export const SAMPLE_CATEGORIES: string[] = [
  "All",
  ...Array.from(new Set(SAMPLE_CHANNELS.map((channel) => channel.category))),
];
