// Downloads the text of a playlist straight from the browser. The browser's own
// security rules apply and are never worked around: when a server does not allow
// other websites to read it, the download fails and the viewer is told so.

export type PlaylistFetchResult = { ok: true; text: string } | { ok: false; message: string };

const TIMEOUT_MS = 30_000;

export const BLOCKED_OR_UNREACHABLE =
  "The playlist could not be downloaded. The address may be wrong or offline, or its server does not allow other websites to read it. That is a browser security rule PlayON cannot bypass. You can download the file yourself and use Upload instead.";

export function parsePlaylistUrl(input: string): URL | undefined {
  try {
    const url = new URL(input.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : undefined;
  } catch {
    return undefined;
  }
}

function isLocalHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

export async function fetchPlaylistText(input: string): Promise<PlaylistFetchResult> {
  const url = parsePlaylistUrl(input);
  if (!url) {
    return {
      ok: false,
      message: "Enter a full playlist address starting with http:// or https://.",
    };
  }
  if (
    window.location.protocol === "https:" &&
    url.protocol === "http:" &&
    !isLocalHost(url.hostname)
  ) {
    return {
      ok: false,
      message:
        "This address starts with http://. Browsers block http:// downloads on a secure (https://) page, and PlayON cannot bypass that. Use an https:// address, or download the file yourself and use Upload instead.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url.href, { signal: controller.signal, credentials: "omit" });
    if (!response.ok) {
      return {
        ok: false,
        message: `The playlist server answered with error ${response.status}. Check the address and try again.`,
      };
    }
    return { ok: true, text: await response.text() };
  } catch {
    if (controller.signal.aborted) {
      return { ok: false, message: "The playlist server did not answer within 30 seconds." };
    }
    return { ok: false, message: BLOCKED_OR_UNREACHABLE };
  } finally {
    clearTimeout(timer);
  }
}
