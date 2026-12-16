// SAMPLE DATA — shown only while no playlist is saved on this device.
// The two "Test" channels point at public test videos so the player can be tried.
// Every other channel is visual only and has no stream.

import type { Channel } from "./channel";

export type { Channel };

const SAMPLE_SOURCE: ReadonlyArray<readonly [name: string, category: string, streamUrl?: string]> =
  [
    // Public test videos (Big Buck Bunny by Mux, Sintel trailer by W3C) — not TV channels.
    ["HLS Test", "Test", "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"],
    ["MP4 Test", "Test", "https://media.w3.org/2010/05/sintel/trailer.mp4"],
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
/** Stands in for a playlist id wherever the sample channels are in use. */
export const SAMPLE_PLAYLIST_ID = "sample";

export const SAMPLE_CHANNELS: Channel[] = SAMPLE_SOURCE.map(
  ([name, category, streamUrl], index) => ({
    id: `sample-${index + 1}`,
    number: index + 1,
    name,
    category,
    ...(streamUrl ? { streamUrl } : {}),
  }),
);

export const SAMPLE_CATEGORIES: string[] = [
  "All",
  ...Array.from(new Set(SAMPLE_CHANNELS.map((channel) => channel.category))),
];
