// Pure decisions for the player: what kind of stream a URL is and which playback
// engines to try for it, in order. No browser APIs here so it can be unit-tested.

export type StreamKind = "hls" | "file" | "unknown";
export type PlaybackEngine = "native" | "hlsjs";

export type EngineSupport = {
  /** The browser's own <video> element says it can play HLS. */
  nativeHls: boolean;
  /** hls.js can run in this browser (Media Source Extensions are available). */
  hlsJs: boolean;
};

const HLS_EXTENSIONS = [".m3u8", ".m3u"];
const FILE_EXTENSIONS = [".mp4", ".m4v", ".mov", ".webm", ".ogv"];

function pathOf(url: string): string {
  try {
    return new URL(url, "http://local.invalid").pathname.toLowerCase();
  } catch {
    return (url.split(/[?#]/)[0] ?? "").toLowerCase();
  }
}

export function detectStreamKind(url: string): StreamKind {
  const path = pathOf(url);
  if (HLS_EXTENSIONS.some((extension) => path.endsWith(extension))) return "hls";
  if (FILE_EXTENSIONS.some((extension) => path.endsWith(extension))) return "file";
  return "unknown";
}

// Native playback is tried first wherever the browser offers it; hls.js is the fallback.
// An empty list means this browser has no way to play the stream.
export function planEngines(kind: StreamKind, support: EngineSupport): PlaybackEngine[] {
  const hlsJs: PlaybackEngine[] = support.hlsJs ? ["hlsjs"] : [];
  if (kind === "file") return ["native"];
  if (kind === "hls") return support.nativeHls ? ["native", ...hlsJs] : hlsJs;
  // No recognisable extension: let the browser try it directly, then try it as HLS.
  return ["native", ...hlsJs];
}
