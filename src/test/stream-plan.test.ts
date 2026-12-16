import { describe, expect, it } from "vitest";

import { detectStreamKind, planEngines } from "@/lib/stream-plan";

describe("detectStreamKind", () => {
  it("recognises M3U8 streams, with query strings and any letter case", () => {
    expect(detectStreamKind("https://cdn.example.com/live/index.m3u8")).toBe("hls");
    expect(detectStreamKind("https://cdn.example.com/live/INDEX.M3U8?token=abc.mp4")).toBe("hls");
  });

  it("recognises MP4 files", () => {
    expect(detectStreamKind("https://cdn.example.com/movie.mp4")).toBe("file");
    expect(detectStreamKind("https://cdn.example.com/movie.mp4?start=10")).toBe("file");
  });

  it("treats addresses without a known extension as unknown", () => {
    expect(detectStreamKind("http://provider.example.com:8080/user/pass/1234")).toBe("unknown");
  });
});

describe("planEngines", () => {
  it("uses native HLS first and hls.js as the fallback", () => {
    expect(planEngines("hls", { nativeHls: true, hlsJs: true })).toEqual(["native", "hlsjs"]);
  });

  it("uses hls.js when the browser has no native HLS", () => {
    expect(planEngines("hls", { nativeHls: false, hlsJs: true })).toEqual(["hlsjs"]);
  });

  it("uses only native HLS when hls.js cannot run", () => {
    expect(planEngines("hls", { nativeHls: true, hlsJs: false })).toEqual(["native"]);
  });

  it("has no engine for HLS when neither is available", () => {
    expect(planEngines("hls", { nativeHls: false, hlsJs: false })).toEqual([]);
  });

  it("plays MP4 with the browser's own player only", () => {
    expect(planEngines("file", { nativeHls: false, hlsJs: true })).toEqual(["native"]);
  });

  it("tries unknown addresses directly, then as HLS", () => {
    expect(planEngines("unknown", { nativeHls: false, hlsJs: true })).toEqual(["native", "hlsjs"]);
  });
});
