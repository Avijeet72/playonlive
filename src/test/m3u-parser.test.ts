import { describe, expect, it } from "vitest";

import { parseM3u } from "@/lib/m3u-parser";
import { buildChannels, nameFromUrl } from "@/lib/playlist-build";

function channelsOf(text: string) {
  const result = parseM3u(text);
  if (!result.ok) throw new Error(`expected a playlist, got ${result.reason}`);
  return result;
}

describe("parseM3u", () => {
  it("extracts channel name, logo, group and stream URL from EXTINF entries", () => {
    const { channels, skipped } = channelsOf(
      [
        "#EXTM3U",
        '#EXTINF:-1 tvg-id="one" tvg-logo="https://img.example.com/one.png" group-title="News",Channel One',
        "https://cdn.example.com/one.m3u8",
        '#EXTINF:-1 tvg-logo="" group-title="Sports",Channel Two',
        "https://cdn.example.com/two.m3u8",
      ].join("\n"),
    );
    expect(skipped).toBe(0);
    expect(channels).toEqual([
      {
        name: "Channel One",
        group: "News",
        logo: "https://img.example.com/one.png",
        url: "https://cdn.example.com/one.m3u8",
      },
      { name: "Channel Two", group: "Sports", url: "https://cdn.example.com/two.m3u8" },
    ]);
  });

  it("keeps commas that are inside quoted attributes or in the channel name", () => {
    const { channels } = channelsOf(
      '#EXTINF:-1 group-title="Movies, Classics" tvg-name="x",Cinema, Late Night\nhttp://a.example.com/1',
    );
    expect(channels[0]).toMatchObject({ name: "Cinema, Late Night", group: "Movies, Classics" });
  });

  it("falls back to tvg-name, then to a numbered name, and to the default group", () => {
    const { channels } = channelsOf(
      [
        '#EXTINF:-1 tvg-name="From Attribute",',
        "http://a.example.com/1",
        "#EXTINF:-1,",
        "http://a.example.com/2",
      ].join("\n"),
    );
    expect(channels.map((channel) => channel.name)).toEqual(["From Attribute", "Channel 2"]);
    expect(channels[0]?.group).toBe("Uncategorized");
  });

  it("reads the group from #EXTGRP and ignores other option lines", () => {
    const { channels } = channelsOf(
      [
        "#EXTINF:-1,Radio",
        "#EXTGRP:Music",
        "#EXTVLCOPT:http-user-agent=Test",
        "http://a.example.com/r",
      ].join("\n"),
    );
    expect(channels).toEqual([{ name: "Radio", group: "Music", url: "http://a.example.com/r" }]);
  });

  it("handles Windows line endings and a byte order mark", () => {
    const { channels } = channelsOf(
      "\uFEFF#EXTM3U\r\n#EXTINF:-1,One\r\nhttp://a.example.com/1\r\n",
    );
    expect(channels).toEqual([
      { name: "One", group: "Uncategorized", url: "http://a.example.com/1" },
    ]);
  });

  it("counts entries without a stream address as skipped", () => {
    const { channels, skipped } = channelsOf(
      [
        "#EXTINF:-1,No Address",
        "#EXTINF:-1,Has Address",
        "http://a.example.com/1",
        "#EXTINF:-1,Last",
      ].join("\n"),
    );
    expect(channels.map((channel) => channel.name)).toEqual(["Has Address"]);
    expect(skipped).toBe(2);
  });

  it("accepts a plain list of addresses", () => {
    const { channels } = channelsOf(
      "http://a.example.com/live/news.m3u8\nhttp://a.example.com/live/sport.ts",
    );
    expect(channels.map((channel) => channel.name)).toEqual(["news", "sport"]);
  });

  it("rejects text that is not a channel list", () => {
    expect(parseM3u("   \n")).toEqual({ ok: false, reason: "empty" });
    expect(parseM3u("<!DOCTYPE html><html></html>")).toEqual({ ok: false, reason: "html" });
    expect(parseM3u("just some words\nand more words")).toEqual({
      ok: false,
      reason: "no-channels",
    });
    expect(parseM3u("#EXTM3U\n#EXT-X-TARGETDURATION:6\n#EXTINF:6.0,\nseg1.ts")).toEqual({
      ok: false,
      reason: "single-stream",
    });
  });
});

describe("buildChannels", () => {
  it("numbers channels from 1 and gives each an id inside its playlist", () => {
    const built = buildChannels("p1", [
      {
        name: "One",
        group: "News",
        url: "http://a.example.com/1",
        logo: "http://a.example.com/1.png",
      },
      { name: "Two", group: "Sports", url: "http://a.example.com/2" },
    ]);
    expect(built).toEqual([
      {
        id: "p1:0",
        number: 1,
        name: "One",
        category: "News",
        streamUrl: "http://a.example.com/1",
        logo: "http://a.example.com/1.png",
      },
      {
        id: "p1:1",
        number: 2,
        name: "Two",
        category: "Sports",
        streamUrl: "http://a.example.com/2",
      },
    ]);
  });
});

describe("nameFromUrl", () => {
  it("uses the playlist file name, and never a username or password from the address", () => {
    expect(nameFromUrl(new URL("https://example.com/lists/My%20TV.m3u"))).toBe("My TV");
    expect(
      nameFromUrl(new URL("http://provider.example.com/get.php?username=u&password=p&type=m3u")),
    ).toBe("provider.example.com");
  });
});
