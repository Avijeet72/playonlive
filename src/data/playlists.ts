export type PlaylistSource =
  | { kind: "url"; url: string }
  | { kind: "file"; fileName: string };

/** What is kept about a saved playlist. Its channels are stored separately, by playlist id. */
export type Playlist = {
  id: string;
  name: string;
  source: PlaylistSource;
  channelCount: number;
  createdAt: number;
  updatedAt: number;
};

/** Outcome of a playlist action, with the sentence to show the viewer. */
export type PlaylistActionResult = { ok: boolean; message: string };
